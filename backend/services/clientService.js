const { clients } = require("../db");
const { generateApiKey, hashApiKey } = require("../utils/apiKeys");
const { newOnboardingLink, onboardingPath } = require("../utils/onboardingTokens");

const EMAIL_PATTERN = /^[^\s@"<>,;]+@[^\s@"<>,;]+\.[^\s@"<>,;]+$/;
const AMOUNT_PATTERN = /^\d{1,5}([.,]\d{1,2})?$/;
const MAX_AMOUNT = { per_transaction: 1000, fixed_monthly: 10000 };

// Clients from before billing types existed all pay per transaction.
function billingTypeOf(client) {
  return client.billing_type || "per_transaction";
}

function slugify(name) {
  return name.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase()
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60).replace(/-+$/, "");
}

// Returns { error } or { values }. Every field is checked to be a string, so
// no query operators or nested objects ever reach the database.
function validateNewClient(body) {
  const { name, email, address, billing_type: billingType, amount } = body || {};
  if (typeof name !== "string" || !name.trim() || name.length > 120 || /[\r\n]/.test(name)) return { error: "Enter a business name." };
  if (typeof email !== "string" || email.length > 254 || !EMAIL_PATTERN.test(email.trim())) return { error: "Enter a valid billing email." };
  if (typeof address !== "string" || !address.trim() || address.length > 300) return { error: "Enter the invoice address." };
  if (typeof billingType !== "string" || !Object.hasOwn(MAX_AMOUNT, billingType)) return { error: "Choose how this client pays." };
  if (typeof amount !== "string" || !AMOUNT_PATTERN.test(amount.trim())) return { error: "Enter an amount such as 49.00." };
  const value = Number(amount.trim().replace(",", "."));
  if (value <= 0 || value > MAX_AMOUNT[billingType]) return { error: `The amount must be between 0.01 and ${MAX_AMOUNT[billingType]}.` };
  const clientId = slugify(name);
  if (!clientId) return { error: "The name needs at least one letter or number." };

  return {
    values: {
      client_id: clientId,
      name: name.trim(),
      billing_email: email.trim(),
      address_lines: address.split(/\r?\n/).map((line) => line.trim()).filter(Boolean).slice(0, 5),
      billing_type: billingType,
      ...(billingType === "fixed_monthly" ? { monthly_amount: value } : { fee_amount: value }),
    },
  };
}

// The API key and link token are returned once and never stored readable. A
// fixed-price client reports no transactions, so it gets no API key at all.
async function createClient(values) {
  const now = new Date();
  const { token, fields } = newOnboardingLink(now);
  const apiKey = values.billing_type === "per_transaction" ? generateApiKey() : null;
  const doc = {
    ...values,
    ...(apiKey ? { api_key_hash: hashApiKey(apiKey) } : {}),
    currency: "EUR",
    active: true,
    mollie_customer_id: null,
    mollie_mandate_id: null,
    mollie_first_payment_id: null,
    mandate_status: null,
    ...fields,
    created_at: now,
    updated_at: now,
  };
  await (await clients()).insertOne(doc);
  return { client: doc, apiKey, path: onboardingPath(doc, token) };
}

// Replaces the client's link. Any earlier link, and any authorization still
// open under it, stops counting. A mandate that's already active keeps working.
async function replaceOnboardingLink(clientId) {
  const { token, fields } = newOnboardingLink();
  const client = await (await clients()).findOneAndUpdate(
    { client_id: clientId, active: true },
    {
      $set: { ...fields, mollie_first_payment_id: null, updated_at: new Date() },
      $unset: { onboarding_token: "", onboarding_used_at: "" },
    },
    { returnDocument: "after" },
  );
  return client && { client, path: onboardingPath(client, token) };
}

module.exports = { billingTypeOf, validateNewClient, createClient, replaceOnboardingLink };
