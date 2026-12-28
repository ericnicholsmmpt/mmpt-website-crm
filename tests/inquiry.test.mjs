import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import test from "node:test";
import { NextRequest } from "next/server.js";

registerHooks({
  resolve(specifier, context, next) {
    if (specifier === "next/server") return next("next/server.js", context);
    if (specifier.endsWith("/server/website-data")) return next(specifier + ".ts", context);
    return next(specifier, context);
  },
});
const { POST } = await import("../app/api/lead/route.ts");
const { POST: track } = await import("../app/api/track/route.ts");

const input = {
  firstName: "PrivateFirst", lastName: "PrivateLast", email: "private@example.invalid",
  phone: "202-555-0123", goal: "private-goal", interests: ["private-interest"], source: "private-source",
};
const token = crypto.randomUUID();
function request(payload = input) {
  return new NextRequest("https://example.invalid/api/lead", {
    method: "POST",
    headers: {
      "Idempotency-Key": token, referer: "https://example.invalid/contact?utm_source=private-referrer",
      "x-forwarded-for": "192.0.2.44", "user-agent": "private-agent",
    },
    body: JSON.stringify(payload),
  });
}

function insulate(t, handler) {
  Object.assign(process.env, {
    SUPABASE_URL: "https://database.invalid", SUPABASE_SERVICE_ROLE_KEY: "fake",
    RESEND_API_KEY: "fake", LEAD_NOTIFICATION_TO: "clinic@example.invalid",
    LEAD_NOTIFICATION_FROM: "test@example.invalid",
  });
  const logs = [];
  for (const key of ["log", "info", "warn", "error", "debug"]) {
    t.mock.method(console, key, (...args) => logs.push(args));
  }
  const calls = [];
  t.mock.method(globalThis, "fetch", async (url, options) => {
    calls.push({ url, ...options });
    return handler(url, options);
  });
  t.after(() => {
    for (const args of logs) {
      assert.equal(args.length, 1);
      const [item] = args;
      assert.deepEqual(Object.keys(item).sort(), ["category", "outcome", "requestId", "subsystem"]);
      assert.match(item.requestId, /^[0-9a-f-]{36}$/);
      assert.notEqual(item.requestId, token);
      assert.match(item.category, /^(none|unconfigured|rejected|invalid_response|timeout|unavailable)$/);
      assert.match(item.outcome, /^(supabase|accepted|failed|skipped)$/);
      assert.match(item.subsystem, /^(lead_identity|lead_email|lead_storage|track_identity|track_storage)$/);
    }
  });
  return { logs, calls };
}
const created = () => new Response(null, { status: 201 });

test("missing configuration skips both channels without a payload fallback", async t => {
  const { logs, calls } = insulate(t);
  delete process.env.RESEND_API_KEY;
  delete process.env.SUPABASE_URL;
  const response = await POST(request());
  assert.equal(response.status, 503);
  assert.equal((await response.json()).ok, false);
  await track(request({ path: "private-path", label: "private-label" }));
  assert.equal(calls.length, 0);
  assert.equal(logs.length, 5);
  assert.ok(logs.every(([item]) => item.category === "unconfigured"));
});

test("a saved inquiry succeeds when email is disabled", async t => {
  const { calls } = insulate(t, created);
  delete process.env.RESEND_API_KEY;
  const response = await POST(request());
  assert.equal(response.status, 201);
  assert.equal((await response.json()).notification, "skipped");
  assert.ok(calls.every(call => call.url.startsWith("https://database.invalid/")));
});

test("email-only acceptance requires an ID and never claims a stored lead", async t => {
  let receipt = {};
  const { logs } = insulate(t, () => Response.json(receipt));
  delete process.env.SUPABASE_SERVICE_ROLE_KEY;
  assert.equal((await POST(request())).status, 503);
  assert.ok(logs.some(([item]) => item.category === "invalid_response"));
  receipt = { id: "private-receipt" };
  const result = await POST(request());
  assert.equal(result.status, 202);
  assert.deepEqual(await result.json(), { ok: true, storage: "skipped", notification: "accepted" });
});

test("rejections, timeouts and thrown errors cannot leak into output", async t => {
  const { logs } = insulate(t, url => {
    if (url.includes("resend.com")) return new Response(JSON.stringify(input), { status: 422 });
    if (url.includes("website_leads")) throw new DOMException(input.goal, "TimeoutError");
    throw new Error(JSON.stringify(input));
  });
  const result = await POST(request());
  assert.equal(result.status, 503);
  assert.doesNotMatch(await result.text(), /private|555-0123|192\.0\.2/i);
  assert.deepEqual(logs.map(([item]) => item.category).sort(), ["rejected", "timeout", "unavailable"]);
  await track(request({ label: input.goal }));
  assert.equal(logs.length, 5);
});

test("an unrelated 2xx page cannot confirm a database insert", async t => {
  insulate(t, () => new Response("<html>Proxy page</html>"));
  assert.equal((await POST(request())).status, 503);
});

test("identity failure does not prevent a save with nullable foreign keys", async t => {
  const { calls } = insulate(t, url => url.includes("website_leads") ? created() : Response.error());
  const response = await POST(request());
  assert.equal(response.status, 201);
  const row = JSON.parse(calls.find(c => c.url.includes("website_leads")).body);
  assert.equal(row.visitor_id, null);
  assert.equal(row.session_id, null);
  assert.equal(row.goal, input.goal);
});

test("unchanged retries deduplicate, while edited answers produce new IDs", async t => {
  const { calls } = insulate(t, url => url.includes("resend.com") ? Response.json({ id: "receipt" }) : created());
  for (const fields of [input, input, { ...input, goal: "Updated goal" }]) {
    assert.equal((await POST(request(fields))).status, 201);
  }
  const rows = calls.filter(c => c.url.endsWith("/website_leads?on_conflict=id"));
  assert.equal(rows.length, 3);
  assert.ok(rows.every(c => c.headers.Prefer.includes("resolution=ignore-duplicates")));
  const ids = rows.map(c => JSON.parse(c.body).id);
  assert.equal(ids[0], ids[1]);
  assert.notEqual(ids[1], ids[2]);
  const emails = calls.filter(c => c.url.includes("resend.com"));
  assert.deepEqual(emails.map(c => c.headers["Idempotency-Key"]), ids.map(id => "website-lead/" + id));
  assert.equal(emails[0].body, emails[1].body);
});

test("invalid input never contacts a provider", async t => {
  const { calls } = insulate(t);
  for (const fields of [null, {}, { ...input, email: "bad" }]) {
    assert.equal((await POST(request(fields))).status, 400);
  }
  assert.equal(calls.length, 0);
});

for (const missing of ["website_visitors", "website_sessions", null]) {
  test(`returning visitor with ${missing ? "missing " + missing : "valid tracking links"} can save without email`, async t => {
    const { calls, logs } = insulate(t, (url, options) => {
      if (options.method === "PATCH") {
        const stale = missing && url.includes(missing);
        return new Response(null, {
          status: 204, headers: { "Content-Range": stale ? "*/0" : "0-0/1" },
        });
      }
      const row = JSON.parse(options.body);
      if (missing && (row.visitor_id || row.session_id)) {
        return Response.json({ code: "23503" }, { status: 409 });
      }
      return created();
    });
    delete process.env.RESEND_API_KEY;
    const req = request();
    const visitor = crypto.randomUUID();
    const session = crypto.randomUUID();
    req.cookies.set("mmpt_vid", visitor);
    req.cookies.set("mmpt_sid", session);
    const response = await POST(req);
    assert.equal(response.status, 201);
    const patches = calls.filter(c => c.method === "PATCH");
    assert.equal(patches.length, missing === "website_visitors" ? 1 : 2);
    assert.ok(patches.every(c => c.headers.Prefer.includes("count=exact")));
    const writes = calls.filter(c => c.url.includes("website_leads"));
    assert.equal(writes.length, 1);
    const row = JSON.parse(writes[0].body);
    assert.equal(row.visitor_id, missing ? null : visitor);
    assert.equal(row.session_id, missing ? null : session);
    assert.equal(row.goal, input.goal);
    assert.equal(response.headers.has("set-cookie"), !missing);
    assert.equal(logs.find(([x]) => x.subsystem === "lead_identity")[0].outcome,
      missing ? "failed" : "supabase");
  });
}
