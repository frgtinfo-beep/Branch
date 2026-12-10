// An admin login lasts 8 hours, checked on the server.
function isAdmin(req) {
  return !!(req.session && req.session.isAdmin && req.session.adminExpiresAt > Date.now());
}

// Guards the HTML admin page: unauthenticated visitors are redirected to the
// login form rather than shown JSON.
function requireAdminPage(req, res, next) {
  if (isAdmin(req)) {
    return next();
  }
  res.redirect("/admin/login");
}

// Guards the JSON API the admin page calls: unauthenticated callers get a
// 401, not a redirect (there's no browser navigation to redirect).
function requireAdminApi(req, res, next) {
  if (isAdmin(req)) {
    return next();
  }
  res.status(401).json({ error: "Not authenticated" });
}

module.exports = { requireAdminPage, requireAdminApi };
