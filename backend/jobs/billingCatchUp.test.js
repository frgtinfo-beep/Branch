// Uses fakes only: no database, Mollie or email.
process.env.MONGODB_URI = "mongodb://127.0.0.1:1/unused";
const { test } = require("node:test");
const assert = require("node:assert");
const { runDueBilling } = require("./billingCatchUp");

function setup({ failures = {} } = {}) {
  const docs = new Map();
  const calls = [];
  const alerts = [];
  const settingsCol = {
    findOne: async ({ _id }) => docs.get(_id) || null,
    updateOne: async ({ _id }, { $set }) => void docs.set(_id, { ...docs.get(_id), ...$set }),
    findOneAndUpdate: async ({ _id, expires_at }, { $set }) => {
      const doc = docs.get(_id);
      if (doc && doc.expires_at > expires_at.$lte) throw Object.assign(new Error("duplicate"), { code: 11000 });
      docs.set(_id, { ...doc, ...$set });
    },
  };
  const service = (name) => async ({ collectionDate }) => {
    calls.push(collectionDate ? `${name} ${collectionDate.toISOString().slice(0, 10)}` : name);
    return { failed: failures[name] || 0 };
  };
  const services = { sendInvoices: service("invoice"), runCollections: service("collect"), runRetries: service("retry") };
  const at = (iso) => runDueBilling({ now: new Date(iso), settingsCol, services, alert: async (a) => void alerts.push(a) });
  return { at, calls, alerts, docs, failures };
}

test("a missed 1st is collected on the next wake-up, once, with an alert", async () => {
  const s = setup();
  await s.at("2026-12-02T09:38:00Z");
  await s.at("2026-12-02T09:53:00Z");
  await s.at("2026-12-03T09:00:00Z");
  assert.deepEqual(s.calls, ["collect 2026-12-01", "retry", "retry"]);
  assert.equal(s.alerts.length, 1);
});

test("on time: no alert", async () => {
  const s = setup();
  await s.at("2026-12-01T07:00:00Z");
  assert.deepEqual(s.calls, ["collect 2026-12-01", "retry"]);
  assert.equal(s.alerts.length, 0);
});

test("invoices start 7 days before the 1st and catch up if missed", async () => {
  const s = setup();
  await s.at("2026-12-24T09:00:00Z");
  assert.ok(!s.calls.some((c) => c.startsWith("invoice")));
  await s.at("2026-12-27T09:00:00Z");
  await s.at("2026-12-28T09:00:00Z");
  assert.deepEqual(s.calls.filter((c) => c.startsWith("invoice")), ["invoice 2027-01-01"]);
});

test("a failed step is retried the next day until it succeeds", async () => {
  const s = setup({ failures: { collect: 1 } });
  await s.at("2026-12-01T07:00:00Z");
  await s.at("2026-12-01T07:15:00Z");
  s.failures.collect = 0;
  await s.at("2026-12-02T07:00:00Z");
  await s.at("2026-12-03T07:00:00Z");
  assert.equal(s.calls.filter((c) => c.startsWith("collect")).length, 2);
});

test("does nothing while another instance holds the lock; an expired lock is taken over", async () => {
  const s = setup();
  s.docs.set("billingJobLock", { expires_at: new Date(Date.now() + 60000) });
  assert.equal((await s.at("2026-12-01T07:00:00Z")).locked, true);
  assert.equal(s.calls.length, 0);
  s.docs.set("billingJobLock", { expires_at: new Date(Date.now() - 1) });
  await s.at("2026-12-01T07:00:00Z");
  assert.equal(s.calls.length, 2);
});
