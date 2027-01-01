const { test, beforeEach, before, after } = require("node:test");
const assert = require("node:assert/strict");
const express = require("express");
const { sanitizeBody } = require("../middleware/security");
const { createClientMailRouter } = require("./clientMail");

const KEY = "k".repeat(40);
let server, base, outbox, fail;
const mail = (extra = {}) => ({ to: "klant@example.com", replyTo: "shop@example.com", subject: "Je afspraak", lang: "nl", title: "Je afspraak staat vast", intro: "Tot dan!", rows: [["Wanneer", "maandag 11:00"]], button: { label: "Afspraak annuleren", url: "https://freshfadezstudios.nl/annuleren.html#x" }, ...extra });
const post = (body, key = KEY, client = "freshfadez") =>
  fetch(`${base}/api/mail/${client}`, { method: "POST", headers: { "Content-Type": "application/json", ...(key && { Authorization: `Bearer ${key}` }) }, body: JSON.stringify(body) });

before(async () => {
  process.env.GMAIL_USER = "branch@example.com";
  const app = express();
  app.use(express.json({ limit: "100kb" }), sanitizeBody);
  app.use(createClientMailRouter({ dailyMax: 3, send: async (m) => { if (fail) throw new Error("down"); outbox.push(m); } }));
  server = app.listen(0);
  await new Promise((r) => server.once("listening", r));
  base = `http://127.0.0.1:${server.address().port}`;
});
after(() => server.close());
beforeEach(() => { outbox = []; fail = false; process.env.FRESHFADEZ_MAIL_KEY = KEY; });

test("refuses a missing or wrong key, an unknown client and a client without a (long enough) key", async () => {
  assert.equal((await post(mail(), null)).status, 401);
  assert.equal((await post(mail(), "wrong")).status, 401);
  assert.equal((await post(mail(), KEY, "okure")).status, 401);
  assert.equal((await post(mail(), KEY, "constructor")).status, 401);
  process.env.FRESHFADEZ_MAIL_KEY = "short";
  assert.equal((await post(mail(), "short")).status, 401);
  delete process.env.FRESHFADEZ_MAIL_KEY;
  assert.equal((await post(mail(), "undefined")).status, 401);
  assert.equal(outbox.length, 0);
});

test("refuses several recipients, foreign links and other wrong input", async () => {
  for (const bad of [{ to: "a@b.nl, c@d.nl" }, { to: ["a@b.nl"] }, { to: "a@b.nl\nBcc: c@d.nl" }, { replyTo: "x" }, { subject: "" }, { lang: "de" }, { photo: "x" }, { highlight: "" }, { rows: [["a"]] }, { button: { label: "Klik", url: "https://evil.example/" } }, { button: { label: "Klik", url: "https://freshfadezstudios.nl.evil.example/" } }]) {
    assert.equal((await post(mail(bad))).status, 400, JSON.stringify(bad));
  }
  assert.equal(outbox.length, 0);
});

test("sends in the client's name, with everything escaped, up to the daily maximum", async () => {
  fail = true;
  assert.equal((await post(mail())).status, 502); // a failed send doesn't count
  fail = false;
  assert.equal((await post(mail({ photo: true, highlight: "maandag 4 januari", subject: "Hoi\r\nBcc: x@y.nl", rows: [["Naam", "<img src=x>"]] }))).status, 200);
  assert.equal(outbox[0].from, '"Fresh Fadez" <branch@example.com>');
  assert.equal(outbox[0].to, "klant@example.com");
  assert.equal(outbox[0].replyTo, "shop@example.com");
  assert.equal(outbox[0].subject, "Hoi Bcc: x@y.nl");
  assert.ok(!outbox[0].html.includes("<img src=x"));
  assert.deepEqual(outbox[0].attachments.map((a) => a.cid), ["logo", "photo"]);
  assert.ok(outbox[0].attachments.every((a) => require("fs").existsSync(a.path)));
  assert.ok(!/undefined|null|NaN/.test(outbox[0].html + outbox[0].text));
  assert.ok(outbox[0].text.includes("https://freshfadezstudios.nl/annuleren.html#x"));
  assert.equal((await post(mail())).status, 200);
  assert.equal((await post(mail())).status, 200);
  assert.equal((await post(mail())).status, 429);
});
