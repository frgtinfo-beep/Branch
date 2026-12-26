// Website forms of Branch's client sites (static sites on their own domain).
// The form posts here, we check it and email it straight to the client.
// Nothing of the content is stored: client forms can contain health or other
// personal data, so Branch only passes the message on (processor role, no
// database copy). After a successful send, analytics records only THAT a form
// arrived (form id and page), so the dashboard can count real leads.
const express = require("express");
const nodemailer = require("nodemailer");
const { escapeHtml } = require("../utils/html");
const { recordServerEvent } = require("./analytics");

const router = express.Router();

const PHONE_PATTERN = /^\+?[0-9 ()-]{8,20}$/;
const EMAIL_PATTERN = /^[^\s@"<>]+@[^\s@"<>]+\.[^\s@"<>]+$/;

// One entry per client site. `to` can be overridden per client via an env var.
const SITES = {
  okure: {
    name: "Okuré Zorggroep & Solutions",
    origins: ["https://okure.nl", "https://www.okure.nl"],
    to: () => process.env.OKURE_FORM_TO || "infookure@gmail.com",
    forms: {
      zorgaanvraag: {
        subject: "Zorgaanvraag via de website",
        fields: {
          wie: { label: "Aanvraag van", max: 60 },
          zorg: { label: "Zoekt hulp bij", max: 120 },
          naam: { label: "Naam", required: true, max: 100 },
          telefoon: { label: "Telefoonnummer", required: true, max: 30, phone: true },
          bericht: { label: "Bericht", max: 1500 },
        },
      },
      verwijzer: {
        subject: "Aanmelding via verwijzer",
        fields: {
          naam: { label: "Naam en functie", required: true, max: 100 },
          organisatie: { label: "Organisatie", max: 100 },
          telefoon: { label: "Telefoonnummer", required: true, max: 30, phone: true },
          bericht: { label: "Startdatum, woonplaats, zorgvraag", max: 1500 },
        },
      },
      offerte: {
        subject: "Zakelijke offerte-aanvraag",
        fields: {
          organisatie: { label: "Organisatie", required: true, max: 100 },
          naam: { label: "Contactpersoon", required: true, max: 100 },
          telefoon: { label: "Telefoonnummer", required: true, max: 30, phone: true },
          email: { label: "E-mail", max: 254, email: true },
          vraag: { label: "Waar gaat het om", max: 120 },
          bericht: { label: "Diensten, functies, periode", max: 1500 },
        },
      },
      sollicitatie: {
        subject: "Sollicitatie via de website",
        fields: {
          naam: { label: "Naam", required: true, max: 100 },
          telefoon: { label: "Telefoonnummer", required: true, max: 30, phone: true },
          functie: { label: "Functie", max: 120 },
          bericht: { label: "Over zichzelf en beschikbaarheid", max: 1500 },
        },
      },
    },
  },
};

function transporter() {
  return nodemailer.createTransport({
    service: "gmail",
    auth: { user: process.env.GMAIL_USER, pass: process.env.GMAIL_APP_PASSWORD },
  });
}

// CORS for exactly the client's own origins (not "*": the endpoint relays mail)
function corsFor(site) {
  return (req, res, next) => {
    const origin = req.get("Origin");
    if (origin && site.origins.includes(origin)) {
      res.set("Access-Control-Allow-Origin", origin);
      res.set("Vary", "Origin");
      res.set("Access-Control-Allow-Methods", "POST, OPTIONS");
      res.set("Access-Control-Allow-Headers", "Content-Type");
      res.set("Access-Control-Max-Age", "600");
    }
    if (req.method === "OPTIONS") return res.sendStatus(origin && site.origins.includes(origin) ? 204 : 403);
    next();
  };
}

router.use("/api/forms/:site", (req, res, next) => {
  const site = SITES[req.params.site];
  if (!site) return res.status(404).json({ success: false, error: "Unknown site" });
  req.clientSite = site;
  corsFor(site)(req, res, next);
});

router.post("/api/forms/:site", async (req, res) => {
  const site = req.clientSite;
  const origin = req.get("Origin");
  if (!origin || !site.origins.includes(origin)) {
    return res.status(403).json({ success: false, error: "Origin not allowed" });
  }
  const body = req.body || {};

  // Honeypot: real visitors never fill this hidden field. Pretend it worked.
  if (typeof body.website === "string" && body.website.trim()) {
    return res.status(200).json({ success: true });
  }

  const form = site.forms[body.form];
  if (!form) return res.status(400).json({ success: false, error: "Unknown form" });

  const rows = [];
  for (const [key, rule] of Object.entries(form.fields)) {
    const raw = body[key];
    const value = typeof raw === "string" ? raw.trim() : "";
    if (rule.required && !value) return res.status(400).json({ success: false, error: `${key} is required`, field: key });
    if (!value) continue;
    if (value.length > rule.max) return res.status(400).json({ success: false, error: `${key} is too long`, field: key });
    if (rule.phone && !PHONE_PATTERN.test(value)) return res.status(400).json({ success: false, error: "Invalid phone number", field: key });
    if (rule.email && !EMAIL_PATTERN.test(value)) return res.status(400).json({ success: false, error: "Invalid email address", field: key });
    rows.push([rule.label, value, rule]);
  }

  const lang = body.lang === "en" ? "en" : "nl";
  const page = typeof body.page === "string" ? body.page.slice(0, 200) : "";
  const replyEmail = rows.find(([, , rule]) => rule.email);
  const nameRow = rows.find(([label]) => /naam|contactpersoon/i.test(label));
  const subject = `${form.subject}: ${(nameRow ? nameRow[1] : "").replace(/[\r\n]+/g, " ")}`.slice(0, 150);

  const table = rows
    .map(([label, value, rule]) => {
      let shown = escapeHtml(value).replace(/\n/g, "<br>");
      if (rule.phone) shown = `<a href="tel:${escapeHtml(value.replace(/[^0-9+]/g, ""))}">${escapeHtml(value)}</a>`;
      if (rule.email) shown = `<a href="mailto:${escapeHtml(value)}">${escapeHtml(value)}</a>`;
      return `<tr><td style="padding:8px 14px 8px 0;color:#535E6C;vertical-align:top;white-space:nowrap">${escapeHtml(label)}</td><td style="padding:8px 0;color:#0B1930">${shown}</td></tr>`;
    })
    .join("");

  try {
    await transporter().sendMail({
      from: `"Website ${site.name}" <${process.env.GMAIL_USER}>`,
      to: site.to(),
      ...(replyEmail ? { replyTo: replyEmail[1] } : {}),
      subject,
      text: rows.map(([label, value]) => `${label}: ${value}`).join("\n") + `\n\nVerstuurd via ${page || origin} (${lang.toUpperCase()})`,
      html: `<div style="font-family:Helvetica,Arial,sans-serif;max-width:600px;margin:0 auto;border:1px solid #DCD6CA;border-radius:10px;overflow:hidden">
        <div style="background:#0B1930;color:#F6F4EF;padding:20px 24px;font-size:18px;font-weight:700">${escapeHtml(form.subject)}</div>
        <div style="padding:20px 24px"><table style="border-collapse:collapse;font-size:15px">${table}</table>
        <p style="margin:20px 0 0;color:#535E6C;font-size:12px">Verstuurd via ${escapeHtml(page || origin)} (${lang.toUpperCase()}). Branch bewaart deze gegevens niet; dit bericht is de enige kopie.</p></div></div>`,
    });
  } catch (error) {
    console.error("Client form mail failed:", error.message);
    return res.status(502).json({ success: false, error: "Could not send" });
  }
  // Not awaited: the visitor shouldn't wait on analytics
  recordServerEvent(req, { site: req.params.site, name: "form_sent", label: body.form, path: page, lang });
  return res.status(200).json({ success: true });
});

module.exports = router;
