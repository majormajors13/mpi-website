/* global Request, Response */
import assert from "node:assert/strict";
import { test } from "node:test";

import worker from "../../src/worker/project-inquiry.mjs";

const origin = "https://majorproblemindustries.com";
const path = "/api/project-inquiry";
const sample = {
  name: "Fictional Customer",
  email: "customer@example.com",
  topic: "Website",
  url: "https://example.com",
  details: "Please make hours easier to find.",
  websiteConfirm: "",
};
function fixture() {
  const messages = [];
  return {
    messages,
    env: {
      MPI_INQUIRY_ENABLED: "true",
      MPI_INQUIRY_FROM: "website@example.net",
      MPI_INQUIRY_TO: "owner@example.org",
      MPI_INQUIRY_RATE: { limit: async () => ({ success: true }) },
      MPI_INQUIRY_TOTAL: { limit: async () => ({ success: true }) },
      MPI_EMAIL: {
        async send(message) {
          messages.push(message);
          return { messageId: "fixture-id" };
        },
      },
      ASSETS: { fetch: async () => new Response("Existing site") },
    },
  };
}
function post(env, payload = sample, options = {}) {
  return worker.fetch(
    new Request(origin + path, {
      method: "POST",
      headers: {
        Origin: origin,
        "Content-Type": "application/json",
        ...options.headers,
      },
      body: options.raw ?? JSON.stringify(payload),
    }),
    env,
  );
}

test("assets keep serving and direct mode stays off until explicitly enabled", async () => {
  const { env, messages } = fixture();
  assert.equal(
    await (await worker.fetch(new Request(origin + "/luna/"), env)).text(),
    "Existing site",
  );
  delete env.MPI_INQUIRY_ENABLED;
  const status = await worker.fetch(new Request(origin + path), env);
  assert.equal(status.headers.get("Cache-Control"), "no-store");
  assert.deepEqual(await status.json(), { available: false });
  assert.equal((await post(env)).status, 503);
  assert.equal(messages.length, 0);
});

test("missing sender or spam protection bindings leave direct mode off", async () => {
  for (const k of [
    "MPI_INQUIRY_FROM",
    "MPI_INQUIRY_TO",
    "MPI_INQUIRY_RATE",
    "MPI_INQUIRY_TOTAL",
    "MPI_EMAIL",
  ]) {
    const { env, messages } = fixture();
    delete env[k];
    assert.deepEqual(
      await (await worker.fetch(new Request(origin + path), env)).json(),
      { available: false },
    );
    assert.equal((await post(env)).status, 503);
    assert.equal(messages.length, 0);
  }
});

test("sends only to the configured owner, with the visitor as Reply-To", async () => {
  const { env, messages } = fixture();
  assert.deepEqual(
    await (await worker.fetch(new Request(origin + path), env)).json(),
    { available: true },
  );
  const r = await post(env, {
    ...sample,
    to: "other@example.com",
    subject: "other",
  });
  assert.equal(r.status, 200);
  assert.deepEqual(await r.json(), { accepted: true });
  assert.equal(messages.length, 1);
  const [message] = messages;
  assert.equal(message.to, "owner@example.org");
  assert.equal(message.from, "website@example.net");
  assert.equal(message.replyTo, sample.email);
  assert.equal(message.subject, "MPI inquiry: Website | Fictional Customer");
  assert.ok(message.text.includes(sample.details));
});

test("rejects cross-site requests and requests to a different domain", async () => {
  const { env, messages } = fixture();
  assert.equal(
    (await post(env, sample, { headers: { Origin: "https://other.example" } }))
      .status,
    403,
  );
  assert.equal(
    (
      await worker.fetch(
        new Request("https://other.example" + path, {
          method: "POST",
          headers: { Origin: origin },
        }),
        env,
      )
    ).status,
    403,
  );
  assert.equal(messages.length, 0);
});

test("rejects empty or unsafe fields, honeypot, oversized payloads and bad MIME without sending", async () => {
  const { env, messages } = fixture();
  for (const update of [
    { email: "x@example.com\r\nBcc:y@example.com" },
    { name: "" },
    { details: " " },
    { topic: "Unknown" },
    { url: "javascript:bad" },
    { url: "https://name:secret@example.com" },
    { websiteConfirm: "bot" },
  ])
    assert.equal((await post(env, { ...sample, ...update })).status, 400);
  assert.equal(
    (await post(env, sample, { headers: { "Content-Type": "text/plain" } }))
      .status,
    415,
  );
  assert.equal((await post(env, sample, { raw: "{" })).status, 400);
  assert.equal(
    (await post(env, sample, { raw: "a".repeat(8193) })).status,
    413,
  );
  assert.equal(messages.length, 0);
});

test("rate limits, sending rejection and missing acknowledgement never show success", async () => {
  const { env, messages } = fixture();
  env.MPI_INQUIRY_RATE.limit = async () => ({ success: false });
  const rate = await post(env);
  assert.equal(rate.status, 429);
  assert.equal(rate.headers.get("Retry-After"), "60");
  env.MPI_INQUIRY_RATE.limit = async () => ({ success: true });
  env.MPI_INQUIRY_TOTAL.limit = async () => ({ success: false });
  assert.equal((await post(env)).status, 429);
  env.MPI_INQUIRY_TOTAL.limit = async () => ({ success: true });
  env.MPI_EMAIL.send = async () => {
    throw new Error("provider error");
  };
  const rejected = await post(env);
  assert.equal(rejected.status, 502);
  assert.deepEqual(await rejected.json(), { error: "delivery" });
  env.MPI_EMAIL.send = async () => ({});
  assert.equal((await post(env)).status, 502);
  assert.equal(messages.length, 0);
});

test("formats a plain-text fallback and escapes visitor input in styled emails", async () => {
  const { env, messages } = fixture();
  const fields = {
    ...sample,
    name: "Fixture & Company",
    url: "",
    details: '<img src="https://example.com" onerror="alert(1)">\nLine 2',
  };
  assert.equal((await post(env, fields)).status, 200);
  const [message] = messages;
  assert.ok(message.text.includes(fields.details));
  assert.ok(message.html.includes("Fixture &amp; Company"));
  assert.ok(message.html.includes("&lt;img src=&quot;"));
  assert.ok(message.html.includes("&gt;<br>Line 2"));
  assert.ok(!message.html.includes("<img"));
  assert.ok(
    !message.html.includes(
      'scope="row" style="padding:6px 14px 6px 0;vertical-align:top',
    ),
  );
  assert.ok(message.html.includes("Reply to this email"));
});

test("accepts the business automation inquiry topic without loosening recipient restrictions", async () => {
  const { env, messages } = fixture();
  const result = await post(env, {
    ...sample,
    topic: "Business automation",
    details: "Automate quote request intake.",
  });
  assert.equal(result.status, 200);
  assert.equal(messages.length, 1);
  assert.equal(messages[0].to, "owner@example.org");
  assert.equal(
    messages[0].subject,
    "MPI inquiry: Business automation | Fictional Customer",
  );
});

test("new service inquiry topics are delivered only to the configured owner", async () => {
  for (const topic of ["Starter website", "Website form repair"]) {
    const { env, messages } = fixture();
    const response = await post(env, { ...sample, topic });
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { accepted: true });
    assert.equal(messages.length, 1);
    assert.equal(messages[0].to, "owner@example.org");
    assert.match(messages[0].subject, new RegExp(topic));
  }
});
