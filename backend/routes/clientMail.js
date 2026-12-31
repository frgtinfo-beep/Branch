// Booking emails for client sites with their own booking system (e.g. Fresh Fadez).
// Their SERVER posts here with a secret key and we send the mail from Branch's
// mailbox, in the client's name. Unlike /api/forms this can reach any address
// (the client's customers), so it only accepts a valid key, a fixed layout (no
// HTML) and buttons to the client's own website, up to a daily maximum.
// Nothing of the content is stored or logged: it holds customer details.
const express = require("express");
const crypto = require("crypto");
const path = require("path");
const nodemailer = require("nodemailer");
const { escapeHtml } = require("../utils/html");
const { rateLimit } = require("../middleware/security");

// One entry per client. Without its key in the environment, a client is switched off.
const CLIENTS = {
  freshfadez: {
    name: "Fresh Fadez",
    key: () => process.env.FRESHFADEZ_MAIL_KEY,
    links: ["https://freshfadezstudios.nl/"],
    site: "https://freshfadezstudios.nl",
    address: ["De Waag 8", "8232 DG Lelystad"],
    map: "https://www.google.com/maps/search/?api=1&query=Fresh%20Fadez%2C%20De%20Waag%208%2C%208232%20DG%20Lelystad",
    phone: { label: "06 86 38 64 17", tel: "+31686386417" },
    logo: { file: "freshfadez-logo.png", width: 268, height: 52 },
    photo: { file: "freshfadez-photo.jpg", alt: { nl: "Een kapper aan het werk bij Fresh Fadez", en: "A barber at work at Fresh Fadez" } },
  },
};
// Every client shares one Gmail mailbox with its own daily limit, so one site can't use it all up.
const DAILY_MAX = 200;
const MIN_KEY_LENGTH = 32;

const EMAIL_PATTERN = /^[^\s@"<>,;]+@[^\s@"<>,;]+\.[^\s@"<>,;]+$/;
const isText = (v, max) => typeof v === "string" && v.trim() !== "" && v.length <= max;
const isEmail = (v) => isText(v, 254) && EMAIL_PATTERN.test(v);
const oneLine = (v) => v.replace(/[\r\n]+/g, " ").trim();

function sameKey(given, expected) {
  const hash = (v) => crypto.createHash("sha256").update(v).digest();
  return crypto.timingSafeEqual(hash(given), hash(expected));
}

// Returns what is wrong with the request, or null.
function problemWith(body, client) {
  const { to, replyTo, subject, lang, title, intro, highlight, rows = [], button, note } = body;
  if (!isEmail(to)) return "to must be one email address";
  if (replyTo !== undefined && !isEmail(replyTo)) return "replyTo must be one email address";
  if (!isText(subject, 150)) return "subject is required (max 150)";
  if (!["nl", "en"].includes(lang)) return "lang must be nl or en";
  if (!isText(title, 150)) return "title is required (max 150)";
  if (!isText(intro, 1000)) return "intro is required (max 1000)";
  if (highlight !== undefined && !isText(highlight, 150)) return "highlight is too long (max 150)";
  if (note !== undefined && !isText(note, 1000)) return "note is too long (max 1000)";
  if (body.photo !== undefined && typeof body.photo !== "boolean") return "photo must be true or false";
  if (!Array.isArray(rows) || rows.length > 12 || !rows.every((r) => Array.isArray(r) && r.length === 2 && isText(r[0], 60) && isText(r[1], 600))) return "rows must be [label, text] pairs";
  if (button !== undefined && !(button && isText(button.label, 60) && isText(button.url, 500) && client.links.some((l) => button.url.startsWith(l)))) return "button must link to the client's own website";
  return null;
}

// Built up like the client's website: dark header with the logo, photo, big title, light section with
// ruled rows and a round button, dark closing block. Tables and inline styles, because mail programs
// (Outlook above all) ignore most CSS. The pictures travel along with the email (cid:), so they also
// show where pictures from the internet are blocked.
const INK = "#121417", PAPER = "#F2F3F1", LINE = "#D4D8DB", MUTED = "#5B6168", MIST = "#C4C9CE";
const FONT = "font-family:Archivo,'Helvetica Neue',Helvetica,Arial,sans-serif";
const WORDS = {
  nl: { route: "Open de route", call: "Bel", powered: "Aangedreven door" },
  en: { route: "Open directions", call: "Call", powered: "Powered by" },
};

function render({ title, intro, highlight, rows = [], button, note, photo, lang }, client) {
  const br = (v) => escapeHtml(v).replace(/\n/g, "<br>");
  const w = WORDS[lang];
  const { logo } = client;
  const cell = (bg, padding, inner, extra = "") => `<tr><td class="pad" bgcolor="${bg}" style="background-color:${bg};padding:${padding};${FONT};${extra}">${inner}</td></tr>`;
  const table = rows
    .map(([label, value]) => `<tr><td style="padding:14px 16px 14px 0;border-bottom:1px solid ${LINE};color:${MUTED};${FONT};font-size:15px;line-height:1.45;vertical-align:top;width:38%">${escapeHtml(label)}</td><td style="padding:14px 0;border-bottom:1px solid ${LINE};color:${INK};${FONT};font-size:16px;line-height:1.45;font-weight:600;vertical-align:top">${br(value)}</td></tr>`)
    .join("");
  const body = [
    highlight ? `<p class="big" style="margin:0;padding:22px 0;border-top:2px solid ${INK};border-bottom:2px solid ${INK};font-size:25px;line-height:1.2;font-weight:700;letter-spacing:-.01em;color:${INK}">${escapeHtml(highlight)}</p>` : "",
    table ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse">${table}</table>` : "",
    note ? `<p style="margin:26px 0 0;font-size:16px;line-height:1.6;color:${INK}">${br(note)}</p>` : "",
    button ? `<table role="presentation" class="btn" cellpadding="0" cellspacing="0" border="0" style="margin:28px 0 0"><tr><td align="center" bgcolor="${INK}" style="background-color:${INK};border-radius:999px"><a href="${escapeHtml(button.url)}" style="display:block;padding:17px 32px;${FONT};font-size:16px;line-height:1.1;font-weight:700;color:#ffffff;text-decoration:none">${escapeHtml(button.label)}</a></td></tr></table>` : "",
  ].join("\n");
  const html = `<!DOCTYPE html>
<html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light only"><meta name="supported-color-schemes" content="light only"><title>${escapeHtml(title)}</title>
<style>a{color:inherit}@media (max-width:520px){.outer{padding:0!important}.pad{padding-left:22px!important;padding-right:22px!important}.title{font-size:32px!important}.big{font-size:22px!important}.btn{width:100%!important}}</style></head>
<body style="margin:0;padding:0;background-color:${LINE}">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${escapeHtml([highlight, intro].filter(Boolean).join(" · "))}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${LINE}" style="background-color:${LINE}"><tr><td class="outer" align="center" style="padding:28px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;border-collapse:separate;border-radius:8px;overflow:hidden">
${cell(INK, "20px 36px", `<a href="${client.site}" style="text-decoration:none;color:#ffffff"><img src="cid:logo" alt="${escapeHtml(client.name)}" width="${logo.width}" height="${logo.height}" border="0" style="display:block;color:#ffffff;font-size:20px;font-weight:700"></a>`)}
${photo ? `<tr><td bgcolor="${INK}" style="background-color:${INK};padding:0;line-height:0;font-size:0"><img src="cid:photo" alt="${escapeHtml(client.photo.alt[lang])}" width="600" border="0" style="display:block;width:100%;height:auto;color:#ffffff"></td></tr>` : ""}
${cell(INK, photo ? "34px 36px 38px" : "22px 36px 38px", `<h1 class="title" style="margin:0;font-size:38px;line-height:1.05;font-weight:800;letter-spacing:-.025em;color:#ffffff">${escapeHtml(title)}</h1><p style="margin:14px 0 0;font-size:17px;line-height:1.55;color:${MIST}">${br(intro)}</p>`)}
${cell(PAPER, "36px 36px 42px", body)}
${cell(INK, "30px 36px", `<p style="margin:0;font-size:16px;line-height:1.6;color:#ffffff"><strong>${escapeHtml(client.name)}</strong><br><span style="color:${MIST}">${client.address.map(escapeHtml).join("<br>")}</span></p><p style="margin:14px 0 0;font-size:16px;line-height:2;color:#ffffff"><a href="${escapeHtml(client.map)}" style="color:#ffffff;text-decoration:underline">${w.route}</a> &nbsp;&nbsp; <a href="tel:${client.phone.tel}" style="color:#ffffff;text-decoration:underline">${w.call} ${client.phone.label}</a></p>`)}
</table>
<p style="margin:18px 0 0;${FONT};font-size:13px;line-height:1.5;color:${MUTED}">${w.powered} <a href="https://branch.nu" style="color:${MUTED};text-decoration:underline">Branch</a></p>
</td></tr></table>
</body></html>`;
  const text = [title, "", intro, ...(highlight ? ["", highlight] : []), "", ...rows.map(([l, v]) => `${l}: ${v}`), ...(note ? ["", note] : []), ...(button ? ["", `${button.label}: ${button.url}`] : []), "", [client.name, ...client.address].join(", "), client.phone.label].join("\n");
  const picture = (cid, file) => ({ cid, filename: file, path: path.join(__dirname, "..", "assets", "mail", file), contentDisposition: "inline" });
  return { html, text, attachments: [picture("logo", logo.file), ...(photo ? [picture("photo", client.photo.file)] : [])] };
}

function gmail(message) {
  return nodemailer
    .createTransport({ service: "gmail", auth: { user: process.env.GMAIL_USER, pass: process.env.GMAIL_APP_PASSWORD } })
    .sendMail(message);
}

// `send` is replaced in the tests, so they never send real mail.
function createClientMailRouter({ send = gmail, dailyMax = DAILY_MAX } = {}) {
  const router = express.Router();
  const sent = new Map(); // client id -> { day, count }

  router.use("/api/mail", rateLimit({ windowMs: 60 * 60 * 1000, max: 300, message: "Too many requests" }));
  router.post("/api/mail/:client", async (req, res) => {
    const id = req.params.client;
    const client = Object.hasOwn(CLIENTS, id) ? CLIENTS[id] : null;
    const key = client && client.key();
    const [scheme, given] = (req.get("authorization") || "").split(" ");
    if (!key || key.length < MIN_KEY_LENGTH || scheme !== "Bearer" || !given || !sameKey(given, key)) {
      return res.status(401).json({ success: false, error: "Unauthorized" });
    }
    const body = req.body || {};
    const problem = problemWith(body, client);
    if (problem) return res.status(400).json({ success: false, error: problem });

    const day = new Date().toISOString().slice(0, 10);
    const today = sent.get(id)?.day === day ? sent.get(id) : { day, count: 0 };
    sent.set(id, today);
    if (today.count >= dailyMax) {
      console.error(`Client mail: ${id} reached its maximum of ${dailyMax} emails today`);
      return res.status(429).json({ success: false, error: "Daily maximum reached" });
    }
    today.count += 1;
    try {
      await send({
        from: `"${client.name}" <${process.env.GMAIL_USER}>`,
        to: body.to,
        ...(body.replyTo ? { replyTo: body.replyTo } : {}),
        subject: oneLine(body.subject),
        ...render(body, client),
      });
    } catch (error) {
      today.count -= 1;
      console.error(`Client mail for ${id} failed:`, error.code || error.name || "unknown error");
      return res.status(502).json({ success: false, error: "Could not send" });
    }
    return res.status(200).json({ success: true });
  });
  return router;
}

module.exports = { createClientMailRouter };
