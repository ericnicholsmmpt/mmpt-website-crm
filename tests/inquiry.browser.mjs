// Run after building. Always start our own loopback server. No configurable target.
import assert from "node:assert/strict";
import { once } from "node:events";
import { createServer } from "node:http";
import next from "next";
import { chromium } from "playwright-core";

Object.assign(process.env, {
  NEXT_TELEMETRY_DISABLED: "1",
  SUPABASE_URL: "https://database.invalid",
  SUPABASE_SERVICE_ROLE_KEY: "fake",
  RESEND_API_KEY: "fake",
  LEAD_NOTIFICATION_TO: "clinic@example.invalid",
  LEAD_NOTIFICATION_FROM: "test@example.invalid",
});

const fields = {
  firstName: "Synthetic",
  lastName: "Canary",
  email: "synthetic@example.invalid",
  phone: "202-555-0112",
  goal: "Synthetic goal marker",
};
const diagnostics = [];
const emails = [];
const rows = [];
let scenario;
const rejection = () => new Response(JSON.stringify(fields), { status: 503 });

// Stub only at the provider boundary, before Next wraps server fetch.
globalThis.fetch = async (input, options) => {
  const url = new URL(input.url ?? input);
  if (url.href === "https://api.resend.com/emails") {
    emails.push({ key: options.headers["Idempotency-Key"], body: options.body });
    return scenario.email ? Response.json({ id: "synthetic-receipt" }) : rejection();
  }
  if (url.origin === "https://database.invalid") {
    if (options.method === "PATCH") {
      return new Response(null, { status: 204, headers: { "Content-Range": "0-0/1" } });
    }
    if (url.pathname.endsWith("/website_leads")) {
      rows.push(JSON.parse(options.body));
      if (!scenario.db) return rejection();
    }
    return new Response(null, { status: 201 });
  }
  throw new Error("Unexpected server fetch blocked");
};
for (const level of ["info", "error"]) {
  const original = console[level];
  console[level] = (...args) => {
    if (args[0]?.requestId) diagnostics.push(args[0]);
    else original(...args);
  };
}

const app = next({ dev: false });
await app.prepare();
const server = createServer(app.getRequestHandler()).listen(0, "127.0.0.1");
await once(server, "listening");
const origin = "http://127.0.0.1:" + server.address().port;
let browser;
try {
  browser = await chromium.launch({ channel: "chrome", headless: true });
  for (const [path, formId, width] of [["/contact", "contact_intent_form", 1280], ["/", "homepage_intent_form", 390]]) {
    const fallback = await browser.newPage({
      javaScriptEnabled: false, viewport: { width, height: 900 }, serviceWorkers: "block",
    });
    await fallback.route("**/*", route => new URL(route.request().url()).origin === origin
      ? route.continue() : route.abort());
    await fallback.goto(origin + path);
    const staticForm = fallback.locator("#book form");
    assert.ok(await staticForm.getByText(/form needs JavaScript/).isVisible());
    assert.ok(await staticForm.locator('a[href="tel:+1-770-298-5893"]').isVisible());
    assert.ok(await staticForm.getByRole("link", { name: /Book Assessment Directly/i }).isVisible());
    assert.equal(await staticForm.locator("input:enabled, textarea:enabled, button:enabled").count(), 0);
    await fallback.close();
    console.log(path, "no JavaScript: phone and booking available, native submit disabled");

    const page = await browser.newPage({ viewport: { width, height: 900 }, serviceWorkers: "block" });
    await page.route("**/*", route => new URL(route.request().url()).origin === origin
      ? route.continue() : route.abort());
    await page.addInitScript(() => {
      window.inquiries = [];
      window.gtag = (...args) => {
        if (args[0] === "event") window.inquiries.push(args);
      };
    });
    await page.goto(origin + path);
    if (path === "/contact") await page.getByRole("link", { name: "Ask a question" }).first().click();
    const form = page.locator("#book form");
    const submit = form.locator('button[type="submit"]');
    const checkbox = form.locator('input[name="interests"]').first();
    const events = () => page.evaluate(() => window.inquiries);
    async function fill() {
      for (const [name, value] of Object.entries(fields)) await form.locator('[name="' + name + '"]').fill(value);
      await checkbox.check();
    }
    async function checkForm(cleared) {
      for (const [name, value] of Object.entries(fields)) {
        assert.equal(await form.locator('[name="' + name + '"]').inputValue(), cleared ? "" : value);
      }
      assert.equal(await checkbox.isChecked(), !cleared);
      assert.ok(await submit.isEnabled());
      assert.equal(await form.locator("input:disabled, textarea:disabled").count(), 0);
      assert.equal(await form.getAttribute("aria-busy"), "false");
    }

    for (const [db, email, status] of [[true, true, 201], [true, false, 201], [false, true, 202], [false, false, 503]]) {
      scenario = { db, email };
      await fill();
      const before = (await events()).length;
      const start = diagnostics.length;
      const pending = page.waitForResponse(origin + "/api/lead");
      let release;
      const hold = new Promise(resolve => { release = resolve; });
      await page.route("**/api/lead", async route => {
        await hold;
        await route.continue();
      }, { times: 1 });
      const started = page.waitForRequest(origin + "/api/lead");
      await submit.click();
      await started;
      try {
        assert.equal(await form.locator("input:enabled, textarea:enabled, button:enabled").count(), 0);
        assert.equal(await form.getAttribute("aria-busy"), "true");
      } finally {
        release();
      }
      const response = await pending;
      const body = await response.json();
      assert.equal(response.status(), status);
      assert.equal(body.ok, db || email);
      assert.equal(body.storage, db ? "supabase" : "failed");
      assert.equal(body.notification, email ? "accepted" : "failed");
      const message = form.getByRole(body.ok ? "status" : "alert");
      await message.waitFor({ state: "visible" });
      const visible = await message.innerText();
      assert.match(visible, db ? /saved your request/ : email ? /accepted.*hasn’t been confirmed/ : /try again.*770.*298-5893/);
      await checkForm(body.ok);
      const analytics = await events();
      assert.equal(analytics.length - before, Number(body.ok));
      if (body.ok) {
        assert.equal(analytics.at(-1)[1], "inquiry_submit");
        assert.equal(analytics.at(-1)[2].form_id, formId);
        assert.doesNotMatch(JSON.stringify(analytics), /Synthetic|Canary|example.invalid|555-0112/);
      } else {
        assert.equal(await message.locator("a").getAttribute("href"), "tel:+1-770-298-5893");
      }
      const logs = diagnostics.slice(start).filter(item => item.subsystem.startsWith("lead_"));
      assert.equal(logs.length, 3);
      assert.equal(new Set(logs.map(item => item.requestId)).size, 1);
      for (const item of logs) {
        assert.deepEqual(Object.keys(item).sort(), ["category", "outcome", "requestId", "subsystem"]);
        assert.match(item.requestId, /^[0-9a-f-]{36}$/);
        assert.equal(item.category, item.outcome === "failed" ? "rejected" : "none");
      }
      assert.equal(logs.find(l => l.subsystem === "lead_storage").outcome, body.storage);
      assert.equal(logs.find(l => l.subsystem === "lead_email").outcome, body.notification);
      console.log(path, status, body.storage, body.notification, visible);
      if (!body.ok) {
        scenario = { db: true, email: true };
        await submit.click();
        await form.getByRole("status").waitFor();
        await checkForm(true);
        assert.equal((await events()).length, before + 1);
        assert.equal(rows.at(-1).id, rows.at(-2).id);
        assert.deepEqual(emails.at(-1), emails.at(-2));
        console.log(path, "retry recovered with stable keys and a single conversion");
      }
    }
    for (const broken of ["malformed", "offline"]) {
      await page.route("**/api/lead", route => broken === "offline"
        ? route.abort() : route.fulfill({ status: 201, json: { ok: true, storage: "console" } }), { times: 1 });
      await fill();
      const before = (await events()).length;
      await submit.click();
      await form.getByRole("alert").waitFor();
      await checkForm(false);
      assert.equal((await events()).length, before);
      console.log(path, broken, "preserved, no conversion");
    }
    await page.close();
  }
} finally {
  await browser?.close();
  server.close();
  await app.close();
}
