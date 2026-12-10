const express = require("express");
const path = require("path");
const bcrypt = require("bcryptjs");
const { ObjectId } = require("mongodb");
const { clients, transactions, billingRuns } = require("../db");
const { config } = require("../config/env");
const { requireAdminPage, requireAdminApi } = require("../middleware/adminAuth");
const { loginLimit, clearFailures } = require("../middleware/loginLimit");
const { billingTypeOf, validateNewClient, createClient, replaceOnboardingLink } = require("../services/clientService");
const { sendAlertEmail } = require("../services/emailService");
const { VAT_RATE_PERCENT } = require("../config/company");
const { renderInvoicePdf } = require("../services/invoicePdf");

const router = express.Router();
const viewsDir = path.join(__dirname, "..", "views");

router.get("/admin/login", (req, res) => {
  res.sendFile(path.join(viewsDir, "adminLogin.html"));
});

router.post("/admin/login", loginLimit, async (req, res) => {
  const { username, password } = req.body || {};

  const validUsername = typeof username === "string" && username === config.admin.username();
  const validPassword =
    typeof password === "string" && (await bcrypt.compare(password, config.admin.passwordHash()));

  const wantsJson = req.is("application/json");

  if (!validUsername || !validPassword) {
    if (wantsJson) {
      return res.status(401).json({ error: "Invalid credentials" });
    }
    return res.redirect("/admin/login");
  }

  clearFailures(req);
  // A fresh session id at login, so an id planted or seen earlier is useless.
  // A portal login in the same browser is carried over.
  const { portalUser } = req.session;
  await new Promise((resolve, reject) => req.session.regenerate((error) => (error ? reject(error) : resolve())));
  if (portalUser) req.session.portalUser = portalUser;
  req.session.isAdmin = true;
  req.session.adminExpiresAt = Date.now() + 8 * 60 * 60 * 1000;

  if (wantsJson) {
    return res.json({ success: true });
  }
  res.redirect("/admin");
});

router.post("/admin/logout", (req, res) => {
  req.session.destroy(() => res.json({ success: true }));
});

router.get("/admin", requireAdminPage, (req, res) => {
  res.sendFile(path.join(viewsDir, "adminDashboard.html"));
});

router.get("/api/admin/clients", requireAdminApi, async (req, res) => {
  try {
    const [clientsCol, transactionsCol] = await Promise.all([clients(), transactions()]);
    const allClients = await clientsCol.find({}).sort({ name: 1 }).toArray();

    const withTotals = await Promise.all(
      allClients.map(async (client) => {
        const unbilled = await transactionsCol
          .find({ client_id: client.client_id, billed: false, cancelled: { $ne: true } })
          .toArray();
        const unbilledTotal =
          unbilled.reduce((cents, txn) => cents + Math.round(Number(txn.fee_amount.toString()) * 100), 0) / 100;

        return {
          client_id: client.client_id,
          name: client.name,
          currency: client.currency,
          mandate_status: client.mandate_status,
          active: client.active,
          collection_paused: !!client.collection_paused,
          unbilled_total: unbilledTotal,
          billing_type: billingTypeOf(client),
          price: Number(client.monthly_amount ?? client.fee_amount ?? 0),
        };
      }),
    );

    res.json(withTotals);
  } catch (error) {
    console.error("GET /api/admin/clients error:", error);
    res.status(500).json({ error: "Failed to load clients" });
  }
});

router.get("/api/admin/clients/:clientId/billing-runs", requireAdminApi, async (req, res) => {
  try {
    const [clientsCol, billingRunsCol] = await Promise.all([clients(), billingRuns()]);
    const client = await clientsCol.findOne({ client_id: req.params.clientId });
    if (!client) {
      return res.status(404).json({ error: "Unknown client" });
    }

    const runs = await billingRunsCol
      .find({ client_id: req.params.clientId })
      .sort({ period_end: -1 })
      .toArray();

    res.json(
      runs.map((run) => ({
        id: run._id.toString(),
        invoice_number: run.invoice_number || null,
        period_start: run.period_start,
        period_end: run.period_end,
        transaction_count: run.transaction_count,
        total_amount: Number(run.total_amount),
        currency: client.currency,
        status: run.status,
        // Runs collected before the Mollie switch only have a GoCardless id.
        payment_id: run.mollie_payment_id || run.gocardless_payment_id,
      })),
    );
  } catch (error) {
    console.error("GET /api/admin/clients/:clientId/billing-runs error:", error);
    res.status(500).json({ error: "Failed to load billing runs" });
  }
});

// Re-renders from the snapshot stored at invoice time, so this is always
// byte-for-byte the same invoice the client was emailed.
router.get("/api/admin/billing-runs/:runId/invoice.pdf", requireAdminApi, async (req, res) => {
  try {
    if (!ObjectId.isValid(req.params.runId)) return res.status(404).json({ error: "Unknown invoice" });
    const billingRunsCol = await billingRuns();
    const run = await billingRunsCol.findOne({ _id: new ObjectId(req.params.runId) });
    if (!run || !run.invoice) return res.status(404).json({ error: "Unknown invoice" });

    const pdf = await renderInvoicePdf(run.invoice);
    res.set("Content-Type", "application/pdf");
    res.set("Content-Disposition", `inline; filename="Factuur-${run.invoice_number}-Branch.pdf"`);
    res.send(pdf);
  } catch (error) {
    console.error("GET /api/admin/billing-runs/:runId/invoice.pdf error:", error);
    res.status(500).json({ error: "Failed to render invoice" });
  }
});

// Browsers can't send JSON cross-site without a preflight, so together with
// the SameSite cookie this keeps other websites from acting as the admin.
function requireJson(req, res, next) {
  if (req.is("application/json")) return next();
  res.status(415).json({ error: "Expected JSON" });
}

// Branch gets an email for every change here, so one nobody on the team made
// is noticed. Never contains the link or the API key.
function notifyBranch(subject, client) {
  sendAlertEmail({
    subject,
    summary: "This was done from the billing admin. If it wasn't you, change the admin password right away.",
    details: { client_id: client.client_id, name: client.name, billing_email: client.billing_email },
  }).catch((error) => console.error("Admin notice email failed:", error.message));
}

function linkFor(path) {
  return `${config.appBaseUrl()}${path}`;
}

router.get("/api/admin/vat-rate", requireAdminApi, (req, res) => res.json({ vat_rate: VAT_RATE_PERCENT }));

router.post("/api/admin/clients", requireAdminApi, requireJson, async (req, res) => {
  const { error: invalid, values } = validateNewClient(req.body);
  if (invalid) return res.status(400).json({ error: invalid });
  try {
    const { client, apiKey, path: linkPath } = await createClient(values);
    notifyBranch(`Client added: ${client.client_id}`, client);
    res.set("Cache-Control", "no-store");
    res.status(201).json({ name: client.name, link: linkFor(linkPath), expires_at: client.onboarding_expires_at, api_key: apiKey, client_id: client.client_id });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ error: "A client with this name already exists." });
    console.error("POST /api/admin/clients error:", error.message);
    res.status(500).json({ error: "Failed to add client" });
  }
});

router.post("/api/admin/clients/:clientId/onboarding-link", requireAdminApi, requireJson, async (req, res) => {
  try {
    const result = await replaceOnboardingLink(req.params.clientId);
    if (!result) return res.status(404).json({ error: "Unknown or stopped client" });
    notifyBranch(`New payment link made: ${result.client.client_id}`, result.client);
    res.set("Cache-Control", "no-store");
    res.json({ name: result.client.name, link: linkFor(result.path), expires_at: result.client.onboarding_expires_at });
  } catch (error) {
    console.error("POST onboarding-link error:", error.message);
    res.status(500).json({ error: "Failed to make a link" });
  }
});

// Stopping a client ends new invoices and collections. Their history stays.
router.post("/api/admin/clients/:clientId/active", requireAdminApi, requireJson, async (req, res) => {
  if (typeof req.body.active !== "boolean") return res.status(400).json({ error: "active must be true or false" });
  try {
    const client = await (await clients()).findOneAndUpdate(
      { client_id: req.params.clientId },
      { $set: { active: req.body.active, updated_at: new Date() } },
      { returnDocument: "after" },
    );
    if (!client) return res.status(404).json({ error: "Unknown client" });
    notifyBranch(`Client ${req.body.active ? "resumed" : "stopped"}: ${client.client_id}`, client);
    res.json({ active: client.active });
  } catch (error) {
    console.error("POST active error:", error.message);
    res.status(500).json({ error: "Failed to update client" });
  }
});

module.exports = router;
