const express = require("express");
const path = require("path");
const cors = require('cors');
const session = require("express-session");
const { ObjectId } = require("mongodb");
const nodemailer = require("nodemailer");
const { escapeHtml } = require("./utils/html");
const { securityHeaders, sanitizeBody, rateLimit, errorHandler } = require("./middleware/security");

require("dotenv").config({ path: path.join(__dirname, ".env") });

const { assertEnv, config } = require("./config/env");
assertEnv();

const { getDatabase, ensureIndexes } = require("./db");
const { startBillingScheduler } = require("./jobs/scheduler");
const transactionsRouter = require("./routes/transactions");
const onboardingRouter = require("./routes/onboarding");
const webhooksRouter = require("./routes/webhooks");
const adminRouter = require("./routes/admin");
const portalAuthRouter = require("./routes/portal/auth");
const portalUsersRouter = require("./routes/portal/users");
const portalTasksRouter = require("./routes/portal/tasks");
const portalAvailabilityRouter = require("./routes/portal/availability");
const portalCompanyProfilesRouter = require("./routes/portal/companyProfiles");
const portalSettingsRouter = require("./routes/portal/settings");
const portalReportsRouter = require("./routes/portal/reports");
const portalCalendarRouter = require("./routes/portal/calendar");
const portalCalendarFeedRouter = require("./routes/portal/calendarFeed");
const analyticsRouter = require("./routes/analytics");
const clientFormsRouter = require("./routes/clientForms");
const { createClientMailRouter } = require("./routes/clientMail");
const registrationsRouter = require("./routes/registrations");

const app = express();
app.disable("x-powered-by");
const port = process.env.PORT || 3000;

// Render (and most PaaS hosts) terminate TLS at their edge and forward plain
// HTTP internally — without this, Express sees every request as insecure,
// so the session cookie's `secure` flag silently drops the cookie entirely.
app.set("trust proxy", 1);

// Send visitors who land on the raw Render hostname (old bookmarks, old email
// links) to branch.nu, so clients only ever see our own domain. Page loads
// only — API calls, webhooks and health checks must not be redirected.
app.use((request, response, next) => {
  const isPageLoad = request.method === "GET" || request.method === "HEAD";
  const isMachinePath = request.path.startsWith("/api/") || request.path.startsWith("/webhooks/");
  const targetIsRender = new URL(config.appBaseUrl()).hostname.endsWith(".onrender.com");
  if (isPageLoad && !isMachinePath && !targetIsRender && request.hostname.endsWith(".onrender.com")) {
    return response.redirect(301, `${config.appBaseUrl()}${request.originalUrl}`);
  }
  next();
});

app.use(securityHeaders);

// Cross-origin access only where other sites genuinely need it: the analytics
// collector (site-analytics.js runs on client websites) and the transactions
// API (client booking sites). Everything else — portal, admin, forms — is
// same-origin only, so other websites can't read its responses.
const publicCors = cors({ origin: "*", methods: ["GET", "POST", "OPTIONS"] });
app.use("/api/collect", publicCors);
app.use("/api/transactions", publicCors);

// Global Middleware
// Client website forms may carry one CV attachment (base64), so that route gets a
// bigger limit; everything else stays at 100kb.
const jsonSmall = express.json({ limit: "100kb" });
const jsonForms = express.json({ limit: "6mb" });
app.use((req, res, next) => (req.path.startsWith("/api/forms/") ? jsonForms : jsonSmall)(req, res, next));
// Flat form fields only: nested objects from form posts aren't needed anywhere.
app.use(express.urlencoded({ extended: false, limit: "100kb" }));
app.use(sanitizeBody);
app.use(
  session({
    secret: config.sessionSecret(),
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      // The browser forgets the cookie after a day; the admin (8 h) and
      // portal (12 h) logins also expire on the server before that.
      maxAge: 24 * 60 * 60 * 1000,
    },
  }),
);
// Old page addresses from before the 2027 redesign: send visitors and search engines to the new pages.
const MOVED_PAGES = { "/about.html": "/over-ons.html", "/projects.html": "/werk.html", "/contact.html": "/afspraak.html" };
app.use((request, response, next) => {
  const target = MOVED_PAGES[request.path];
  if (target && (request.method === "GET" || request.method === "HEAD")) return response.redirect(301, target);
  next();
});

app.use(express.static(path.join(__dirname, "..", "frontend"), { dotfiles: "deny" }));

// Public forms send email, so cap how often one address can submit them —
// otherwise a bot could flood our inbox or use the confirmation email to spam
// strangers.
const formLimit = rateLimit({ windowMs: 60 * 60 * 1000, max: 10, message: "Too many submissions. Please try again later." });
app.use("/api/contact", formLimit);
app.use("/api/free-site", formLimit);
app.use("/api/forms", formLimit);

app.use("/api/transactions", transactionsRouter);
app.use("/onboarding", onboardingRouter);
app.use("/webhooks", webhooksRouter);
app.use(adminRouter);
app.use(portalAuthRouter);
app.use(portalUsersRouter);
app.use(portalTasksRouter);
app.use(portalAvailabilityRouter);
app.use(portalCompanyProfilesRouter);
app.use(portalSettingsRouter);
app.use(portalReportsRouter);
app.use(portalCalendarRouter);
app.use(portalCalendarFeedRouter);
app.use(analyticsRouter);
app.use(clientFormsRouter);
app.use(createClientMailRouter());
app.use(registrationsRouter);

// --- API Endpoints ---

app.get("/api/health", async (request, response) => {
  try {
    await getDatabase();
    response.json({ status: "ok" });
  } catch (error) {
    response.status(500).json({ status: "error" });
  }
});

app.get("/api/projects", async (request, response) => {
  try {
    const db = await getDatabase();
    const projects = await db.collection("projects").find({}).sort({ createdAt: -1, _id: -1 }).toArray();

    response.json(
      projects.map((project) => ({
        id: project._id instanceof ObjectId ? project._id.toString() : String(project._id),
        title: project.title || "Untitled Project",
        description: project.description || "",
        imageUrl: project.imageUrl || "",
      })),
    );
  } catch (error) {
    response.status(500).json({ message: "Failed to load projects" });
  }
});
// 1. Setup Nodemailer Transporter (Exact same as the working test)
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.GMAIL_USER,        
    pass: process.env.GMAIL_APP_PASSWORD
  }
});

// 2. Contact Form Route
// 2. Contact Form Route
const EMAIL_PATTERN = /^[^\s@"<>]+@[^\s@"<>]+\.[^\s@"<>]+$/;

app.post("/api/contact", async (request, response) => {
    const { name, email, company, projectType, budget, message } = request.body || {};

    if (!name || !email || !message || typeof name !== "string" || typeof email !== "string" || typeof message !== "string") {
        return response.status(400).json({ success: false, error: "name, email, and message are required" });
    }
    if (!EMAIL_PATTERN.test(email)) {
        return response.status(400).json({ success: false, error: "A valid email address is required" });
    }
    const tooLong = [[name, 200], [email, 200], [company, 200], [projectType, 100], [budget, 100], [message, 5000]]
        .some(([value, max]) => value != null && String(value).length > max);
    if (tooLong) {
        return response.status(400).json({ success: false, error: "One of the fields is too long" });
    }

    const safeName = escapeHtml(name);
    const safeEmail = escapeHtml(email);
    const safeCompany = escapeHtml(company || "—");
    const safeProjectType = escapeHtml(projectType || "Not Specified");
    const safeBudget = escapeHtml(budget || "Not Specified");
    const safeMessage = escapeHtml(message);
    // Subject headers can't contain raw newlines — collapse them defensively
    // even though EMAIL_PATTERN already excludes whitespace from `email`.
    const subjectSafeName = name.replace(/[\r\n]+/g, " ");

    try {
        // --- 1. Send Notification to Admin (You) ---
        await transporter.sendMail({
            from: `"Branch Inquiries" <${process.env.GMAIL_USER}>`,
            to: "frgtinfo@gmail.com", // Sending to yourself
            replyTo: email,
            subject: `💼 New Project Inquiry: ${subjectSafeName}`,
            html: `
                <div style="font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; background-color: #ffffff; border: 1px solid #e5e7eb; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);">
                    <div style="height: 6px; background: linear-gradient(to right, #003399, #009ce3, #6dd45c); background-color: #003399;"></div>
                    <div style="background-color: #ffffff; padding: 40px 20px 30px; text-align: center; border-bottom: 1px solid #f3f4f6;">
                        <h1 style="margin: 0; color: #fff; font-size: 42px; font-weight: 800; letter-spacing: -1.5px; background: linear-gradient(to right, #003399, #009ce3, #6dd45c); -webkit-background-clip: text; -webkit-text-fill-color: transparent;">
                            Branch
                        </h1>
                        <p style="color: #6b7280; margin: 15px 0 0 0; font-size: 13px; text-transform: uppercase; letter-spacing: 1.5px; font-weight: 600;">
                            New Project Inquiry
                        </p>
                    </div>
                    <div style="padding: 30px;">
                        <h2 style="color: #111827; font-size: 18px; margin-top: 0; border-bottom: 2px solid #f3f4f6; padding-bottom: 10px;">Client Details</h2>
                        <table style="width: 100%; border-collapse: collapse; margin-bottom: 30px;">
                            <tr>
                                <td style="padding: 10px 0; color: #6b7280; font-size: 14px; width: 120px;"><strong>Name:</strong></td>
                                <td style="padding: 10px 0; color: #111827; font-size: 15px;">${safeName}</td>
                            </tr>
                            <tr>
                                <td style="padding: 10px 0; color: #6b7280; font-size: 14px;"><strong>Email:</strong></td>
                                <td style="padding: 10px 0; font-size: 15px;">
                                    <a href="mailto:${safeEmail}" style="color: #009ce3; text-decoration: none; font-weight: 500;">${safeEmail}</a>
                                </td>
                            </tr>
                            <tr>
                                <td style="padding: 10px 0; color: #6b7280; font-size: 14px;"><strong>Company:</strong></td>
                                <td style="padding: 10px 0; color: #111827; font-size: 15px;">${safeCompany}</td>
                            </tr>
                        </table>
                        <h2 style="color: #111827; font-size: 18px; margin-top: 0; border-bottom: 2px solid #f3f4f6; padding-bottom: 10px;">Project Scope</h2>
                        <table style="width: 100%; border-collapse: collapse; margin-bottom: 30px;">
                            <tr>
                                <td style="padding: 10px 0; color: #6b7280; font-size: 14px; width: 120px;"><strong>Type:</strong></td>
                                <td style="padding: 10px 0; color: #111827; font-size: 15px; font-weight: 500;">${safeProjectType}</td>
                            </tr>
                            <tr>
                                <td style="padding: 10px 0; color: #6b7280; font-size: 14px;"><strong>Budget:</strong></td>
                                <td style="padding: 10px 0; color: #6dd45c; font-size: 15px; font-weight: 600;">${safeBudget}</td>
                            </tr>
                        </table>
                        <h2 style="color: #111827; font-size: 18px; margin-top: 0; border-bottom: 2px solid #f3f4f6; padding-bottom: 10px;">Message</h2>
                        <div style="background-color: #f9fafb; padding: 20px; border-radius: 6px; color: #374151; font-size: 15px; line-height: 1.6; white-space: pre-wrap; border-left: 4px solid #009ce3;">${safeMessage}</div>
                    </div>
                    <div style="background-color: #f8fafc; padding: 20px; text-align: center; border-top: 1px solid #e5e7eb;">
                        <p style="color: #94a3b8; font-size: 12px; margin: 0;">© 2026 Branch. All rights reserved.</p>
                    </div>
                </div>
            `
        });

        // --- 2. Send Confirmation to Client ---
        await transporter.sendMail({
            from: `"Branch" <${process.env.GMAIL_USER}>`,
            to: email, // Sending to the client who submitted the form
            subject: `Thank you for reaching out, ${subjectSafeName}!`,
            html: `
                <div style="font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; background-color: #ffffff; border: 1px solid #e5e7eb; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);">
                    
                    <!-- Gradient Accent Bar -->
                    <div style="height: 6px; background: linear-gradient(to right, #003399, #009ce3, #6dd45c); background-color: #003399;"></div>

                    <!-- Header -->
                    <div style="background-color: #ffffff; padding: 30px 20px; text-align: center; border-bottom: 1px solid #f3f4f6;">
                        <h1 style="margin: 0; color: #fff; font-size: 32px; font-weight: 800; letter-spacing: -1px; background: linear-gradient(to right, #003399, #009ce3, #6dd45c); -webkit-background-clip: text; -webkit-text-fill-color: transparent;">
                            Branch
                        </h1>
                    </div>

                    <!-- Content -->
                    <div style="padding: 40px 30px; color: #374151; font-size: 16px; line-height: 1.6;">
                        <p style="margin-top: 0; font-size: 18px; color: #111827; font-weight: 600;">Hi ${safeName},</p>
                        
                        <p>Thank you for reaching out to us! This is an automated message to confirm that we have successfully received your project inquiry.</p>
                        
                        <p>Our team is currently reviewing the details you provided. We aim to respond to all inquiries within 1 to 2 business days to discuss the next steps and how we can help you grow.</p>
                        
                        <p>If you have any additional information you'd like to share in the meantime, feel free to reply directly to this email.</p>
                        
                        <p style="margin-bottom: 0; margin-top: 30px;">Best regards,<br><strong style="color: #111827;">The Branch Team</strong></p>
                    </div>

                    <!-- Footer -->
                    <div style="background-color: #f8fafc; padding: 20px; text-align: center; border-top: 1px solid #e5e7eb;">
                        <p style="color: #94a3b8; font-size: 12px; margin: 0;">© 2026 Branch. All rights reserved.</p>
                    </div>

                </div>
            `
        });
        
        // Respond with success only after both emails are sent
        response.status(200).json({ success: true, message: "Emails sent successfully" });
    } catch (error) {
        console.error("Mail Error:", error);
        response.status(500).json({ success: false, error: "Failed to send email." });
    }
});


// Unknown API routes get JSON, not Express's default HTML page.
app.use("/api", (request, response) => response.status(404).json({ error: "Not found" }));

// Any other unknown address gets the site's own 404 page (English under /en/) with a real 404 status.
app.use((request, response, next) => {
  if (request.method !== "GET" && request.method !== "HEAD") return next();
  const page = request.path.startsWith("/en/") ? ["en", "404.html"] : ["404.html"];
  response.status(404).sendFile(path.join(__dirname, "..", "frontend", ...page));
});

// Must be last: catches every error so no stack trace reaches the browser.
app.use(errorHandler);

// Start Server
async function start() {
  await ensureIndexes();

  app.listen(port, "0.0.0.0", () => {
    console.log(`Branch server is running on port ${port}`);
  });

  startBillingScheduler();
}

start().catch((error) => {
  console.error("Failed to start server:", error);
  process.exit(1);
});