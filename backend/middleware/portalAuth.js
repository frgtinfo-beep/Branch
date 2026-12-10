// Guards for the team portal — a separate concern from the Mollie billing
// admin area (see middleware/adminAuth.js). Uses the same express-session
// instance already configured in server.js, but a distinct session key
// (`req.session.portalUser`) so the two login systems never collide.

const { ObjectId } = require("mongodb");
const { users } = require("../db");

// A portal login lasts 12 hours, checked on the server.
const PORTAL_SESSION_MS = 12 * 60 * 60 * 1000;

// Every portal request re-reads the account, so deactivating someone or
// changing their role takes effect immediately rather than when they next log
// in. Returns false (and clears the portal login) when it's no longer valid.
async function refreshPortalUser(req) {
  const sessionUser = req.session && req.session.portalUser;
  if (!sessionUser) return false;

  if (!(sessionUser.expiresAt > Date.now()) || !ObjectId.isValid(sessionUser.id)) {
    delete req.session.portalUser;
    return false;
  }

  const usersCol = await users();
  const user = await usersCol.findOne(
    { _id: new ObjectId(sessionUser.id), active: true },
    { projection: { name: 1, role: 1 } },
  );
  if (!user) {
    delete req.session.portalUser;
    return false;
  }

  sessionUser.name = user.name;
  sessionUser.role = user.role;
  return true;
}

// Guards portal HTML pages: unauthenticated visitors are redirected to the
// portal login form rather than shown JSON.
async function requirePortalPage(req, res, next) {
  if (await refreshPortalUser(req)) {
    return next();
  }
  res.redirect("/portal/login");
}

// Guards the portal's JSON API: unauthenticated callers get a 401, not a
// redirect (there's no browser navigation to redirect).
async function requirePortalApi(req, res, next) {
  if (await refreshPortalUser(req)) {
    return next();
  }
  res.status(401).json({ error: "Not authenticated" });
}

// Role gate factory — usage: requireRole("admin") or requireRole("admin", "bestuur").
// Must run after requirePortalApi/requirePortalPage so req.session.portalUser exists.
function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (allowedRoles.includes(req.session.portalUser.role)) {
      return next();
    }
    res.status(403).json({ error: "Forbidden" });
  };
}

// Page variant of requireRole: people without access are sent back to the
// portal home instead of being shown a JSON error.
function requirePageRole(...allowedRoles) {
  return (req, res, next) => {
    if (allowedRoles.includes(req.session.portalUser.role)) {
      return next();
    }
    res.redirect("/portal");
  };
}

module.exports = { requirePortalPage, requirePortalApi, requireRole, requirePageRole, PORTAL_SESSION_MS };
