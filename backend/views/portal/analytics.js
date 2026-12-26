const { PORTAL_BRAND_HEAD, PORTAL_SCRIPT, portalNav } = require("./brandHead");

// Website analytics dashboard (admin + bestuur). Client code sits inside a
// template literal, so it avoids backticks and template placeholders.
function analyticsPage({ name, role }, sites) {
  // Safe inside a <script>: "<" can't close the tag
  const sitesJson = JSON.stringify(sites.map(({ id, name, url, serverForms }) => ({ id, name, url, serverForms: !!serverForms }))).replace(/</g, "\\u003c");
  return `<!doctype html>
<html lang="nl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Analytics — Branch Team Tool</title>
${PORTAL_BRAND_HEAD}
<style>
  .an-head { display: flex; align-items: center; justify-content: space-between; gap: 12px 16px; flex-wrap: wrap; margin-bottom: 20px; }
  .an-head h1 { font-size: 1.65rem; font-weight: 800; letter-spacing: -0.02em; color: var(--ink); margin: 0; }
  .an-head-left { display: flex; align-items: center; gap: 14px; flex-wrap: wrap; }
  .live { display: inline-flex; align-items: center; gap: 8px; font-size: 0.85rem; font-weight: 600; color: var(--text-2); background: var(--surface); border: 1px solid var(--border); border-radius: 999px; padding: 4px 12px 4px 10px; }
  .live-dot { width: 8px; height: 8px; border-radius: 50%; background: var(--success); box-shadow: 0 0 0 0 color-mix(in srgb, var(--success) 50%, transparent); animation: live-pulse 2s ease-out infinite; }
  @keyframes live-pulse { to { box-shadow: 0 0 0 7px transparent; } }
  .seg { display: inline-flex; padding: 3px; gap: 2px; background: var(--surface-sunken); border-radius: 10px; }
  .seg button { min-height: 32px; padding: 0 14px; border: 0; border-radius: 8px; background: transparent; color: var(--text-light); font: inherit; font-size: 0.85rem; font-weight: 700; cursor: pointer; }
  .seg button:hover { color: var(--ink); }
  .seg button[aria-pressed="true"] { background: var(--surface); color: var(--ink); box-shadow: 0 1px 2px var(--shadow); }

  .tiles { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 12px; margin-bottom: 16px; }
  @media (max-width: 1100px) { .tiles { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
  @media (max-width: 640px) { .tiles { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
  .tile { background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius); padding: 14px 16px; }
  .tile-label { font-size: 0.8rem; font-weight: 600; color: var(--text-light); margin: 0 0 6px; }
  .tile-value { font-size: 1.75rem; font-weight: 800; letter-spacing: -0.02em; color: var(--ink); margin: 0; line-height: 1.1; }
  .tile.hero .tile-value { font-size: 2.6rem; }
  .delta { display: inline-block; margin-top: 6px; font-size: 0.78rem; font-weight: 600; color: var(--text-light); }
  .delta.up { color: var(--success); }
  .delta.down { color: var(--danger); }

  .an-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; margin-top: 16px; }
  @media (max-width: 900px) { .an-grid { grid-template-columns: 1fr; } }
  .card-head { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; margin-bottom: 14px; }
  .card-head h2 { margin: 0; }
  .card-sub { font-size: 0.8rem; color: var(--text-light); }

  /* Column chart */
  .chart-wrap { position: relative; }
  .chart-wrap svg { display: block; width: 100%; height: 240px; overflow: visible; }
  .chart-wrap .grid line { stroke: var(--border); stroke-width: 1; shape-rendering: crispEdges; }
  .chart-wrap .tick { fill: var(--text-light); font-size: 11px; font-variant-numeric: tabular-nums; }
  .chart-wrap .col { fill: var(--primary); transition: opacity 120ms ease; }
  .chart-wrap.hovering .col { opacity: 0.45; }
  .chart-wrap.hovering .col.active { opacity: 1; }
  .chart-wrap .hit { fill: transparent; cursor: default; }
  .tip { position: absolute; top: 0; pointer-events: none; transform: translate(-50%, calc(-100% - 8px)); background: var(--ink); color: var(--background); border-radius: 8px; padding: 7px 10px; font-size: 0.78rem; line-height: 1.45; white-space: nowrap; box-shadow: 0 8px 24px -6px var(--shadow-strong); opacity: 0; transition: opacity 100ms ease; }
  .tip.show { opacity: 1; }
  .tip strong { display: block; font-weight: 700; }
  details.table-view { margin-top: 12px; }
  details.table-view summary { cursor: pointer; font-size: 0.82rem; font-weight: 600; color: var(--text-light); }
  details.table-view summary:hover { color: var(--ink); }
  details.table-view .table-wrap { max-height: 260px; overflow: auto; margin-top: 8px; }

  /* Horizontal bar rows (HTML so labels stay real text) */
  .bars { display: grid; grid-template-columns: minmax(90px, 38%) 1fr auto; align-items: center; gap: 10px; margin: 0; padding: 0; list-style: none; font-size: 0.875rem; }
  .bar-row { display: contents; }
  .bar-label { color: var(--text-dark); min-width: 0; }
  .bar-label .name { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .bar-label .note { display: block; font-size: 0.75rem; color: var(--text-light); }
  .bar-track { height: 14px; border-radius: 0 4px 4px 0; background: transparent; position: relative; }
  .bar-fill { position: absolute; left: 0; top: 0; bottom: 0; max-width: 100%; min-width: 2px; background: var(--primary); border-radius: 0 4px 4px 0; }
  .bar-fill.zero { background: var(--border); }
  .bar-value { font-weight: 700; color: var(--ink); font-variant-numeric: tabular-nums; min-width: 3ch; text-align: right; }
  .bar-sub { display: inline-block; min-width: 3.2ch; font-size: 0.75rem; color: var(--text-light); font-weight: 500; margin-left: 6px; text-align: right; }
  .sub-list { margin: 16px 0 0; padding-top: 14px; border-top: 1px solid var(--border); }
  .sub-list h3 { font-size: 0.8rem; font-weight: 700; color: var(--text-light); margin: 0 0 10px; }

  strong.ink { color: var(--ink); }
  .empty-state { text-align: center; padding: 48px 20px; }
  .empty-state h2 { font-size: 1.1rem; margin: 0 0 6px; color: var(--ink); }
  .privacy-note { margin-top: 20px; font-size: 0.8rem; color: var(--text-light); }
  /* Website switcher */
  .site-tabs { max-width: 100%; display: flex; gap: 6px; overflow-x: auto; margin: 0 0 20px; padding: 2px 2px 6px; scrollbar-width: thin; }
  .site-tabs a { flex: none; display: inline-flex; align-items: center; min-height: 34px; padding: 0 14px; border: 1px solid var(--border); border-radius: 999px; background: var(--surface); color: var(--text-2); font-size: 0.85rem; font-weight: 600; text-decoration: none; white-space: nowrap; }
  .site-tabs a:hover { color: var(--ink); border-color: var(--text-light); }
  .site-tabs a[aria-current="page"] { background: var(--ink); border-color: var(--ink); color: var(--background); }
  .site-head { display: flex; align-items: baseline; gap: 10px; flex-wrap: wrap; margin: -6px 0 16px; }
  .site-head h2 { margin: 0; font-size: 1.2rem; font-weight: 800; color: var(--ink); }
  .site-head a { font-size: 0.85rem; color: var(--text-light); }

  /* Overview cards */
  .site-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(260px, 100%), 1fr)); gap: 16px; }
  .site-card { min-width: 0; display: flex; flex-direction: column; gap: 4px; padding: 16px 18px 14px; background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius); color: inherit; text-decoration: none; transition: border-color 120ms ease, transform 120ms ease, box-shadow 120ms ease; }
  .site-card:hover { border-color: var(--primary); box-shadow: 0 6px 18px -10px var(--shadow-strong); }
  .site-card:active { transform: scale(0.99); }
  .site-card:focus-visible { outline: 2px solid var(--primary); outline-offset: 2px; }
  .site-card-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
  .site-card h3 { min-width: 0; margin: 0; font-size: 1rem; font-weight: 700; color: var(--ink); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .site-card .host { font-size: 0.78rem; color: var(--text-light); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; min-height: 1.2em; }
  .site-card .live-mini { flex: none; display: inline-flex; align-items: center; gap: 6px; font-size: 0.75rem; font-weight: 600; color: var(--text-light); }
  .site-card .live-mini .live-dot { width: 7px; height: 7px; }
  .site-card .live-mini.idle .live-dot { background: var(--border); animation: none; }
  .site-card .nums { display: flex; align-items: baseline; gap: 14px; margin-top: 8px; }
  .site-card .big { font-size: 1.9rem; font-weight: 800; letter-spacing: -0.02em; color: var(--ink); line-height: 1; font-variant-numeric: tabular-nums; }
  .site-card .small { font-size: 0.8rem; color: var(--text-light); }
  .site-card .delta { margin-top: 2px; }
  .spark { display: block; width: 100%; height: 44px; margin-top: 10px; }
  .spark path.area { fill: color-mix(in srgb, var(--primary) 14%, transparent); }
  .spark path.line { fill: none; stroke: var(--primary); stroke-width: 1.75; vector-effect: non-scaling-stroke; stroke-linejoin: round; }
  .site-card.no-data .spark path.line { stroke: var(--border); }
  .overview-total { margin: 0 0 16px; color: var(--text-light); font-size: 0.9rem; }
  .overview-total strong { color: var(--ink); }
  .overview-total .delta { margin: 0; }
  /* Google Analytics-style layout */
  .an-range { font-size: 0.82rem; color: var(--text-light); }
  .site-head .an-range { margin-left: auto; }
  p.an-range { margin: 0 0 12px; }
  .overview-card { padding: 0; overflow: hidden; }
  .kpis { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); border-bottom: 1px solid var(--border); }
  .kpis.kpis-3 { grid-template-columns: repeat(3, minmax(0, 1fr)); border: 1px solid var(--border); border-radius: var(--radius); background: var(--surface); margin-bottom: 20px; overflow: hidden; }
  @media (max-width: 1000px) { .kpis { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
  @media (max-width: 640px) { .kpis, .kpis.kpis-3 { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
  .kpi { display: flex; flex-direction: column; align-items: flex-start; gap: 2px; min-width: 0; padding: 16px 18px 14px; text-align: left; background: transparent; border: 0; border-right: 1px solid var(--border); border-top: 3px solid transparent; font: inherit; color: inherit; }
  .kpi:last-child { border-right: 0; }
  .kpi.pickable { cursor: pointer; }
  .kpi.pickable:hover { background: var(--surface-sunken); }
  .kpi.pickable[aria-pressed="true"] { border-top-color: var(--primary); background: color-mix(in srgb, var(--primary) 5%, transparent); }
  .kpi.pickable:focus-visible { outline: 2px solid var(--primary); outline-offset: -2px; }
  .kpi-label { font-size: 0.8rem; font-weight: 700; color: var(--text-2); }
  .kpi-value { font-size: 1.9rem; font-weight: 800; letter-spacing: -0.02em; color: var(--ink); line-height: 1.15; font-variant-numeric: tabular-nums; }
  .kpi .delta { margin-top: 0; }
  .kpi-def { margin-top: 6px; font-size: 0.75rem; line-height: 1.4; color: var(--text-light); }
  .chart-head { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; flex-wrap: wrap; padding: 18px 20px 6px; }
  .overview-card .chart-wrap { padding: 0 20px; }
  .overview-card details.table-view { margin: 4px 20px 18px; }
  .card-title { margin: 0; font-size: 0.98rem; font-weight: 700; color: var(--ink); }
  .chart-wrap .col.lead { fill: var(--success); }

  .an-section { margin-top: 28px; }
  .an-section-head { margin: 0 0 12px; }
  .an-section-head h2 { margin: 0; font-size: 1.2rem; font-weight: 800; letter-spacing: -0.01em; color: var(--ink); }
  .an-section-head p { margin: 4px 0 0; max-width: 70ch; font-size: 0.875rem; color: var(--text-light); }
  .an-section .an-grid { margin-top: 0; }
  .an-grid .span-2 { grid-column: 1 / -1; }
  table.data.compact th, table.data.compact td { padding: 9px 10px; }
  table.data td.num, table.data th.right { white-space: nowrap; }
  @media (max-width: 640px) { table.data.compact th, table.data.compact td { padding: 8px 6px; } .card-head { flex-wrap: wrap; } }
  table.data.compact th[title] { cursor: help; text-decoration: underline dotted; text-underline-offset: 3px; }
  table.data .path { color: var(--text-light); font-size: 0.78rem; margin-left: 4px; }
  table.data code { font-size: 0.78rem; color: var(--text-light); }
  .legend { display: flex; flex-wrap: wrap; gap: 6px 20px; margin: 14px 0 0; font-size: 0.78rem; color: var(--text-light); }
  .legend div { display: flex; gap: 6px; }
  .legend dt { font-weight: 700; color: var(--text-2); }
  .legend dd { margin: 0; }
  .note-line { margin: 12px 0 0; font-size: 0.8rem; line-height: 1.5; }
  .note-line.warn { color: var(--danger); }
  .sub-list h4 { font-size: 0.8rem; font-weight: 700; color: var(--text-light); margin: 0 0 10px; }
  details.more { margin-top: 16px; padding: 0; }
  details.more > summary { cursor: pointer; padding: 16px 20px; font-weight: 700; color: var(--ink); font-size: 0.95rem; list-style-position: inside; }
  details.more > summary .card-sub { font-weight: 500; margin-left: 8px; }
  details.more[open] > summary { border-bottom: 1px solid var(--border); }
  details.more > .table-wrap, details.more > .glossary, details.more > p { margin: 0; padding: 8px 20px 18px; }
  .glossary { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px 28px; }
  @media (max-width: 760px) { .glossary { grid-template-columns: 1fr; } }
  .glossary dt { font-weight: 700; color: var(--ink); font-size: 0.875rem; }
  .glossary dd { margin: 2px 0 0; font-size: 0.85rem; line-height: 1.5; color: var(--text-2); }
  .site-card .nums { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
  .site-card .nums > div { display: flex; flex-direction: column; gap: 2px; }

  pre.snippet { margin: 14px auto 0; max-width: 640px; text-align: left; white-space: pre-wrap; word-break: break-all; font-size: 0.8rem; background: var(--surface-sunken); border-radius: 8px; padding: 12px 14px; color: var(--text-dark); }
  @media (prefers-reduced-motion: reduce) { .live-dot { animation: none; } .site-card { transition: none; } }
</style>
</head>
<body>
${portalNav({ active: "analytics", role, name })}
<main class="portal-main">
  <div class="an-head">
    <div class="an-head-left">
      <h1>Analytics</h1>
      <span class="live" id="live" title="Unieke bezoekers in de afgelopen 30 minuten"><span class="live-dot" aria-hidden="true"></span><span><span id="live-count">–</span> <span id="live-where">nu online</span></span></span>
    </div>
    <div class="seg" role="group" aria-label="Periode">
      <button type="button" data-days="7" aria-pressed="false">7 dagen</button>
      <button type="button" data-days="30" aria-pressed="true">30 dagen</button>
      <button type="button" data-days="90" aria-pressed="false">90 dagen</button>
    </div>
  </div>

  <nav class="site-tabs" id="site-tabs" aria-label="Websites"></nav>

  <div id="content" aria-busy="true">
    <p class="muted">Laden…</p>
  </div>

  <p class="privacy-note">Anoniem gemeten op onze eigen server: geen cookies, geen IP-adressen opgeslagen, bezoekers die “niet volgen” instellen worden overgeslagen. Een bezoek = één bezoeker op één dag. Een lead = een bezoek met een klik op bellen, WhatsApp of e-mail, of een verstuurd formulier.</p>
</main>

${PORTAL_SCRIPT}
<script>
  const SITES = ${sitesJson};
  const EVENT_LABELS = {
    contact_link: "Contact-links", start_project: "Knop “Start een project”", package_cta: "Pakket-knoppen", view_packages: "Knop “Bekijk pakketten”",
    whatsapp: "WhatsApp", phone: "Telefoonnummer", email: "E-mailadres", package_details: "“Alle features” geopend",
    form_submit: "Formulier: op verzenden gedrukt", form_sent: "Formulier aangekomen", language: "Taal gewisseld", legal_link: "Juridische pagina's", portal_link: "Portal-login",
    booking: "Afspraak / boeken", social: "Social media", outbound: "Externe links", download: "Downloads",
  };
  const BRANCH_PAGE_NAMES = { "/website-laten-maken.html": "Website laten maken", "/google-ads-uitbesteden.html": "Google Ads uitbesteden", "/website-laten-maken-lelystad-almere.html": "Website Lelystad en Almere", "/en/website-design.html": "EN Website design", "/en/google-ads-management.html": "EN Google Ads management", "/en/website-design-lelystad-almere.html": "EN Website Lelystad and Almere", "/index.html": "Home", "/werk.html": "Werk", "/diensten.html": "Diensten", "/prijzen.html": "Prijzen", "/gratis-website.html": "Gratis website", "/over-ons.html": "Over ons", "/vragen.html": "Vragen", "/afspraak.html": "Afspraak", "/en/index.html": "Home (EN)", "/en/work.html": "Work (EN)", "/en/services.html": "Services (EN)", "/en/pricing.html": "Pricing (EN)", "/en/free-website.html": "Free website (EN)", "/en/about.html": "About (EN)", "/en/faq.html": "FAQ (EN)", "/en/appointment.html": "Appointment (EN)", "/about.html": "Over ons (oud)", "/contact.html": "Contact (oud)", "/projects.html": "Projecten (oud)", "/privacy.html": "Privacybeleid", "/terms.html": "Algemene voorwaarden", "/refund.html": "Restitutiebeleid", "/cookies.html": "Cookiebeleid" };
  const LANG_NAMES = { nl: "Nederlands", en: "Engels", de: "Duits", fr: "Frans", es: "Spaans", pt: "Portugees", tr: "Turks", ar: "Arabisch", pl: "Pools" };
  const nf = new Intl.NumberFormat("nl-NL");
  const fmtDay = new Intl.DateTimeFormat("nl-NL", { weekday: "short", day: "numeric", month: "short" });
  const fmtShort = new Intl.DateTimeFormat("nl-NL", { day: "numeric", month: "short" });
  let days = 30;
  try { days = Number(localStorage.getItem("portal-analytics-days")) || 30; } catch (e) {}
  if ([7, 30, 90].indexOf(days) === -1) days = 30;
  // "" = overview of all websites, otherwise a site id
  let site = siteFromUrl();
  let data = null;

  function siteFromUrl() {
    const id = new URLSearchParams(location.search).get("site") || "";
    return SITES.some((s) => s.id === id) ? id : "";
  }
  function siteById(id) { return SITES.find((s) => s.id === id); }
  function hostOf(url) { try { const u = new URL(url); return (u.hostname + u.pathname).replace(/^www\\./, "").replace(/\\/$/, ""); } catch (e) { return ""; } }

  function parseDay(s) { const p = s.split("-").map(Number); return new Date(p[0], p[1] - 1, p[2]); }

  function sumEvents(name, current, label) {
    return data.events.filter((e) => e.name === name && e.current === current && (label === undefined || e.label === label)).reduce((a, e) => a + e.count, 0);
  }

  function delta(now, before) {
    if (!before) return now ? '<span class="delta">nieuw t.o.v. vorige periode</span>' : '<span class="delta">geen data vorige periode</span>';
    const pct = Math.round((now - before) / before * 100);
    const cls = pct > 0 ? "up" : pct < 0 ? "down" : "";
    const sign = pct > 0 ? "+" : "";
    return '<span class="delta ' + cls + '">' + sign + pct + "% vs vorige periode</span>";
  }

  // Share of visits with a lead, one decimal under 10%
  function rate(leads, visits) {
    if (!visits) return "0%";
    const p = leads / visits * 100;
    return (p < 10 ? p.toFixed(1).replace(".", ",") : String(Math.round(p))) + "%";
  }

  // 38 s · 1 min 24 s · 12 min
  function formatDuration(total) {
    const secs = Math.round(total || 0);
    if (secs < 60) return secs + " s";
    const m = Math.floor(secs / 60), r = secs % 60;
    return m >= 10 || !r ? m + " min" : m + " min " + r + " s";
  }

  function barRows(rows, opts) {
    const max = Math.max.apply(null, rows.map((r) => r.value).concat([1]));
    return '<ul class="bars">' + rows.map((r) =>
      '<li class="bar-row">' +
      '<span class="bar-label"><span class="name">' + escapeHtmlClient(r.label) + "</span>" + (r.note ? '<span class="note">' + escapeHtmlClient(r.note) + "</span>" : "") + "</span>" +
      '<span class="bar-track" aria-hidden="true" title="' + escapeHtmlClient(r.label + ": " + nf.format(r.value)) + '"><span class="bar-fill' + (r.value ? "" : " zero") + '" style="width:' + (r.value / max * 100) + '%"></span></span>' +
      '<span class="bar-value">' + nf.format(r.value) + (r.sub ? '<span class="bar-sub">' + r.sub + "</span>" : "") + "</span></li>"
    ).join("") + "</ul>" + (opts && opts.emptyNote && !rows.some((r) => r.value) ? '<p class="muted" style="margin:10px 0 0;">' + opts.emptyNote + "</p>" : "");
  }

  // Axis top = 4 equal whole-number steps (1, 2, 5, 10, 20, 50 …)
  function niceMax(v) {
    const raw = Math.max(1, v) / 4;
    const pow = Math.pow(10, Math.floor(Math.log10(raw)));
    const n = raw / pow;
    const step = Math.max(1, (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * pow);
    return step * 4;
  }

  // --- chart: one series per day, metric picked with the scorecards
  const METRICS = {
    visits: { label: "Bezoeken", unit: "bezoeken" },
    leads: { label: "Leads", unit: "leads" },
    pageviews: { label: "Paginaweergaven", unit: "paginaweergaven" },
  };
  let metric = "visits";

  function renderColumns() {
    const wrap = document.getElementById("visits-chart");
    if (!wrap) return;
    const W = Math.max(wrap.clientWidth, 280), H = 220, padL = 34, padB = 26, padT = 8;
    const series = data.daily;
    const val = (d) => d[metric] || 0;
    const max = niceMax(Math.max.apply(null, series.map(val).concat([0])));
    const plotW = W - padL, plotH = H - padB - padT;
    const slot = plotW / series.length;
    const barW = Math.max(2, Math.min(24, slot - 2));
    const y = (v) => padT + plotH - v / max * plotH;
    let svg = '<svg viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="' + METRICS[metric].label + " per dag, " + days + ' dagen"><g class="grid">';
    for (let i = 0; i <= 4; i++) {
      const v = max / 4 * i, yy = Math.round(y(v)) + 0.5;
      svg += '<line x1="' + padL + '" x2="' + W + '" y1="' + yy + '" y2="' + yy + '"></line><text class="tick" x="' + (padL - 8) + '" y="' + (yy + 4) + '" text-anchor="end">' + nf.format(v) + "</text>";
    }
    svg += "</g>";
    const labelEvery = series.length <= 7 ? 1 : series.length <= 30 ? 5 : 15;
    series.forEach((d, i) => {
      const x = padL + i * slot + (slot - barW) / 2;
      const top = y(val(d)), h = padT + plotH - top;
      if (h > 0) {
        const r = Math.min(4, h, barW / 2);
        svg += '<path class="col' + (metric === "leads" ? " lead" : "") + '" data-i="' + i + '" d="M' + x + " " + (top + h) + "V" + (top + r) + "Q" + x + " " + top + " " + (x + r) + " " + top + "H" + (x + barW - r) + "Q" + (x + barW) + " " + top + " " + (x + barW) + " " + (top + r) + "V" + (top + h) + 'Z"></path>';
      }
      if (i % labelEvery === 0 || i === series.length - 1 && series.length <= 7) {
        svg += '<text class="tick" x="' + (x + barW / 2) + '" y="' + (H - 6) + '" text-anchor="middle">' + fmtShort.format(parseDay(d.day)) + "</text>";
      }
      svg += '<rect class="hit" data-i="' + i + '" x="' + (padL + i * slot) + '" y="' + padT + '" width="' + slot + '" height="' + plotH + '"></rect>';
    });
    svg += "</svg>";
    wrap.innerHTML = svg + '<div class="tip" id="tip" role="presentation"></div>';

    const tip = document.getElementById("tip");
    wrap.querySelectorAll(".hit").forEach((hit) => {
      hit.addEventListener("mouseenter", () => {
        const i = Number(hit.dataset.i), d = series[i];
        wrap.classList.add("hovering");
        wrap.querySelectorAll(".col").forEach((c) => c.classList.toggle("active", Number(c.dataset.i) === i));
        tip.innerHTML = "<strong>" + fmtDay.format(parseDay(d.day)) + "</strong>" + nf.format(d.visits) + " bezoeken · " + nf.format(d.leads || 0) + " leads · " + nf.format(d.pageviews) + " paginaweergaven";
        const scale = wrap.clientWidth / W;
        tip.style.left = ((padL + i * slot + slot / 2) * scale) + "px";
        tip.style.top = (y(val(d)) * (wrap.querySelector("svg").clientHeight / H)) + "px";
        tip.classList.add("show");
      });
    });
    wrap.addEventListener("mouseleave", () => { wrap.classList.remove("hovering"); tip.classList.remove("show"); });
    const title = document.getElementById("chart-title");
    if (title) title.textContent = METRICS[metric].label + " per dag";
  }

  // --- website switcher

  function renderTabs() {
    const link = (id, label) => '<a href="' + (id ? "?site=" + encodeURIComponent(id) : "?") + '" data-site="' + escapeHtmlClient(id) + '"' + (id === site ? ' aria-current="page"' : "") + ">" + escapeHtmlClient(label) + "</a>";
    document.getElementById("site-tabs").innerHTML = link("", "Alle websites") + SITES.map((s) => link(s.id, s.name)).join("");
    const current = document.querySelector('.site-tabs [aria-current="page"]');
    if (current) current.scrollIntoView({ block: "nearest", inline: "nearest" });
  }

  function goTo(id, push) {
    site = id;
    if (push) history.pushState(null, "", id ? "?site=" + encodeURIComponent(id) : location.pathname);
    document.title = (id ? siteById(id).name + " · " : "") + "Analytics — Branch Team Tool";
    data = null;
    renderTabs();
    document.getElementById("content").innerHTML = '<p class="muted">Laden…</p>';
    load();
  }

  // Plain left-clicks on a site link switch in place; others (new tab) behave as links
  document.addEventListener("click", (e) => {
    const a = e.target.closest && e.target.closest("a[data-site]");
    if (a && !(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0)) {
      e.preventDefault();
      goTo(a.dataset.site, true);
      return;
    }
    const m = e.target.closest && e.target.closest("[data-metric]");
    if (m && data && site) {
      metric = m.dataset.metric;
      document.querySelectorAll("[data-metric]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.metric === metric)));
      renderColumns();
    }
  });
  window.addEventListener("popstate", () => goTo(siteFromUrl(), false));

  // --- small building blocks

  function groupByLabel(names) {
    const out = {};
    data.events.filter((e) => e.current && names.indexOf(e.name) !== -1).forEach((e) => { out[e.label || "Onbekend"] = (out[e.label || "Onbekend"] || 0) + e.count; });
    return out;
  }
  function sortedRows(obj, labels) {
    return Object.keys(obj).sort((a, b) => obj[b] - obj[a]).map((k) => ({ label: (labels && labels[k]) || k, value: obj[k] }));
  }

  function rangeText() {
    return fmtShort.format(parseDay(data.range.from)) + " – " + fmtShort.format(parseDay(data.range.to));
  }

  // A table with numeric columns right-aligned. cols: [{ label, right, help }]
  function table(cols, rows, foot, empty) {
    if (!rows.length) return '<p class="muted" style="margin:0;">' + (empty || "Nog geen data in deze periode.") + "</p>";
    const th = cols.map((c) => '<th scope="col"' + (c.right ? ' class="right"' : "") + (c.help ? ' title="' + escapeHtmlClient(c.help) + '"' : "") + ">" + c.label + "</th>").join("");
    const td = (cells) => cells.map((v, i) => "<td" + (cols[i].right ? ' class="right num"' : "") + ">" + v + "</td>").join("");
    return '<div class="table-wrap"><table class="data compact"><thead><tr>' + th + "</tr></thead><tbody>" +
      rows.map((r) => "<tr>" + td(r) + "</tr>").join("") + "</tbody>" + (foot ? "<tfoot><tr>" + td(foot) + "</tr></tfoot>" : "") + "</table></div>";
  }

  function card(id, title, sub, body, cls) {
    return '<section class="portal-card' + (cls ? " " + cls : "") + '" aria-labelledby="' + id + '"><div class="card-head"><h3 class="card-title" id="' + id + '">' + title + "</h3>" + (sub ? '<span class="card-sub">' + sub + "</span>" : "") + "</div>" + body + "</section>";
  }

  function section(id, title, explain, cards, cls) {
    return '<section class="an-section" aria-labelledby="' + id + '"><div class="an-section-head"><h2 id="' + id + '">' + title + "</h2><p>" + explain + '</p></div><div class="an-grid' + (cls ? " " + cls : "") + '">' + cards + "</div></section>";
  }

  // Scorecard: value, comparison and a one-line definition
  function kpi(opts) {
    const tag = opts.metric ? "button" : "div";
    return "<" + tag + ' class="kpi' + (opts.metric ? " pickable" : "") + '"' + (opts.metric ? ' type="button" data-metric="' + opts.metric + '" aria-pressed="' + (opts.metric === metric) + '"' : "") + ">" +
      '<span class="kpi-label">' + opts.label + "</span>" +
      '<span class="kpi-value">' + opts.shown + "</span>" +
      (opts.delta || "") +
      '<span class="kpi-def">' + opts.def + "</span></" + tag + ">";
  }

  function rateDelta(nowL, nowV, beforeL, beforeV) {
    if (!beforeV) return '<span class="delta">geen data vorige periode</span>';
    const now = nowV ? nowL / nowV * 100 : 0, before = beforeL / beforeV * 100;
    const diff = Math.round((now - before) * 10) / 10;
    const cls = diff > 0 ? "up" : diff < 0 ? "down" : "";
    return '<span class="delta ' + cls + '">' + (diff > 0 ? "+" : "") + String(diff).replace(".", ",") + " procentpunt</span>";
  }

  function pageName(path, names) {
    if (names[path]) return escapeHtmlClient(names[path]) + ' <span class="path">' + escapeHtmlClient(path) + "</span>";
    return path === "/" ? 'Home <span class="path">/</span>' : escapeHtmlClient(path);
  }

  // --- overview of all websites

  function sparkline(values) {
    const W = 100, H = 40, max = Math.max.apply(null, values.concat([1]));
    const step = values.length > 1 ? W / (values.length - 1) : W;
    const pts = values.map((v, i) => (i * step).toFixed(2) + " " + (H - 2 - v / max * (H - 4)).toFixed(2));
    const line = "M" + pts.join(" L");
    return '<svg class="spark" viewBox="0 0 ' + W + " " + H + '" preserveAspectRatio="none" aria-hidden="true"><path class="area" d="' + line + " L" + W + " " + H + " L0 " + H + ' Z"></path><path class="line" d="' + line + '"></path></svg>';
  }

  function renderOverview() {
    const content = document.getElementById("content");
    const totalLive = data.sites.reduce((a, s) => a + s.liveVisitors, 0);
    document.getElementById("live-count").textContent = nf.format(totalLive);
    document.getElementById("live-where").textContent = "nu op alle websites";
    const sum = (f) => data.sites.reduce((a, s) => a + f(s), 0);
    const visitsNow = sum((s) => s.totals.current.visits), visitsBefore = sum((s) => s.totals.previous.visits);
    const leadsNow = sum((s) => s.leads.current), leadsBefore = sum((s) => s.leads.previous);
    const sorted = data.sites.slice().sort((a, b) => b.leads.current - a.leads.current || b.totals.current.visits - a.totals.current.visits);

    content.innerHTML =
      '<p class="an-range">' + rangeText() + " · vergeleken met de " + days + " dagen ervoor</p>" +
      '<div class="kpis kpis-3">' +
        kpi({ label: "Bezoeken", shown: nf.format(visitsNow), delta: delta(visitsNow, visitsBefore), def: "Op alle " + data.sites.length + " websites samen." }) +
        kpi({ label: "Leads", shown: nf.format(leadsNow), delta: delta(leadsNow, leadsBefore), def: "Bezoeken waarin iemand belde, WhatsAppte, mailde of een formulier stuurde." }) +
        kpi({ label: "Conversieratio", shown: rate(leadsNow, visitsNow), delta: rateDelta(leadsNow, visitsNow, leadsBefore, visitsBefore), def: "Leads gedeeld door bezoeken." }) +
      "</div>" +
      '<div class="site-grid">' + sorted.map((s) => {
        const t = s.totals;
        const hasData = t.current.visits || t.previous.visits;
        return '<a class="site-card' + (hasData ? "" : " no-data") + '" href="?site=' + encodeURIComponent(s.id) + '" data-site="' + escapeHtmlClient(s.id) + '">' +
          '<div class="site-card-top"><h3>' + escapeHtmlClient(s.name) + '</h3><span class="live-mini' + (s.liveVisitors ? "" : " idle") + '" title="Unieke bezoekers in de afgelopen 30 minuten"><span class="live-dot" aria-hidden="true"></span>' + nf.format(s.liveVisitors) + " nu</span></div>" +
          '<span class="host">' + escapeHtmlClient(hostOf(s.url)) + "</span>" +
          (hasData
            ? '<div class="nums"><div><span class="big">' + nf.format(t.current.visits) + '</span><span class="small">bezoeken</span>' + delta(t.current.visits, t.previous.visits) + "</div>" +
              '<div><span class="big">' + nf.format(s.leads.current) + '</span><span class="small">leads · ' + rate(s.leads.current, t.current.visits) + "</span></div></div>"
            : '<div class="nums"><span class="small">Nog geen bezoekersdata</span></div>') +
          sparkline(s.daily) + "</a>";
      }).join("") + "</div>";
  }

  // --- one website

  function snippetFor(id) {
    return '&lt;script src="https://branch.nu/site-analytics.js" data-site="' + escapeHtmlClient(id) + '" defer&gt;&lt;/script&gt;';
  }

  function siteHead() {
    const s = data.site;
    return '<div class="site-head"><h2>' + escapeHtmlClient(s.name) + "</h2>" + (s.url ? '<a href="' + escapeHtmlClient(s.url) + '" target="_blank" rel="noopener">' + escapeHtmlClient(hostOf(s.url)) + " ↗</a>" : "") +
      '<span class="an-range">' + rangeText() + " · vergeleken met de " + days + " dagen ervoor</span></div>";
  }

  function render() {
    const content = document.getElementById("content");
    document.getElementById("live-count").textContent = nf.format(data.liveVisitors);
    document.getElementById("live-where").textContent = "nu op de site";
    const t = data.totals;
    const hasAny = t.current.visits || t.previous.visits || data.events.length;
    if (!hasAny) {
      content.innerHTML = siteHead() + '<div class="portal-card empty-state"><h2>Nog geen bezoekersdata</h2><p class="muted" style="margin:0;">' +
        (data.site.id === "branch"
          ? "Zodra de website met de nieuwe meetcode live staat, verschijnen hier bezoeken en klikken — meestal binnen een paar minuten na het eerste bezoek."
          : "Zodra deze meetcode op elke pagina van de live site staat (vlak voor &lt;/body&gt;), verschijnen hier bezoeken en klikken:") +
        "</p>" + (data.site.id === "branch" ? "" : '<pre class="snippet">' + snippetFor(data.site.id) + "</pre>") + "</div>";
      return;
    }
    renderSite();
    renderColumns();
  }

  function renderSite() {
    const isBranch = data.site.id === "branch";
    const serverForms = !!(siteById(data.site.id) || {}).serverForms;
    const t = data.totals, L = data.leads, D = data.duration;
    const names = isBranch ? BRANCH_PAGE_NAMES : {};

    // 1. Scorecards + chart
    let html = siteHead() +
      '<div class="portal-card overview-card"><div class="kpis">' +
        kpi({ metric: "visits", label: "Bezoeken", shown: nf.format(t.current.visits), delta: delta(t.current.visits, t.previous.visits), def: "Eén bezoeker op één dag telt als één bezoek." }) +
        kpi({ metric: "leads", label: "Leads", shown: nf.format(L.current), delta: delta(L.current, L.previous), def: "Bezoeken waarin iemand belde, WhatsAppte, mailde of een formulier stuurde. Max. één per bezoek." }) +
        kpi({ label: "Conversieratio", shown: rate(L.current, t.current.visits), delta: rateDelta(L.current, t.current.visits, L.previous, t.previous.visits), def: "Hoeveel procent van de bezoeken een lead werd." }) +
        kpi({ metric: "pageviews", label: "Paginaweergaven", shown: nf.format(t.current.pageviews), delta: delta(t.current.pageviews, t.previous.pageviews), def: "Elke geopende pagina, ook als iemand er twee keer komt." }) +
        kpi({ label: "Gem. actieve tijd", shown: D.current.visits ? formatDuration(D.current.avgSeconds) : "–", delta: D.current.visits ? delta(D.current.avgSeconds, D.previous.avgSeconds) : "", def: "Tijd per bezoek dat de pagina open stond én er iets gebeurde." }) +
      "</div>" +
      '<div class="chart-head"><h3 class="card-title" id="chart-title">Bezoeken per dag</h3><span class="card-sub">klik op een cijfer hierboven om de grafiek te wisselen</span></div>' +
      '<div class="chart-wrap" id="visits-chart"></div>' +
      '<details class="table-view"><summary>Toon als tabel</summary>' +
        table([{ label: "Dag" }, { label: "Bezoeken", right: true }, { label: "Leads", right: true }, { label: "Paginaweergaven", right: true }],
          data.daily.slice().reverse().map((d) => [fmtDay.format(parseDay(d.day)), nf.format(d.visits), nf.format(d.leads || 0), nf.format(d.pageviews)])) +
      "</details></div>";

    // 2. Acquisition
    const srcTotal = data.sources.reduce((a, r) => a + r.visits, 0) || 1;
    const sourceRows = data.sources.map((r) => [escapeHtmlClient(r.source), nf.format(r.visits), Math.round(r.visits / srcTotal * 100) + "%", nf.format(r.leads), r.leads ? rate(r.leads, r.visits) : "–"]);
    const campaigns = Object.keys(L.byCampaign);
    html += section("s-acq", "Acquisitie", "Waar bezoekers vandaan komen. Telt per bezoek, op basis van de eerste pagina die ze openden.",
      card("h-src", "Bezoeken per bron", "", table(
        [{ label: "Bron" }, { label: "Bezoeken", right: true }, { label: "Aandeel", right: true }, { label: "Leads", right: true }, { label: "Conversie", right: true, help: "Leads ÷ bezoeken van deze bron" }],
        sourceRows, ["Totaal", nf.format(t.current.visits), "100%", nf.format(L.current), rate(L.current, t.current.visits)], "Nog geen bezoeken in deze periode.") +
        '<dl class="legend"><div><dt>Direct</dt><dd>getypt, bladwijzer, of een link uit een app zonder afzender (zoals WhatsApp)</dd></div><div><dt>Google (zoeken)</dt><dd>gratis zoekresultaat in Google</dd></div><div><dt>Google Ads</dt><dd>klik op een advertentie (link met utm_medium=cpc of gclid)</dd></div></dl>', "span-2") +
      (campaigns.length ? card("h-camp", "Leads per campagne", "utm_campaign in de advertentielink", table([{ label: "Campagne" }, { label: "Leads", right: true }], sortedRows(L.byCampaign).map((r) => [escapeHtmlClient(r.label), nf.format(r.value)]))) : ""));

    // 3. Conversions
    const TYPE_LABELS = { form: serverForms ? "Formulier aangekomen" : isBranch ? "Contactformulier verstuurd" : "Formulier verstuurd", phone: "Klik op telefoonnummer", whatsapp: "Klik op WhatsApp", email: "Klik op e-mailadres" };
    const rawClicks = { form: serverForms ? sumEvents("form_sent", true) - sumEvents("form_sent", true, "sollicitatie") : isBranch ? sumEvents("form_submit", true, "verzonden") : sumEvents("form_submit", true), phone: sumEvents("phone", true), whatsapp: sumEvents("whatsapp", true), email: sumEvents("email", true) };
    const actionRows = ["form", "phone", "whatsapp", "email"].map((k) => [TYPE_LABELS[k], nf.format(L.byType[k] || 0), nf.format(rawClicks[k] || 0)]);
    const formRows = sortedRows(L.forms);
    const landingRows = data.landings.map((r) => [pageName(r.path, names), nf.format(r.visits), nf.format(r.leads), r.leads ? rate(r.leads, r.visits) : "–"]);
    let convNotes = '<p class="muted note-line">' + (serverForms ? "Een formulier telt pas als het echt bij de klant is aangekomen." : isBranch ? "Een formulier telt als het verzenden is gelukt." : "Een formulier telt zodra iemand op verzenden drukt.") +
      " Een klik op bellen of WhatsApp betekent dat iemand contact wilde opnemen, niet dat het gesprek zeker plaatsvond.</p>";
    if (L.applications.current) convNotes += '<p class="muted note-line">Daarnaast ' + nf.format(L.applications.current) + " sollicitatie" + (L.applications.current === 1 ? "" : "s") + " via de site. Die tellen niet als lead.</p>";
    if (isBranch && sumEvents("form_submit", true, "mislukt")) convNotes += '<p class="muted note-line warn">Let op: ' + nf.format(sumEvents("form_submit", true, "mislukt")) + "× mislukte verzending van het contactformulier.</p>";
    let convCards = card("h-act", "Leads per soort contact", "", table(
        [{ label: "Actie" }, { label: "Leads", right: true, help: "Bezoeken met deze actie (max. één per bezoek)" }, { label: "Totaal", right: true, help: "Elke keer dat het gebeurde" }],
        actionRows) + (formRows.length > 1 ? '<div class="sub-list"><h4>Welk formulier</h4>' + barRows(formRows) + "</div>" : "") + convNotes) +
      card("h-land", "Leads per landingspagina", "de eerste pagina van het bezoek", table(
        [{ label: "Landingspagina" }, { label: "Bezoeken", right: true }, { label: "Leads", right: true }, { label: "Conversie", right: true }],
        landingRows, null, "Nog geen bezoeken in deze periode."));
    if (isBranch) {
      const pkgRows = [1, 2, 3, 4, 5].map((n) => {
        const label = "Pakket " + n;
        return [label, nf.format(sumEvents("package_cta", true, label)), nf.format(sumEvents("package_details", true, label))];
      });
      convCards += card("h-pkg", "Interesse per pakket", "", table([{ label: "Pakket" }, { label: "Klik op “Neem contact op”", right: true }, { label: "“Alle features” geopend", right: true }], pkgRows));
    }
    html += section("s-conv", "Conversies", "Wat de website oplevert. Een lead is een bezoek waarin iemand contact zocht; belt iemand én stuurt hij een formulier, dan is dat één lead (zoals “één per klik” in Google Ads).", convCards);

    // 4. Engagement
    const pageRows = data.pages.map((p) => [pageName(p.path, names), nf.format(p.pageviews), nf.format(p.visits || 0), p.avgSeconds ? formatDuration(p.avgSeconds) : "–"]);
    const contactPlaces = groupByLabel(["whatsapp", "phone", "email", "contact_link", "booking", "start_project"]);
    const destinations = groupByLabel(["social", "outbound"]);
    html += section("s-eng", "Betrokkenheid", "Wat bezoekers op de site doen: welke pagina’s ze lezen, hoe lang, en waar ze klikken.",
      card("h-pages", "Pagina’s", "top " + data.pages.length, table(
        [{ label: "Pagina" }, { label: "Weergaven", right: true }, { label: "Bezoeken", right: true, help: "Hoeveel bezoeken deze pagina zagen" }, { label: "Gem. tijd", right: true, help: "Actieve tijd op deze pagina, per bezoek" }],
        pageRows, null, "Nog geen paginaweergaven."), "span-2") +
      card("h-dur", "Hoe lang blijven bezoekers", "actieve tijd per bezoek",
        D.current.visits
          ? '<p class="muted note-line" style="margin-top:0;">Gemiddeld <strong class="ink">' + formatDuration(D.current.avgSeconds) + '</strong>; de helft van de bezoeken duurt korter dan <strong class="ink">' + formatDuration(D.current.medianSeconds) + "</strong>.</p>" +
            barRows(D.buckets.map((b) => ({ label: b.label, value: b.visits, sub: Math.round(b.visits / D.current.visits * 100) + "%" })))
          : '<p class="muted" style="margin:0;">Nog geen bezoekduur gemeten in deze periode.</p>') +
      card("h-place", "Waar wordt op contact geklikt", "plek op de pagina",
        (Object.keys(contactPlaces).length ? barRows(sortedRows(contactPlaces)) : '<p class="muted" style="margin:0;">Nog geen klikken op contact in deze periode.</p>') +
        (Object.keys(destinations).length ? '<div class="sub-list"><h4>Doorgeklikt naar andere sites</h4>' + barRows(sortedRows(destinations)) + "</div>" : "")));

    // 5. Audience
    const tv = t.current.visits || 1;
    const pct = (n) => Math.round((n || 0) / tv * 100) + "%";
    const langs = Object.keys(data.languages).sort((a, b) => data.languages[b] - data.languages[a]);
    html += section("s-aud", "Doelgroep", "Op welk apparaat en in welke taal de site bekeken wordt.",
      card("h-dev", "Apparaat", "per bezoek", barRows([["mobile", "Mobiel"], ["tablet", "Tablet"], ["desktop", "Desktop"]].map((d) => ({ label: d[1], value: data.devices[d[0]] || 0, sub: pct(data.devices[d[0]]) })))) +
      card("h-lang", "Taal van de pagina", "per bezoek", langs.length ? barRows(langs.map((l) => ({ label: LANG_NAMES[l] || l.toUpperCase(), value: data.languages[l], sub: pct(data.languages[l]) }))) : '<p class="muted" style="margin:0;">Nog geen data.</p>'));

    // 6. All events + glossary
    const evTotals = {};
    data.events.filter((e) => e.current).forEach((e) => { evTotals[e.name] = (evTotals[e.name] || 0) + e.count; });
    const evRows = Object.keys(evTotals).sort((a, b) => evTotals[b] - evTotals[a]).map((k) => [escapeHtmlClient(EVENT_LABELS[k] || k), '<code>' + escapeHtmlClient(k) + "</code>", nf.format(evTotals[k])]);
    html += '<details class="portal-card more"><summary>Alle gebeurtenissen <span class="card-sub">elke gemeten klik en actie, ruw geteld</span></summary>' +
      table([{ label: "Gebeurtenis" }, { label: "Naam" }, { label: "Aantal", right: true }], evRows, null, "Nog geen gebeurtenissen in deze periode.") + "</details>";
    html += '<details class="portal-card more"><summary>Wat betekenen deze cijfers?</summary><dl class="glossary">' +
      "<div><dt>Bezoek</dt><dd>Eén bezoeker op één dag. Komt iemand morgen terug, dan is dat een nieuw bezoek. We gebruiken geen cookies, dus iemand op telefoon én laptop telt twee keer.</dd></div>" +
      "<div><dt>Lead</dt><dd>Een bezoek waarin iemand op het telefoonnummer, WhatsApp of e-mailadres klikte, of een formulier stuurde. Hoe vaak dat in één bezoek gebeurde maakt niet uit: het is één lead.</dd></div>" +
      "<div><dt>Conversieratio</dt><dd>Leads gedeeld door bezoeken, in procenten.</dd></div>" +
      "<div><dt>Bron</dt><dd>Waar het bezoek vandaan kwam, bepaald bij de eerste pagina. Advertenties herkennen we aan utm-tags of de Google-klik-ID in de link.</dd></div>" +
      "<div><dt>Landingspagina</dt><dd>De eerste pagina die iemand in een bezoek opende.</dd></div>" +
      "<div><dt>Actieve tijd</dt><dd>Telt alleen als het tabblad zichtbaar is en de bezoeker in de laatste minuut iets deed (scrollen, klikken, typen).</dd></div>" +
      "<div><dt>Verschil met Google Analytics</dt><dd>Wij tellen iedereen, zonder cookies. Google telt alleen wie in de cookiemelding akkoord geeft, dus Google laat meestal lagere aantallen zien.</dd></div>" +
      "</dl></details>";

    document.getElementById("content").innerHTML = html;
  }

  let requestId = 0;
  async function load() {
    document.querySelectorAll(".seg [data-days]").forEach((b) => b.setAttribute("aria-pressed", String(Number(b.dataset.days) === days)));
    const id = ++requestId;
    const content = document.getElementById("content");
    content.setAttribute("aria-busy", "true");
    try {
      const result = site
        ? await fetchJson("/api/portal/analytics?days=" + days + "&site=" + encodeURIComponent(site))
        : await fetchJson("/api/portal/analytics/sites?days=" + days);
      if (id !== requestId) return;
      data = result;
      if (site) render(); else renderOverview();
    } catch (err) {
      if (id !== requestId) return;
      if (!data) content.innerHTML = '<div class="portal-card empty-state"><h2>Kon analytics niet laden</h2><p class="muted" style="margin:0;">' + escapeHtmlClient(err.message) + "</p></div>";
    }
    content.setAttribute("aria-busy", "false");
  }

  document.querySelectorAll(".seg [data-days]").forEach((b) => b.addEventListener("click", () => {
    days = Number(b.dataset.days);
    try { localStorage.setItem("portal-analytics-days", String(days)); } catch (e) {}
    load();
  }));
  let resizeTimer;
  window.addEventListener("resize", () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(() => { if (data && site) renderColumns(); }, 120); });
  // Refresh the live counter and numbers every minute while the tab is open
  setInterval(() => { if (!document.hidden) load(); }, 60 * 1000);

  goTo(site, false);
</script>
</body>
</html>`;
}

module.exports = { analyticsPage };
