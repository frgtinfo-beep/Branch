const express = require("express");
const path = require("path");
const bcrypt = require("bcryptjs");
const { users } = require("../../db");
const { requirePortalApi, PORTAL_SESSION_MS } = require("../../middleware/portalAuth");
const { loginLimit, clearFailures } = require("../../middleware/loginLimit");

const router = express.Router();
// Hash of a random throwaway password, cost 12 like real accounts.
const DUMMY_HASH = bcrypt.hashSync(require("crypto").randomBytes(16).toString("hex"), 12);
const viewsDir = path.join(__dirname, "..", "..", "views", "portal");

router.get("/portal/login", (req, res) => {
  res.sendFile(path.join(viewsDir, "login.html"));
});

router.post("/portal/login", loginLimit, async (req, res) => {
  const { email, password } = req.body || {};
  const wantsJson = req.is("application/json");

  const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";

  let validCredentials = false;
  let user = null;

  if (normalizedEmail && typeof password === "string") {
    const usersCol = await users();
    user = await usersCol.findOne({ email: normalizedEmail, active: true });
    // Always run one bcrypt check, so an unknown email takes as long to
    // reject as a wrong password and can't be used to find which accounts exist.
    const passwordOk = await bcrypt.compare(password, user ? user.passwordHash : DUMMY_HASH);
    validCredentials = !!user && passwordOk;
  }

  if (!validCredentials) {
    if (wantsJson) {
      return res.status(401).json({ error: "Invalid credentials" });
    }
    return res.redirect("/portal/login");
  }

  clearFailures(req);
  // A fresh session id at login, so an id planted or seen earlier is useless.
  // An admin login in the same browser is carried over.
  const { isAdmin, adminExpiresAt } = req.session;
  await new Promise((resolve, reject) => req.session.regenerate((error) => (error ? reject(error) : resolve())));
  if (isAdmin) Object.assign(req.session, { isAdmin, adminExpiresAt });
  req.session.portalUser = {
    id: user._id.toString(),
    name: user.name,
    role: user.role,
    expiresAt: Date.now() + PORTAL_SESSION_MS,
  };

  const usersCol = await users();
  await usersCol.updateOne({ _id: user._id }, { $set: { lastLoginAt: new Date() } });

  if (wantsJson) {
    return res.json({ success: true });
  }
  res.redirect("/portal");
});

router.post("/portal/logout", (req, res) => {
  // Only clear the portal's own session key — never req.session.destroy(),
  // which would also log the same browser out of the unrelated /admin
  // billing session if one happened to be open.
  if (req.session) {
    delete req.session.portalUser;
  }
  res.json({ success: true });
});

router.get("/portal/me", requirePortalApi, (req, res) => {
  const { id, name, role } = req.session.portalUser;
  res.json({ id, name, role });
});

module.exports = router;
