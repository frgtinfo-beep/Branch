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

  <p class="privacy-note">Anoniem gemeten op onze eigen server: geen cookies, geen IP-adressen opgeslagen, bezoekers die “niet volgen” instellen worden overgeslagen. Een bezoek = één bezoeker op één dag.</p>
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
  const BRANCH_PAGE_NAMES = { "/index.html": "Home", "/about.html": "Over ons", "/contact.html": "Contact", "/projects.html": "Projecten", "/privacy.html": "Privacybeleid", "/terms.html": "Algemene voorwaarden", "/refund.html": "Restitutiebeleid", "/cookies.html": "Cookiebeleid" };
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

  function tile(label, now, before, hero, shown) {
    return '<div class="tile' + (hero ? " hero" : "") + '"><p class="tile-label">' + label + '</p><p class="tile-value">' + (shown || nf.format(now)) + "</p>" + delta(now, before) + "</div>";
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

  // Single-series column chart: visits per day
  function renderColumns() {
    const wrap = document.getElementById("visits-chart");
    if (!wrap) return;
    const W = Math.max(wrap.clientWidth, 280), H = 240, padL = 34, padB = 26, padT = 8;
    const series = data.daily;
    const max = niceMax(Math.max.apply(null, series.map((d) => d.visits).concat([0])));
    const plotW = W - padL, plotH = H - padB - padT;
    const slot = plotW / series.length;
    const barW = Math.max(2, Math.min(24, slot - 2));
    const y = (v) => padT + plotH - v / max * plotH;
    let svg = '<svg viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="Bezoeken per dag, ' + days + ' dagen"><g class="grid">';
    for (let i = 0; i <= 4; i++) {
      const v = max / 4 * i, yy = Math.round(y(v)) + 0.5;
      svg += '<line x1="' + padL + '" x2="' + W + '" y1="' + yy + '" y2="' + yy + '"></line><text class="tick" x="' + (padL - 8) + '" y="' + (yy + 4) + '" text-anchor="end">' + nf.format(v) + "</text>";
    }
    svg += "</g>";
    const labelEvery = series.length <= 7 ? 1 : series.length <= 30 ? 5 : 15;
    series.forEach((d, i) => {
      const x = padL + i * slot + (slot - barW) / 2;
      const top = y(d.visits), h = padT + plotH - top;
      if (h > 0) {
        const r = Math.min(4, h, barW / 2);
        // rounded data-end, square at the baseline
        svg += '<path class="col" data-i="' + i + '" d="M' + x + " " + (top + h) + "V" + (top + r) + "Q" + x + " " + top + " " + (x + r) + " " + top + "H" + (x + barW - r) + "Q" + (x + barW) + " " + top + " " + (x + barW) + " " + (top + r) + "V" + (top + h) + 'Z"></path>';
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
        tip.innerHTML = "<strong>" + fmtDay.format(parseDay(d.day)) + "</strong>" + nf.format(d.visits) + " bezoeken · " + nf.format(d.pageviews) + " paginaweergaven";
        const scale = wrap.clientWidth / W;
        tip.style.left = ((padL + i * slot + slot / 2) * scale) + "px";
        tip.style.top = (y(d.visits) * (wrap.querySelector("svg").clientHeight / H)) + "px";
        tip.classList.add("show");
      });
    });
    wrap.addEventListener("mouseleave", () => { wrap.classList.remove("hovering"); tip.classList.remove("show"); });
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
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    goTo(a.dataset.site, true);
  });
  window.addEventListener("popstate", () => goTo(siteFromUrl(), false));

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
    const totalNow = data.sites.reduce((a, s) => a + s.totals.current.visits, 0);
    const totalBefore = data.sites.reduce((a, s) => a + s.totals.previous.visits, 0);
    // Busiest sites first; Branch stays first among equals
    const sorted = data.sites.slice().sort((a, b) => b.totals.current.visits - a.totals.current.visits);

    content.innerHTML =
      '<p class="overview-total"><strong>' + nf.format(totalNow) + "</strong> bezoeken op " + data.sites.length + " websites · " +
      fmtShort.format(parseDay(data.range.from)) + " – " + fmtShort.format(parseDay(data.range.to)) + " · " + delta(totalNow, totalBefore) + "</p>" +
      '<div class="site-grid">' + sorted.map((s) => {
        const t = s.totals;
        const hasData = t.current.visits || t.previous.visits;
        return '<a class="site-card' + (hasData ? "" : " no-data") + '" href="?site=' + encodeURIComponent(s.id) + '" data-site="' + escapeHtmlClient(s.id) + '">' +
          '<div class="site-card-top"><h3>' + escapeHtmlClient(s.name) + '</h3><span class="live-mini' + (s.liveVisitors ? "" : " idle") + '" title="Unieke bezoekers in de afgelopen 30 minuten"><span class="live-dot" aria-hidden="true"></span>' + nf.format(s.liveVisitors) + " nu</span></div>" +
          '<span class="host">' + escapeHtmlClient(hostOf(s.url)) + "</span>" +
          (hasData
            ? '<div class="nums"><span class="big">' + nf.format(t.current.visits) + '</span><span class="small">bezoeken · ' + nf.format(t.current.pageviews) + " paginaweergaven</span></div>" + delta(t.current.visits, t.previous.visits)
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
    return '<div class="site-head"><h2>' + escapeHtmlClient(s.name) + "</h2>" + (s.url ? '<a href="' + escapeHtmlClient(s.url) + '" target="_blank" rel="noopener">' + escapeHtmlClient(hostOf(s.url)) + " ↗</a>" : "") + "</div>";
  }

  function chartSection() {
    return '<section class="portal-card" aria-labelledby="h-visits"><div class="card-head"><h2 class="section-title" id="h-visits">Bezoeken per dag</h2><span class="card-sub">' + fmtShort.format(parseDay(data.range.from)) + " – " + fmtShort.format(parseDay(data.range.to)) + "</span></div>" +
      '<div class="chart-wrap" id="visits-chart"></div>' +
      '<details class="table-view"><summary>Toon als tabel</summary><div class="table-wrap"><table class="data"><thead><tr><th scope="col">Dag</th><th scope="col" class="right">Bezoeken</th><th scope="col" class="right">Paginaweergaven</th></tr></thead><tbody>' +
      data.daily.slice().reverse().map((d) => "<tr><td>" + fmtDay.format(parseDay(d.day)) + '</td><td class="right num">' + nf.format(d.visits) + '</td><td class="right num">' + nf.format(d.pageviews) + "</td></tr>").join("") +
      "</tbody></table></div></details></section>";
  }

  function pagesSection(names) {
    return '<section class="portal-card" aria-labelledby="h-pages"><div class="card-head"><h2 class="section-title" id="h-pages">Populaire pagina’s</h2><span class="card-sub">paginaweergaven</span></div>' +
      barRows(data.pages.map((p) => ({ label: names[p.path] || p.path, value: p.pageviews, note: p.avgSeconds ? "gem. " + formatDuration(p.avgSeconds) + " op de pagina" : "" })), { emptyNote: "Nog geen paginaweergaven." }) + "</section>";
  }

  function durationSection() {
    const dur = data.duration;
    return '<section class="portal-card" aria-labelledby="h-dur"><div class="card-head"><h2 class="section-title" id="h-dur">Hoe lang blijven bezoekers</h2><span class="card-sub">actieve tijd per bezoek</span></div>' +
      (dur.current.visits
        ? '<p class="muted" style="margin:-4px 0 14px;">Gemiddeld <strong class="ink">' + formatDuration(dur.current.avgSeconds) + '</strong> · de helft van de bezoeken duurt korter dan <strong class="ink">' + formatDuration(dur.current.medianSeconds) + "</strong></p>" +
          barRows(dur.buckets.map((b) => ({ label: b.label, value: b.visits, sub: Math.round(b.visits / dur.current.visits * 100) + "%" })))
        : '<p class="muted" style="margin:0;">Nog geen bezoekduur gemeten in deze periode.</p>') +
      "</section>";
  }

  function sourcesSection() {
    const totalVisits = data.totals.current.visits || 1;
    const pct = (n) => Math.round((n || 0) / totalVisits * 100) + "%";
    const langs = Object.keys(data.languages).sort((a, b) => data.languages[b] - data.languages[a]);
    return '<section class="portal-card" aria-labelledby="h-src"><div class="card-head"><h2 class="section-title" id="h-src">Herkomst</h2><span class="card-sub">binnengekomen via</span></div>' +
      (data.sources && data.sources.length
        ? barRows(data.sources.map((r) => ({ label: r.source, value: r.visits, sub: pct(r.visits), note: r.leads ? nf.format(r.leads) + " lead" + (r.leads === 1 ? "" : "s") + " · " + rate(r.leads, r.visits) + " conversie" : "" }))) +
          '<p class="muted" style="margin:10px 0 0;">Per bezoek, op basis van de eerste pagina. Direct = getypt, bladwijzer of link uit een app zonder afzender.</p>'
        : '<p class="muted" style="margin:0;">Nog geen bezoeken in deze periode.</p>') +
      '<div class="sub-list"><h3>Apparaat</h3>' + barRows([["mobile", "Mobiel"], ["tablet", "Tablet"], ["desktop", "Desktop"]].map((d) => ({ label: d[1], value: data.devices[d[0]] || 0, sub: pct(data.devices[d[0]]) }))) + "</div>" +
      (langs.length ? '<div class="sub-list"><h3>Taal</h3>' + barRows(langs.map((l) => ({ label: LANG_NAMES[l] || l.toUpperCase(), value: data.languages[l], sub: pct(data.languages[l]) }))) + "</div>" : "") +
      "</section>";
  }

  function clickTotalsExcept(skip) {
    const totals = {};
    data.events.filter((e) => e.current && skip.indexOf(e.name) === -1).forEach((e) => { totals[e.name] = (totals[e.name] || 0) + e.count; });
    return totals;
  }
  function groupByLabel(names) {
    const out = {};
    data.events.filter((e) => e.current && names.indexOf(e.name) !== -1).forEach((e) => { out[e.label || "Onbekend"] = (out[e.label || "Onbekend"] || 0) + e.count; });
    return out;
  }
  function sortedRows(obj, labels) {
    return Object.keys(obj).sort((a, b) => obj[b] - obj[a]).map((k) => ({ label: (labels && labels[k]) || k, value: obj[k] }));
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
    if (data.site.id === "branch") renderBranch(); else renderClientSite();
    renderColumns();
  }

  // branch.nu: its own script tracks packages and the contact form result
  function renderBranch() {
    const t = data.totals;
    const contactClicks = (c) => sumEvents("contact_link", c) + sumEvents("start_project", c) + sumEvents("package_cta", c);
    let html = siteHead() + '<div class="tiles">' +
      tile("Bezoeken", t.current.visits, t.previous.visits, true) +
      tile("Paginaweergaven", t.current.pageviews, t.previous.pageviews) +
      tile("Contactaanvragen", sumEvents("form_submit", true, "verzonden"), sumEvents("form_submit", false, "verzonden")) +
      tile("WhatsApp-klikken", sumEvents("whatsapp", true), sumEvents("whatsapp", false)) +
      tile("Klikken naar contact", contactClicks(true), contactClicks(false)) +
      tile("Gem. bezoekduur", data.duration.current.avgSeconds, data.duration.previous.avgSeconds, false, data.duration.current.visits ? formatDuration(data.duration.current.avgSeconds) : "–") +
      "</div>" + chartSection();

    // Packages: fixed order, all five always shown
    const pkgRows = [1, 2, 3, 4, 5].map((n) => {
      const label = "Pakket " + n;
      return { label, value: sumEvents("package_cta", true, label), note: sumEvents("package_details", true, label) ? sumEvents("package_details", true, label) + "× alle features bekeken" : "" };
    });
    const contactPlaces = groupByLabel(["contact_link", "start_project"]);
    const clickTotals = clickTotalsExcept(["form_submit"]);
    const submitFailed = sumEvents("form_submit", true, "mislukt");

    html += '<div class="an-grid">';
    html += '<section class="portal-card" aria-labelledby="h-pkg"><div class="card-head"><h2 class="section-title" id="h-pkg">Interesse per pakket</h2><span class="card-sub">klikken op “Neem contact op”</span></div>' + barRows(pkgRows, { emptyNote: "Nog geen klikken op pakketten in deze periode." }) + "</section>";
    html += '<section class="portal-card" aria-labelledby="h-clicks"><div class="card-head"><h2 class="section-title" id="h-clicks">Alle klikken</h2></div>' +
      barRows(sortedRows(clickTotals, EVENT_LABELS), { emptyNote: "Nog geen klikken in deze periode." }) +
      (Object.keys(contactPlaces).length ? '<div class="sub-list"><h3>Waar wordt op contact geklikt</h3>' + barRows(sortedRows(contactPlaces)) + "</div>" : "") +
      (submitFailed ? '<p class="muted" style="margin:14px 0 0;">Let op: ' + nf.format(submitFailed) + "× mislukte verzending van het contactformulier.</p>" : "") +
      "</section>";
    html += pagesSection(BRANCH_PAGE_NAMES) + durationSection() + sourcesSection() + "</div>";
    document.getElementById("content").innerHTML = html;
  }

  // Client websites: generic clicks from site-analytics.js, plus forms the
  // server confirmed (sites with serverForms) and leads counted once per visit
  function renderClientSite() {
    const t = data.totals;
    const L = data.leads;
    const serverForms = !!(siteById(data.site.id) || {}).serverForms;
    const formsNow = serverForms ? Object.keys(L.forms).reduce((a, k) => a + L.forms[k], 0) : sumEvents("form_submit", true);
    const formsBefore = serverForms ? sumEvents("form_sent", false) - sumEvents("form_sent", false, "sollicitatie") : sumEvents("form_submit", false);
    let html = siteHead() + '<div class="tiles">' +
      tile("Bezoeken", t.current.visits, t.previous.visits) +
      '<div class="tile hero"><p class="tile-label">Leads</p><p class="tile-value">' + nf.format(L.current) + '</p><span class="delta">' + rate(L.current, t.current.visits) + " van de bezoeken</span>" + delta(L.current, L.previous) + "</div>" +
      tile(serverForms ? "Formulieren aangekomen" : "Formulieren verstuurd", formsNow, formsBefore) +
      tile("WhatsApp-klikken", sumEvents("whatsapp", true), sumEvents("whatsapp", false)) +
      tile("Belklikken", sumEvents("phone", true), sumEvents("phone", false)) +
      tile("Gem. bezoekduur", data.duration.current.avgSeconds, data.duration.previous.avgSeconds, false, data.duration.current.visits ? formatDuration(data.duration.current.avgSeconds) : "–") +
      "</div>" + chartSection();

    const TYPE_LABELS = { form: serverForms ? "Formulier aangekomen" : "Formulier", phone: "Klik op bellen", whatsapp: "Klik op WhatsApp", email: "Klik op e-mail" };
    const typeRows = ["form", "phone", "whatsapp", "email"].map((k) => ({ label: TYPE_LABELS[k], value: L.byType[k] || 0 }));
    const formRows = sortedRows(L.forms);
    const landingRows = (data.landings || []).filter((r) => r.leads).map((r) => ({ label: r.path, value: r.leads, sub: rate(r.leads, r.visits), note: nf.format(r.visits) + " bezoeken begonnen hier" }));

    html += '<div class="an-grid">';
    html += '<section class="portal-card" aria-labelledby="h-leads"><div class="card-head"><h2 class="section-title" id="h-leads">Leads</h2><span class="card-sub">bezoeken met minstens één contactactie</span></div>' +
      '<p class="muted" style="margin:-4px 0 14px;">Zoals een conversie in Google Ads met telling “één”: belt iemand én stuurt hij een formulier in hetzelfde bezoek, dan telt dat als <strong class="ink">1 lead</strong>. ' +
      (serverForms ? "Formulieren tellen pas als ze echt bij de klant zijn aangekomen." : "Formulieren tellen zodra er op verzenden is gedrukt.") + "</p>" +
      '<div class="sub-list" style="margin-top:0;"><h3>Soort contact</h3>' + barRows(typeRows, { emptyNote: "Nog geen leads in deze periode." }) + "</div>" +
      (formRows.length > 1 ? '<div class="sub-list"><h3>Welk formulier</h3>' + barRows(formRows) + "</div>" : "") +
      (L.applications.current ? '<p class="muted" style="margin:14px 0 0;">Daarnaast ' + nf.format(L.applications.current) + " sollicitatie" + (L.applications.current === 1 ? "" : "s") + " (telt niet als lead).</p>" : "") +
      "</section>";
    html += '<section class="portal-card" aria-labelledby="h-land"><div class="card-head"><h2 class="section-title" id="h-land">Leads per landingspagina</h2><span class="card-sub">eerste pagina van het bezoek · conversie</span></div>' +
      (landingRows.length ? barRows(landingRows) : '<p class="muted" style="margin:0;">Nog geen leads in deze periode.</p>') +
      (Object.keys(L.byCampaign).length ? '<div class="sub-list"><h3>Per campagne (utm_campaign)</h3>' + barRows(sortedRows(L.byCampaign)) + "</div>" : "") +
      "</section>";

    const clickTotals = clickTotalsExcept(["form_submit", "form_sent"]);
    const contactPlaces = groupByLabel(["whatsapp", "phone", "email", "contact_link", "booking"]);
    const destinations = groupByLabel(["social", "outbound"]);
    html += '<section class="portal-card" aria-labelledby="h-clicks"><div class="card-head"><h2 class="section-title" id="h-clicks">Alle klikken</h2><span class="card-sub">elke klik telt</span></div>' +
      barRows(sortedRows(clickTotals, EVENT_LABELS), { emptyNote: "Nog geen klikken in deze periode." }) +
      (Object.keys(contactPlaces).length ? '<div class="sub-list"><h3>Waar wordt op contact geklikt</h3>' + barRows(sortedRows(contactPlaces)) + "</div>" : "") +
      "</section>";
    html += '<section class="portal-card" aria-labelledby="h-out"><div class="card-head"><h2 class="section-title" id="h-out">Doorgeklikt naar</h2><span class="card-sub">socials en andere sites</span></div>' +
      (Object.keys(destinations).length ? barRows(sortedRows(destinations)) : '<p class="muted" style="margin:0;">Nog geen klikken naar socials of andere websites in deze periode.</p>') +
      "</section>";
    html += sourcesSection() + pagesSection({}) + durationSection() + "</div>";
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
