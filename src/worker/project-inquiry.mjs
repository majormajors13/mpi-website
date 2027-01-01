/* global Response, URL, TextDecoder */
const route = "/api/project-inquiry";
const productionOrigin = "https://majorproblemindustries.com";
const maxBytes = 8192;
const topics = new Set([
  "Not sure yet",
  "Website",
  "Starter website",
  "Website form repair",
  "Custom software",
  "Workflow or integration",
  "Business automation",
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

function escapeHtml(value) {
  return value.replace(
    /[&<>"']/g,
    (character) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        character
      ],
  );
}

function notification(fields) {
  const name = escapeHtml(fields.name);
  const topic = escapeHtml(fields.topic);
  const reply = escapeHtml(fields.replyTo);
  const details = escapeHtml(fields.details).replace(/\r\n|\r|\n/g, "<br>");
  const website = fields.url
    ? `<tr><th align="left" scope="row" style="padding:6px 14px 6px 0;vertical-align:top;color:#4a4160">Website</th><td style="padding:6px 0;word-break:break-word">${escapeHtml(fields.url)}</td></tr>`
    : "";
  return {
    subject: `MPI inquiry: ${fields.topic} | ${fields.name}`,
    text: [
      "MAJOR PROBLEM INDUSTRIES",
      "New project inquiry",
      "",
      `Name: ${fields.name}`,
      `Reply email: ${fields.replyTo}`,
      `Project: ${fields.topic}`,
      ...(fields.url ? [`Website: ${fields.url}`] : []),
      "",
      "What they need",
      fields.details,
      "",
      "Reply to this email to reach the person who filled out the form.",
      "Major Problem Industries | majorproblemindustries.com",
    ].join("\n"),
    html: `<!doctype html><html lang="en"><body style="margin:0;background:#f3f0f8;color:#221a31;font-family:Arial,sans-serif">
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f3f0f8"><tr><td align="center" style="padding:20px 10px">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;border:1px solid #e4dbee;background:#ffffff">
          <tr><td style="padding:24px;background:#251936;color:#ffffff">
            <p style="margin:0 0 8px;font-size:13px;font-weight:bold;color:#e0cdfc">MAJOR PROBLEM INDUSTRIES</p>
            <h1 style="margin:0;font-size:25px;line-height:1.25">New project inquiry</h1>
          </td></tr>
          <tr><td style="padding:24px;font-size:16px;line-height:1.55">
            <table width="100%" cellspacing="0" cellpadding="0" style="font-size:15px;line-height:1.45">
              <tr><th align="left" scope="row" style="padding:6px 14px 6px 0;color:#4a4160">Name</th><td style="padding:6px 0;word-break:break-word">${name}</td></tr>
              <tr><th align="left" scope="row" style="padding:6px 14px 6px 0;color:#4a4160">Project</th><td style="padding:6px 0">${topic}</td></tr>
              <tr><th align="left" scope="row" style="padding:6px 14px 6px 0;color:#4a4160">Email</th><td style="padding:6px 0;word-break:break-all">${reply}</td></tr>
              ${website}
            </table>
            <h2 style="margin:21px 0 8px;font-size:17px">What they need</h2>
            <p style="margin:0;padding:14px;background:#f5f0fb;border-left:3px solid #6c3eaa;overflow-wrap:anywhere">${details}</p>
            <p style="margin:18px 0 0;font-size:14px;color:#4a4160">Reply to this email to reach the person who filled out the form.</p>
          </td></tr>
          <tr><td style="padding:14px 24px;border-top:1px solid #e4dbee;font-size:13px;color:#4a4160">Major Problem Industries<br><a href="https://majorproblemindustries.com/" style="color:#51268b">majorproblemindustries.com</a></td></tr>
        </table>
      </td></tr></table>
    </body></html>`,
  };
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
    if (!ready) return result(503, { error: "unavailable" });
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
        ...notification(fields),
      });
      if (!sent?.messageId) return result(502, { error: "delivery" });
      return result(200, { accepted: true });
    } catch {
      // Do not log prospect details, the sending exception, or raw requests.
      return result(502, { error: "delivery" });
    }
  },
};
