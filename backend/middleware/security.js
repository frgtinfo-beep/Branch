// Site-wide security middleware: response headers, NoSQL-injection
// stripping, a simple rate limiter for public forms, and an error handler
// that never leaks stack traces or internals to the browser.

// --- Security headers -------------------------------------------------------
// Kept compatible with the inline scripts/styles the site and portal use, so
// no 'script-src' restriction here — just the directives that can't break
// anything: no framing by other sites (clickjacking), no <base> hijacking, no
// plugins.
function securityHeaders(req, res, next) {
  res.set({
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "SAMEORIGIN",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=()",
    "Content-Security-Policy": "base-uri 'self'; object-src 'none'; frame-ancestors 'self'",
  });
  if (req.secure) {
    res.set("Strict-Transport-Security", "max-age=15552000");
  }
  // Logged-in pages and API answers carry private data: never cache them.
  if (req.path.startsWith("/api/") || req.path.startsWith("/portal") || req.path.startsWith("/admin")) {
    res.set("Cache-Control", "no-store");
  }
  next();
}

// --- NoSQL injection guard --------------------------------------------------
// MongoDB treats keys like "$gt", "$ne" or "$where" as operators. If a JSON
// body like {"email": {"$ne": ""}} ever reached a query unchecked it could
// match any record. Every route already checks types, but this removes such
// keys from all request bodies first, so a future route can't be caught out.
function stripOperators(value, depth = 0) {
  if (depth > 20 || value === null || typeof value !== "object") return;
  for (const key of Object.keys(value)) {
    if (key.startsWith("$") || key.includes(".") || key === "__proto__" || key === "constructor" || key === "prototype") {
      delete value[key];
    } else {
      stripOperators(value[key], depth + 1);
    }
  }
}

function sanitizeBody(req, res, next) {
  if (req.body && typeof req.body === "object") stripOperators(req.body);
  next();
}

// --- Rate limiting ----------------------------------------------------------
// In memory, per IP. Good enough for one server instance; a restart clears it.
function rateLimit({ windowMs, max, message }) {
  const hits = new Map();
  setInterval(() => {
    const now = Date.now();
    for (const [ip, entry] of hits) if (entry.resetAt <= now) hits.delete(ip);
  }, windowMs).unref();

  return (req, res, next) => {
    const now = Date.now();
    let entry = hits.get(req.ip);
    if (!entry || entry.resetAt <= now) {
      if (hits.size >= 10000) hits.delete(hits.keys().next().value);
      entry = { count: 0, resetAt: now + windowMs };
      hits.set(req.ip, entry);
    }
    entry.count += 1;
    if (entry.count > max) {
      res.set("Retry-After", String(Math.ceil((entry.resetAt - now) / 1000)));
      return res.status(429).json({ success: false, error: message });
    }
    next();
  };
}

// --- Error handling ---------------------------------------------------------
// Logs the real error on the server; the visitor only ever sees a generic
// message, whatever NODE_ENV is set to.
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  const status = Number.isInteger(err.status || err.statusCode) ? err.status || err.statusCode : 500;
  if (status >= 500) console.error(`${req.method} ${req.path} error:`, err);
  if (res.headersSent) return;
  const message = status >= 500 ? "Something went wrong" : status === 413 ? "Request too large" : "Bad request";
  if (req.path.startsWith("/api/") || req.is("application/json")) {
    return res.status(status).json({ error: message });
  }
  res.status(status).type("text/plain").send(message);
}

module.exports = { securityHeaders, sanitizeBody, rateLimit, errorHandler };
