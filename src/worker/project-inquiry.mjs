/* global Response, URL, TextDecoder, TextEncoder, crypto */
const route = "/api/project-inquiry";
const productionOrigin = "https://majorproblemindustries.com";
const maxBytes = 8192;
const topics = new Set([
  "Not sure yet",
  "Website",
  "Custom software",
  "Workflow or integration",
  "Something else",
]);
const email =
  /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+$/;
const controls = /[\p{Cc}]/u;

function result(status, body, headers = {}) {
  return Response.json(body, {
    status,
    headers: {
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      ...headers,
    },
  });
}

function extract(payload) {
  const value = (key, max) => {
    const item = payload?.[key];
    if (typeof item !== "string" || item.length > max)
      throw new Error("invalid");
    return item.trim();
  };
  const name = value("name", 100);
  const replyTo = value("email", 254);
  const topic = value("topic", 40);
  const url = value("url", 200);
  const details = value("details", 1000);
  const website = value("websiteConfirm", 120);
  if (
    website ||
    !name ||
    controls.test(name) ||
    !email.test(replyTo) ||
    !topics.has(topic) ||
    !details ||
    controls.test(details.replace(/[\r\n\t]/g, ""))
  )
    throw new Error("invalid");
  if (url) {
    const parsed = new URL(url);
    if (
      !["http:", "https:"].includes(parsed.protocol) ||
      parsed.username ||
      parsed.password ||
      controls.test(url)
    ) {
      throw new Error("invalid");
    }
  }
  return { name, replyTo, topic, url, details };
}

async function readLimited(request) {
  if (Number(request.headers.get("Content-Length")) > maxBytes) return null;
  if (!request.body) return "";
  const reader = request.body.getReader();
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let bytes = 0;
  let text = "";
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) return text + decoder.decode();
      bytes += value.byteLength;
      if (bytes > maxBytes) {
        await reader.cancel();
        return null;
      }
      text += decoder.decode(value, { stream: true });
    }
  } finally {
    reader.releaseLock();
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname !== route && url.pathname !== route + "/") {
      return env.ASSETS.fetch(request);
    }
    const origin = env.MPI_INQUIRY_ORIGIN || productionOrigin;
    const ready =
      env.MPI_INQUIRY_ENABLED === "true" &&
      url.origin === origin &&
      typeof env.MPI_EMAIL?.send === "function" &&
      email.test(env.MPI_INQUIRY_FROM || "") &&
      email.test(env.MPI_INQUIRY_TO || "") &&
      typeof env.MPI_INQUIRY_RATE?.limit === "function" &&
      typeof env.MPI_INQUIRY_TOTAL?.limit === "function";
    if (request.method === "GET") return result(200, { available: ready });
    if (request.method !== "POST") {
      return result(405, { error: "method" }, { Allow: "GET, POST" });
    }
    if (request.headers.get("Origin") !== origin || url.origin !== origin) {
      return result(403, { error: "origin" });
    }
    if (!ready) {
      // Temporary controlled production smoke test. Public readiness remains off.
      const key = request.headers.get("X-MPI-Delivery-Check");
      if (!env.MPI_INQUIRY_TEST_DIGEST || !key || !/^[0-9a-f]{64}$/.test(key)) {
        return result(503, { error: "unavailable" });
      }
      const hash = await crypto.subtle.digest(
        "SHA-256",
        new TextEncoder().encode(key),
      );
      const digest = Array.from(new Uint8Array(hash), (byte) =>
        byte.toString(16).padStart(2, "0"),
      ).join("");
      if (
        digest !== env.MPI_INQUIRY_TEST_DIGEST ||
        !env.MPI_EMAIL?.send ||
        !email.test(env.MPI_INQUIRY_FROM || "") ||
        !email.test(env.MPI_INQUIRY_TO || "") ||
        !env.MPI_INQUIRY_RATE?.limit ||
        !env.MPI_INQUIRY_TOTAL?.limit
      ) {
        return result(503, { error: "unavailable" });
      }
    }
    if (
      request.headers
        .get("Content-Type")
        ?.split(";")[0]
        .trim()
        .toLowerCase() !== "application/json"
    ) {
      return result(415, { error: "invalid" });
    }
    let fields;
    try {
      const body = await readLimited(request);
      if (body === null) return result(413, { error: "invalid" });
      fields = extract(JSON.parse(body));
    } catch {
      return result(400, { error: "invalid" });
    }
    try {
      const ip = request.headers.get("CF-Connecting-IP") || "unknown";
      if (
        !(await env.MPI_INQUIRY_RATE.limit({ key: `project-inquiry:${ip}` }))
          .success ||
        !(await env.MPI_INQUIRY_TOTAL.limit({ key: "project-inquiry-total" }))
          .success
      ) {
        return result(429, { error: "rate" }, { "Retry-After": "60" });
      }
      // Only the fixed, operator-configured mailbox receives mail. No auto-replies.
      const sent = await env.MPI_EMAIL.send({
        from: env.MPI_INQUIRY_FROM,
        to: env.MPI_INQUIRY_TO,
        replyTo: fields.replyTo,
        subject: "New project inquiry from the MPI website",
        text: [
          `Name: ${fields.name}`,
          `Reply email: ${fields.replyTo}`,
          `Project: ${fields.topic}`,
          ...(fields.url ? [`Website: ${fields.url}`] : []),
          "",
          fields.details,
        ].join("\n"),
      });
      if (!sent?.messageId) return result(502, { error: "delivery" });
      return result(200, { accepted: true });
    } catch {
      // Do not log prospect details, the sending exception, or raw requests.
      return result(502, { error: "delivery" });
    }
  },
};
