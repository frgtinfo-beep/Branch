const crypto = require("crypto");

const LINK_VALID_DAYS = 14;

// Per-client secret in the onboarding link, so knowing (or guessing) a
// client_id isn't enough to start a mandate authorization for that client.
// Only a hash is stored: someone who reads the database can't use the links.
// A lost link is replaced by a new one rather than printed again.
function newOnboardingLink(now = new Date()) {
  const token = crypto.randomBytes(32).toString("base64url");
  return {
    token,
    fields: {
      onboarding_token_hash: hashToken(token),
      onboarding_expires_at: new Date(now.getTime() + LINK_VALID_DAYS * 24 * 60 * 60 * 1000),
    },
  };
}

function hashToken(token) {
  return crypto.createHash("sha256").update(token, "utf8").digest("hex");
}

function onboardingTokenMatches(client, token) {
  if (typeof token !== "string") return false;
  // Clients from before links were hashed still have a plaintext token, until
  // a new link is made for them.
  const expectedHash =
    client.onboarding_token_hash ||
    (typeof client.onboarding_token === "string" ? hashToken(client.onboarding_token) : null);
  if (!expectedHash) return false;
  return crypto.timingSafeEqual(Buffer.from(hashToken(token), "hex"), Buffer.from(expectedHash, "hex"));
}

// Whether this link may still start an authorization. Once a mandate has been
// signed with it, a leaked copy can't be used to swap in another bank account.
function onboardingLinkOpen(client, now = new Date()) {
  if (client.active === false) return false;
  if (client.onboarding_token_hash) {
    return !client.onboarding_used_at && client.onboarding_expires_at > now;
  }
  return !["active", "pending_submission"].includes(client.mandate_status);
}

function onboardingPath(client, token, suffix = "") {
  return `/onboarding/${encodeURIComponent(client.client_id)}${suffix}?token=${encodeURIComponent(token)}`;
}

module.exports = { newOnboardingLink, onboardingTokenMatches, onboardingLinkOpen, onboardingPath, LINK_VALID_DAYS };
