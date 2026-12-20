const { settings } = require("../db");
const { sendInvoices, runCollections, runRetries, INVOICE_DAYS_BEFORE_COLLECTION } = require("../services/billingService");
const { flagForManualFollowUp } = require("../services/alertService");
const { localDay } = require("../services/invoiceService");
const { localCalendarDate, addLocalDays, startOfNextMonthLocal } = require("../utils/dates");

const LOCK_ID = "billingJobLock";
const LOCK_MS = 30 * 60 * 1000;

// The server can be asleep or restarting at any given moment, so billing never
// depends on running on the exact day. Each step is recorded in `settings`
// once it's finished; until then it stays due:
//   - invoices: from 7 days before the 1st until the end of that month
//   - collection: from the 1st until the end of the month
//   - retries of failed debits: every day
function dueSteps(now, services) {
  const { year, month } = localCalendarDate(now);
  const thisFirst = new Date(Date.UTC(year, month - 1, 1, 12));
  const nextFirst = startOfNextMonthLocal(now);
  const noticeDay = addLocalDays(nextFirst, -INVOICE_DAYS_BEFORE_COLLECTION);
  const today = localDay(now);

  const steps = [
    {
      name: "collection",
      id: `billing-collection-${localDay(thisFirst)}`,
      scheduledFor: localDay(thisFirst),
      run: () => services.runCollections({ collectionDate: thisFirst }),
    },
    { name: "retries", id: "billing-retries", daily: true, scheduledFor: today, run: () => services.runRetries({ now }) },
  ];
  if (today >= localDay(noticeDay)) {
    steps.push({
      name: "invoices",
      id: `billing-invoices-${localDay(nextFirst)}`,
      scheduledFor: localDay(noticeDay),
      run: () => services.sendInvoices({ collectionDate: nextFirst, now }),
    });
  }
  return steps;
}

// Two server instances overlap briefly during a deploy; only one may bill.
// The lock expires by itself in case its holder is killed.
async function acquireLock(settingsCol) {
  const now = new Date();
  try {
    await settingsCol.findOneAndUpdate(
      { _id: LOCK_ID, expires_at: { $lte: now } },
      { $set: { expires_at: new Date(now.getTime() + LOCK_MS) } },
      { upsert: true },
    );
    return true;
  } catch (error) {
    if (error.code === 11000) return false; // held: the upsert hit the existing document
    throw error;
  }
}

// Safe to call as often as you like. A step that (partly) failed is tried
// again the next day, not on every call, so one problem is one alert a day.
async function runDueBilling({
  now = new Date(),
  settingsCol,
  services = { sendInvoices, runCollections, runRetries },
  alert = flagForManualFollowUp,
} = {}) {
  const col = settingsCol || (await settings());
  if (!(await acquireLock(col))) return { ran: [], locked: true };

  const today = localDay(now);
  const ran = [];
  try {
    for (const step of dueSteps(now, services)) {
      const state = await col.findOne({ _id: step.id });
      if (state && (state.last_attempt_day === today || (state.done && !step.daily))) continue;

      let failed = 0;
      try {
        const result = await step.run();
        failed = (result && result.failed) || 0;
      } catch (error) {
        failed = 1;
        await alert({ stage: step.name, reason: "billing_step_crashed", error: error.message });
      }
      await col.updateOne(
        { _id: step.id },
        { $set: { last_attempt_day: today, done: failed === 0, updated_at: new Date() } },
        { upsert: true },
      );
      ran.push(step.name);

      if (!state && today > step.scheduledFor) {
        await alert({
          stage: step.name,
          subject: `Billing ran late: ${step.name} of ${step.scheduledFor}`,
          summary: `The server missed the ${step.name} step on ${step.scheduledFor}, so it ran on ${today} instead. Check /admin to see the result.`,
          scheduled_for: step.scheduledFor,
          ran_on: today,
          failures: failed,
        });
      }
    }
  } finally {
    await col.updateOne({ _id: LOCK_ID }, { $set: { expires_at: new Date(0) } });
  }
  return { ran };
}

module.exports = { runDueBilling };
