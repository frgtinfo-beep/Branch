// Cookieless, first-party website analytics.
//
// Privacy design (see frontend/privacy.html and cookies.html):
// - No cookies or other identifiers are stored on the visitor's device.
// - IP addresses are never stored. A visitor is counted once per day through
//   a hash of (daily salt + IP + user agent); the salt is replaced every day
//   and the old one discarded, so hashes can't be linked across days or
//   reversed to an IP.
// - Browsers that send Global Privacy Control or Do Not Track are skipped
//   client-side; bots are dropped here.
// - Raw events expire after ~13 months (TTL index in db/index.js).

const crypto = require("crypto");
const express = require("express");
const { analytics, settings } = require("../db");
const { requirePortalPage, requirePortalApi, requireRole } = require("../middleware/portalAuth");
const { analyticsPage } = require("../views/portal/analytics");
const { SITES, SITE_IDS } = require("../config/sites");

const router = express.Router();

const TIME_ZONE = "Europe/Amsterdam";
const SALT_DOC_ID = "analyticsSalt";
const BOT_PATTERN = /bot|crawl|spider|slurp|headless|lighthouse|preview|monitor|curl|wget|python|axios|node-fetch/i;
const LOCAL_HOSTS = ["localhost", "127.0.0.1", ""];
// Names the site scripts are allowed to send; anything else is dropped.
// The first group comes from branch.nu's own analytics.js, the second from
// site-analytics.js on client websites.
const EVENT_NAMES = new Set([
  "contact_link", "whatsapp", "phone", "email", "package_cta", "package_details",
  "view_packages", "start_project", "form_submit", "language", "legal_link", "portal_link",
  "booking", "social", "outbound", "download",
]);

const dayFormatter = new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE, year: "numeric", month: "2-digit", day: "2-digit" });
function amsterdamDay(date) {
  return dayFormatter.format(date);
}

function clean(value, max) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

// --- daily salt (kept in the db so restarts on the same day don't double-count)
// Cached as a promise so requests arriving together on a new day share one
// lookup instead of each creating (and overwriting) a different salt.
let cachedSalt = null;
function saltFor(day) {
  if (!cachedSalt || cachedSalt.day !== day) {
    cachedSalt = { day, salt: loadSalt(day) };
    cachedSalt.salt.catch(() => { cachedSalt = null; });
  }
  return cachedSalt.salt;
}
async function loadSalt(day) {
  const col = await settings();
  const doc = await col.findOne({ _id: SALT_DOC_ID });
  if (doc && doc.day === day) return doc.salt;
  // New day: replace (not keep) yesterday's salt
  const salt = crypto.randomBytes(32).toString("hex");
  await col.updateOne({ _id: SALT_DOC_ID }, { $set: { day, salt } }, { upsert: true });
  return salt;
}

// --- simple per-IP rate limit (in memory; IPs are not persisted)
const hits = new Map();
setInterval(() => hits.clear(), 60 * 1000).unref();
function rateLimited(ip) {
  const count = (hits.get(ip) || 0) + 1;
  hits.set(ip, count);
  return count > 120;
}

// Public collector. sendBeacon posts text/plain (no CORS preflight), so the
// body is parsed by hand.
router.post("/api/collect", express.text({ type: "*/*", limit: "4kb" }), async (req, res) => {
  res.status(204).end(); // never make the visitor wait on analytics
  try {
    const ua = req.get("user-agent") || "";
    if (!ua || BOT_PATTERN.test(ua) || rateLimited(req.ip)) return;

    let body;
    try { body = JSON.parse(typeof req.body === "string" ? req.body : "{}"); } catch { return; }

    const type = ["pageview", "event", "duration"].includes(body.type) ? body.type : null;
    if (!type) return;
    // Active seconds on a page; one segment is capped at 30 minutes
    const seconds = type === "duration" ? Math.round(Number(body.seconds)) : 0;
    if (type === "duration" && !(seconds >= 1 && seconds <= 1800)) return;
    const name = type === "event" ? clean(body.name, 40) : "";
    if (type === "event" && !EVENT_NAMES.has(name)) return;
    // branch.nu's own script sends no site id
    const site = body.site === undefined ? "branch" : clean(body.site, 40);
    if (!SITE_IDS.has(site)) return;

    const now = new Date();
    const day = amsterdamDay(now);
    const salt = await saltFor(day);
    const visitor = crypto.createHash("sha256").update(`${salt}|${req.ip}|${ua}`).digest("hex").slice(0, 16);

    const device = ["mobile", "tablet", "desktop"].includes(body.device) ? body.device : "desktop";
    const col = await analytics();
    await col.insertOne({
      ts: now,
      day,
      type,
      name,
      label: clean(body.label, 60),
      path: clean(body.path, 120) || "/",
      ref: clean(body.ref, 80).toLowerCase(),
      device,
      lang: /^[a-z]{2}$/.test(body.lang) ? body.lang : "nl",
      host: clean(body.host, 80).toLowerCase(),
      site,
      v: visitor,
      ...(type === "duration" ? { seconds } : {}),
    });
  } catch (err) {
    console.error("analytics collect failed:", err.message);
  }
});

// --- dashboard

router.get("/portal/analytics", requirePortalPage, (req, res) => {
  if (!["admin", "bestuur"].includes(req.session.portalUser.role)) return res.redirect("/portal");
  res.send(analyticsPage(req.session.portalUser, SITES));
});

function dayList(endDay, count) {
  const [y, m, d] = endDay.split("-").map(Number);
  const out = [];
  for (let i = count - 1; i >= 0; i--) {
    const date = new Date(Date.UTC(y, m - 1, d - i, 12));
    out.push(date.toISOString().slice(0, 10));
  }
  return out;
}

function periodDays(query) {
  return [7, 30, 90].includes(Number(query.days)) ? Number(query.days) : 30;
}

const LIVE_WINDOW_MS = 30 * 60 * 1000;

// Overview: one row per site with totals, a daily visits series and live count
router.get("/api/portal/analytics/sites", requirePortalApi, requireRole("admin", "bestuur"), async (req, res) => {
  const days = periodDays(req.query);
  const today = amsterdamDay(new Date());
  const all = dayList(today, days * 2);
  const firstCurrent = all[days];
  const current = all.slice(days);

  const col = await analytics();
  const [visits, live] = await Promise.all([
    col.aggregate([
      { $match: { day: { $gte: all[0], $lte: today }, host: { $nin: LOCAL_HOSTS }, type: "pageview" } },
      { $group: { _id: { site: "$site", day: "$day", v: "$v" }, pageviews: { $sum: 1 } } },
      { $group: { _id: { site: "$_id.site", day: "$_id.day" }, visits: { $sum: 1 }, pageviews: { $sum: "$pageviews" } } },
    ]).toArray(),
    col.aggregate([
      { $match: { host: { $nin: LOCAL_HOSTS }, ts: { $gte: new Date(Date.now() - LIVE_WINDOW_MS) } } },
      { $group: { _id: { site: "$site", v: "$v" } } },
      { $group: { _id: "$_id.site", n: { $sum: 1 } } },
    ]).toArray(),
  ]);

  const liveBySite = Object.fromEntries(live.map((l) => [l._id, l.n]));
  const sites = SITES.map((site) => {
    const rows = visits.filter((r) => r._id.site === site.id);
    const totals = { current: { visits: 0, pageviews: 0 }, previous: { visits: 0, pageviews: 0 } };
    const byDay = {};
    rows.forEach((r) => {
      const bucket = r._id.day >= firstCurrent ? "current" : "previous";
      totals[bucket].visits += r.visits;
      totals[bucket].pageviews += r.pageviews;
      if (bucket === "current") byDay[r._id.day] = r.visits;
    });
    return {
      ...site,
      liveVisitors: liveBySite[site.id] || 0,
      totals,
      daily: current.map((d) => byDay[d] || 0),
    };
  });

  res.json({ days, range: { from: firstCurrent, to: today }, sites });
});

router.get("/api/portal/analytics", requirePortalApi, requireRole("admin", "bestuur"), async (req, res) => {
  const days = periodDays(req.query);
  const site = SITES.find((s) => s.id === req.query.site) || SITES[0];
  const today = amsterdamDay(new Date());
  const all = dayList(today, days * 2);
  const previous = all.slice(0, days);
  const current = all.slice(days);
  const firstCurrent = current[0];
  const match = { day: { $gte: all[0], $lte: today }, host: { $nin: LOCAL_HOSTS }, site: site.id };

  const col = await analytics();
  const [visits, pages, referrers, events, live, visitDurations, pageDurations] = await Promise.all([
    // One row per visitor per day
    col.aggregate([
      { $match: { ...match, type: "pageview" } },
      { $group: { _id: { day: "$day", v: "$v" }, pageviews: { $sum: 1 }, device: { $first: "$device" }, lang: { $first: "$lang" } } },
    ]).toArray(),
    col.aggregate([
      { $match: { ...match, type: "pageview", day: { $gte: firstCurrent, $lte: today } } },
      { $group: { _id: "$path", pageviews: { $sum: 1 } } },
      { $sort: { pageviews: -1 } },
      { $limit: 10 },
    ]).toArray(),
    col.aggregate([
      { $match: { ...match, type: "pageview", day: { $gte: firstCurrent, $lte: today }, ref: { $ne: "" } } },
      { $group: { _id: "$ref", visits: { $sum: 1 } } },
      { $sort: { visits: -1 } },
      { $limit: 10 },
    ]).toArray(),
    col.aggregate([
      { $match: { ...match, type: "event" } },
      { $group: { _id: { name: "$name", label: "$label", current: { $gte: ["$day", firstCurrent] } }, count: { $sum: 1 } } },
    ]).toArray(),
    col.aggregate([
      { $match: { host: { $nin: LOCAL_HOSTS }, site: site.id, ts: { $gte: new Date(Date.now() - LIVE_WINDOW_MS) } } },
      { $group: { _id: "$v" } },
      { $count: "n" },
    ]).toArray(),
    // Total active seconds per visit (visitor-day)
    col.aggregate([
      { $match: { ...match, type: "duration" } },
      { $group: { _id: { day: "$day", v: "$v" }, seconds: { $sum: "$seconds" } } },
    ]).toArray(),
    // Average active seconds per page, per visit that saw it
    col.aggregate([
      { $match: { ...match, type: "duration", day: { $gte: firstCurrent, $lte: today } } },
      { $group: { _id: { path: "$path", day: "$day", v: "$v" }, seconds: { $sum: "$seconds" } } },
      { $group: { _id: "$_id.path", avgSeconds: { $avg: "$seconds" } } },
    ]).toArray(),
  ]);

  // Visit length: average, median and a fixed set of buckets
  const BUCKETS = [["< 10 s", 10], ["10–30 s", 30], ["30 s – 1 min", 60], ["1–3 min", 180], ["3–10 min", 600], ["10 min +", Infinity]];
  function durationStats(list) {
    if (!list.length) return { visits: 0, avgSeconds: 0, medianSeconds: 0 };
    const sorted = list.slice().sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);
    return {
      visits: list.length,
      avgSeconds: Math.round(list.reduce((a, b) => a + b, 0) / list.length),
      medianSeconds: sorted.length % 2 ? sorted[mid] : Math.round((sorted[mid - 1] + sorted[mid]) / 2),
    };
  }
  const currentDurations = visitDurations.filter((d) => d._id.day >= firstCurrent).map((d) => d.seconds);
  const previousDurations = visitDurations.filter((d) => d._id.day < firstCurrent).map((d) => d.seconds);
  const duration = {
    current: durationStats(currentDurations),
    previous: durationStats(previousDurations),
    buckets: BUCKETS.map(([label, max], i) => ({
      label,
      visits: currentDurations.filter((s) => s < max && s >= (i ? BUCKETS[i - 1][1] : 0)).length,
    })),
  };
  const avgByPath = Object.fromEntries(pageDurations.map((p) => [p._id, Math.round(p.avgSeconds)]));

  const daily = Object.fromEntries(current.map((d) => [d, { day: d, visits: 0, pageviews: 0 }]));
  const totals = { current: { visits: 0, pageviews: 0 }, previous: { visits: 0, pageviews: 0 } };
  const devices = {};
  const languages = {};
  visits.forEach(({ _id, pageviews, device, lang }) => {
    const bucket = _id.day >= firstCurrent ? "current" : "previous";
    totals[bucket].visits += 1;
    totals[bucket].pageviews += pageviews;
    if (bucket === "current") {
      daily[_id.day].visits += 1;
      daily[_id.day].pageviews += pageviews;
      devices[device] = (devices[device] || 0) + 1;
      languages[lang] = (languages[lang] || 0) + 1;
    }
  });

  const eventRows = events.map(({ _id, count }) => ({ name: _id.name, label: _id.label, current: _id.current, count }));

  res.json({
    site,
    days,
    range: { from: firstCurrent, to: today },
    liveVisitors: live[0] ? live[0].n : 0,
    totals,
    daily: current.map((d) => daily[d]),
    pages: pages.map((p) => ({ path: p._id, pageviews: p.pageviews, avgSeconds: avgByPath[p._id] || 0 })),
    duration,
    referrers: referrers.map((r) => ({ source: r._id, visits: r.visits })),
    devices,
    languages,
    events: eventRows,
  });
});

module.exports = router;
