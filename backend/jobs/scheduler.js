const cron = require("node-cron");
const { config } = require("../config/env");
const { runDueBilling } = require("./billingCatchUp");

const FIRST_HOUR = 8; // no invoices or debits in the middle of the night

async function check() {
  const hour = Number(
    new Intl.DateTimeFormat("en-GB", { timeZone: config.billingTimezone(), hour: "2-digit", hourCycle: "h23" }).format(new Date()),
  );
  if (hour < FIRST_HOUR) return;
  try {
    const result = await runDueBilling();
    if (result.ran.length > 0) console.log(JSON.stringify({ at: new Date().toISOString(), job: "billing", ...result }));
  } catch (error) {
    console.error("Billing check failed:", error);
  }
}

// Checks at startup and every 15 minutes. If the server was down or asleep
// when something was due, the next time it's awake picks it up.
//
// Only on the live server (Render sets RENDER=true): backend/.env can hold the
// live Mollie key, and starting the site on a laptop must never debit clients.
// On another host, set BILLING_SCHEDULER=on.
function startBillingScheduler() {
  if (!process.env.RENDER && process.env.BILLING_SCHEDULER !== "on") {
    console.log("Billing scheduler is off (not the live server).");
    return;
  }
  cron.schedule("*/15 * * * *", check, { timezone: config.billingTimezone() });
  check();
}

module.exports = { startBillingScheduler };
