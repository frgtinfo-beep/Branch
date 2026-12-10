// Stops password guessing on the billing admin login: after 10 wrong tries an
// address has to wait. In memory, so a restart clears it.
const WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILURES = 10;
const MAX_TRACKED = 10000;
const failures = new Map();

function current(ip) {
  const entry = failures.get(ip);
  if (entry && entry.resetAt > Date.now()) return entry;
  failures.delete(ip);
  return null;
}

function loginLimit(req, res, next) {
  const entry = current(req.ip);
  if (entry && entry.count >= MAX_FAILURES) {
    res.set("Retry-After", String(Math.ceil((entry.resetAt - Date.now()) / 1000)));
    return res.status(429).json({ error: "Too many attempts. Try again in 15 minutes." });
  }
  // Counted up front and cleared on success, so a burst of parallel guesses
  // can't slip past while the password checks are still running.
  if (!entry && failures.size >= MAX_TRACKED) failures.delete(failures.keys().next().value);
  failures.set(req.ip, entry ? { ...entry, count: entry.count + 1 } : { count: 1, resetAt: Date.now() + WINDOW_MS });
  next();
}

function clearFailures(req) {
  failures.delete(req.ip);
}

module.exports = { loginLimit, clearFailures };
