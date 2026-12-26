// Cookieless analytics for websites powered by Branch.
//
// Usage, before </body> on every public page:
//   <script src="https://branch.nu/site-analytics.js" data-site="<site-id>" defer></script>
// The site id must be listed in backend/config/sites.js.
//
// Same privacy design as branch.nu's own analytics.js: nothing is stored on
// the visitor's device, no identifiers are sent, and visitors whose browser
// asks not to be tracked (GPC / Do Not Track) are skipped entirely.
(function () {
  if (window.branchSiteTrack) return; // loaded twice
  var noop = function () {};
  var optedOut = navigator.globalPrivacyControl === true || navigator.doNotTrack === "1" || window.doNotTrack === "1";
  var script = document.currentScript;
  var site = script && script.getAttribute("data-site");
  if (optedOut || !site) {
    window.branchSiteTrack = noop;
    return;
  }

  var ENDPOINT;
  try { ENDPOINT = new URL(script.src).origin + "/api/collect"; } catch (e) { ENDPOINT = "https://branch.nu/api/collect"; }
  var host = location.hostname;

  function device() {
    var w = window.innerWidth || screen.width;
    return w < 768 ? "mobile" : w < 1024 ? "tablet" : "desktop";
  }
  function lang() {
    var l = (document.documentElement.lang || "").slice(0, 2).toLowerCase();
    return /^[a-z]{2}$/.test(l) ? l : "nl";
  }
  function path() {
    // "/", "/index.html", "/nachtzorg.html" and "/nachtzorg" count as the same page
    var p = location.pathname.replace(/\/index\.html?$/i, "/").replace(/\.html?$/i, "");
    if (p.length > 1) p = p.replace(/\/+$/, "");
    return p || "/";
  }

  function send(payload) {
    payload.site = site;
    payload.path = path();
    payload.device = device();
    payload.lang = lang();
    payload.host = host;
    var body = JSON.stringify(payload);
    // text/plain keeps this a "simple" request: no CORS preflight, survives page unload
    if (navigator.sendBeacon && navigator.sendBeacon(ENDPOINT, new Blob([body], { type: "text/plain" }))) return;
    try { fetch(ENDPOINT, { method: "POST", body: body, keepalive: true, mode: "no-cors", headers: { "Content-Type": "text/plain" } }); } catch (e) {}
  }

  // Page view: referrer is reduced to a host name, and only when it's another site
  var ref = "", medium = "", campaign = "";
  try {
    var qs = new URLSearchParams(location.search);
    ref = qs.get("utm_source") || "";
    medium = qs.get("utm_medium") || "";
    campaign = qs.get("utm_campaign") || "";
    if (!medium && (qs.get("gclid") || qs.get("gbraid") || qs.get("wbraid"))) { medium = "cpc"; ref = ref || "google"; }
    if (!ref && document.referrer) {
      var refHost = new URL(document.referrer).hostname.replace(/^www\./, "");
      if (refHost && refHost !== host.replace(/^www\./, "")) ref = refHost;
    }
  } catch (e) {}
  send({ type: "pageview", ref: ref, medium: medium, campaign: campaign });

  function track(name, label) { send({ type: "event", name: name, label: label || "" }); }
  window.branchSiteTrack = track;

  // Time on page: only counts while the tab is visible AND the visitor was
  // active in the last minute, so a forgotten background tab doesn't inflate it.
  var TICK = 5, IDLE_MS = 60000;
  var activeSeconds = 0;
  var lastActivity = Date.now();
  ["mousemove", "mousedown", "keydown", "scroll", "touchstart", "wheel"].forEach(function (type) {
    window.addEventListener(type, function () { lastActivity = Date.now(); }, { passive: true, capture: true });
  });
  setInterval(function () {
    if (document.visibilityState === "visible" && Date.now() - lastActivity < IDLE_MS) activeSeconds += TICK;
  }, TICK * 1000);
  function flushDuration() {
    if (activeSeconds <= 0) return;
    send({ type: "duration", seconds: activeSeconds });
    activeSeconds = 0; // coming back to the tab starts a new segment
  }
  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "hidden") flushDuration();
    else lastActivity = Date.now();
  });
  window.addEventListener("pagehide", flushDuration);

  // Where on the page a click happened, in words the dashboard can show
  function placeOf(el) {
    if (el.closest("nav, header, [role=navigation]")) return "Menu";
    if (el.closest("footer")) return "Footer";
    return "Pagina";
  }

  var SOCIAL = /(^|\.)(instagram|facebook|tiktok|linkedin|youtube|youtu|twitter|x|snapchat|pinterest|threads)\.(com|be|net)$/;
  var BOOKING = /book|boek|afspra|appointment|reserv|salonized|treatwell|calendly|planner/i;

  document.addEventListener("click", function (e) {
    var el = e.target.closest && e.target.closest("a[href]");
    if (!el) return;
    var href = el.getAttribute("href") || "";
    var url;
    try { url = new URL(el.href, location.href); } catch (err) { return; }
    var external = /^https?:$/.test(url.protocol) && url.hostname !== host;

    if (/wa\.me|whatsapp/i.test(href)) return track("whatsapp", placeOf(el));
    if (url.protocol === "tel:") return track("phone", placeOf(el));
    if (url.protocol === "mailto:") return track("email", placeOf(el));
    if (external && SOCIAL.test(url.hostname.replace(/^www\./, ""))) return track("social", url.hostname.replace(/^(www|m)\./, ""));
    if (BOOKING.test(url.pathname + " " + url.hostname)) return track("booking", placeOf(el));
    if (/\.(pdf|docx?|xlsx?|zip)$/i.test(url.pathname)) return track("download", url.pathname.split("/").pop());
    if (external) return track("outbound", url.hostname.replace(/^www\./, ""));
    if (/contact/i.test(url.pathname + url.hash)) return track("contact_link", placeOf(el));
  }, true);

  // Form sent (only that it was sent, never what was typed)
  document.addEventListener("submit", function (e) {
    var form = e.target;
    if (!form || form.method === "dialog" || form.getAttribute("role") === "search") return;
    var label = form.getAttribute("aria-label") || form.getAttribute("name") || form.id || "Formulier";
    track("form_submit", label);
  }, true);
})();
