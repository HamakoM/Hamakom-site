// Hamakom editor API on Netlify Functions + Netlify Blobs.
// Same routes and rules as server.js: one admin, drafts, publish, 30 revisions,
// uploads, demo inbox. Data lives in the "hamakom" blob store.
import { getStore } from "@netlify/blobs";
import { randomBytes, scryptSync, timingSafeEqual, createHash } from "node:crypto";
import seed from "./content.json" with { type: "json" };
import staticMedia from "./static-media.json" with { type: "json" };

const store = () => getStore({ name: "hamakom", consistency: "strong" });
const uploads = () => getStore({ name: "hamakom-uploads", consistency: "strong" });
// API answers are data only: no scripts, no framing, no type guessing.
const safe = {
  "cache-control": "no-store",
  "content-security-policy": "default-src 'none'; frame-ancestors 'none'",
  "x-content-type-options": "nosniff",
};
const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { ...safe, "content-type": "application/json; charset=utf-8" },
  });
const code = (status) => new Response(null, { status, headers: safe });
const hash = (pw, salt) => scryptSync(pw, salt, 64);
const sha = (v) => createHash("sha256").update(v).digest("hex");
// Attempts per minute, kept in the blob store so every function instance sees
// the same count (an in-memory count resets whenever a new instance starts).
async function throttle(key, count) {
  const now = Date.now();
  const k = "throttle/" + sha(key);
  const recent = ((await store().get(k, { type: "json" })) || []).filter((t) => t > now - 60000);
  if (recent.length >= count) return true;
  recent.push(now);
  await store().setJSON(k, recent);
}
// Removes sessions that have expired and attempt counters older than a minute.
async function sweep() {
  const now = Date.now();
  const { blobs } = await store().list({ prefix: "session/" });
  for (const b of blobs) {
    const s = await store().get(b.key, { type: "json" });
    if (!s || s.expires <= now) await store().delete(b.key);
  }
  // Unfinished uploads older than a day.
  const u = await store().list({ prefix: "upload/" });
  for (const b of u.blobs) {
    const job = await store().get(b.key, { type: "json" });
    if (!job || job.created < now - 86400000) {
      if (job) await dropParts(job.name, job.parts);
      await store().delete(b.key);
    }
  }
  const t = await store().list({ prefix: "throttle/" });
  for (const b of t.blobs) {
    const list = (await store().get(b.key, { type: "json" })) || [];
    if (!list.some((x) => x > now - 60000)) await store().delete(b.key);
  }
}
// Large files arrive in parts: one function request on Netlify carries about
// 6MB at most, so the editor sends 4MB parts and the file is kept as parts.
const PART = 4 * 1024 * 1024;
const MAX = 150 * 1024 * 1024;
const fileName = /^[a-f0-9]{32}\.[a-z0-9]+$/;
async function dropParts(name, count) {
  for (let n = 0; n < count; n++) await uploads().delete("parts/" + name + "/" + n);
}
// The first bytes of a file must match the type it claims to be.
function sniff(buf) {
  const b = new Uint8Array(buf.slice(0, 16));
  const text = (from, to) => String.fromCharCode(...b.slice(from, to));
  if (b[0] === 0x89 && text(1, 4) === "PNG") return "png";
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "jpg";
  if (text(0, 4) === "GIF8") return "gif";
  if (text(0, 4) === "RIFF" && text(8, 12) === "WEBP") return "webp";
  if (text(4, 8) === "ftyp") return /^avi[fs]$/.test(text(8, 12)) ? "avif" : "mp4";
  if (b[0] === 0x1a && b[1] === 0x45 && b[2] === 0xdf && b[3] === 0xa3) return "webm";
  if (text(0, 4) === "wOF2") return "woff2";
  if (text(0, 4) === "wOFF") return "woff";
  return null;
}
async function state() {
  const s = await store().get("state", { type: "json" });
  if (s) return s;
  const fresh = { site: seed, draft: null, version: 0 };
  await store().setJSON("state", fresh);
  return fresh;
}
async function admin() {
  let a = await store().get("admin", { type: "json" });
  const pw = process.env.ADMIN_PASSWORD;
  if (!a && pw && pw.length >= 10) {
    const salt = randomBytes(20).toString("hex");
    a = { salt, hash: hash(pw, salt).toString("hex") };
    await store().setJSON("admin", a);
  }
  return a;
}
const cookie = (req) =>
  req.headers.get("cookie")?.match(/(?:^|; *)esid=([a-f0-9]{64})/)?.[1] || "";
async function signed(req) {
  const key = cookie(req);
  if (!key) return false;
  const s = await store().get("session/" + sha(key), { type: "json" });
  return !!s && s.expires > Date.now();
}
const types = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/avif": "avif",
  "video/mp4": "mp4",
  "video/webm": "webm",
  "font/woff2": "woff2",
  "font/woff": "woff",
};

export default async (req, context) => {
  const url = new URL(req.url);
  const path = url.pathname.replace(/\/+$/, "");
  const method = req.method;
  const ip = context.ip || "x";
  if (method !== "GET" && req.headers.get("x-site") !== "editor") return code(403);

  if (method === "GET" && path === "/api/site") return json((await state()).site);
  if (method === "GET" && path === "/api/auth") {
    const a = await admin();
    return json({ signed: await signed(req), setup: false, locked: !a });
  }
  if (method === "POST" && path === "/api/login") {
    if (await throttle("login" + ip, 10)) return code(429);
    const body = await req.json().catch(() => ({}));
    const pw = body?.password;
    if (typeof pw !== "string" || pw.length < 10 || pw.length > 200) return code(400);
    const a = await admin();
    if (!a || !timingSafeEqual(hash(pw, a.salt), Buffer.from(a.hash, "hex"))) return code(401);
    const key = randomBytes(32).toString("hex"),
      ttl = 86400000;
    await store().setJSON("session/" + sha(key), { expires: Date.now() + ttl });
    await sweep().catch(() => {});
    return new Response(JSON.stringify({ ok: true }), {
      headers: {
        ...safe,
        "content-type": "application/json",
        "set-cookie": `esid=${key}; Max-Age=${ttl / 1000}; Path=/; HttpOnly; Secure; SameSite=Lax`,
      },
    });
  }
  if (method === "POST" && path === "/api/contact") {
    // Demo only: the site form never submits. Kept for parity with server.js.
    if (await throttle("contact" + ip, 8)) return code(429);
    const raw = await req.text().catch(() => "");
    if (raw.length > 5000) return code(413);
    let body = {};
    try {
      body = JSON.parse(raw);
    } catch {
      return code(400);
    }
    const { name, email, phone, topics, page, consent, message } = body || {};
    const short = (v, n) => v === undefined || v === null || (typeof v === "string" && v.length <= n);
    if (
      !consent ||
      typeof name !== "string" ||
      !name.trim() ||
      !/^\S+@\S+\.\S+$/.test(email) ||
      ![
        short(name, 120),
        short(email, 200),
        short(phone, 40),
        short(page, 200),
        short(message, 2000),
        topics === undefined || (Array.isArray(topics) ? topics.join(",").length <= 300 : short(topics, 300)),
      ].every(Boolean)
    )
      return code(400);
    // A ceiling for the demo inbox, so an open form cannot fill the store.
    const { blobs } = await store().list({ prefix: "inbox/" });
    if (blobs.length >= 500) return code(507);
    await store().setJSON("inbox/" + Date.now() + "-" + randomBytes(3).toString("hex"), { name, email, phone, topics, page, message });
    return json({ ok: true });
  }
  if (!path.startsWith("/api/") || !(await signed(req))) return code(path.startsWith("/api/") ? 401 : 404);

  if (method === "POST" && path === "/api/logout") {
    await store().delete("session/" + sha(cookie(req)));
    return new Response(JSON.stringify({ ok: true }), {
      headers: { ...safe, "content-type": "application/json", "set-cookie": "esid=; Max-Age=0; Path=/; HttpOnly; Secure; SameSite=Lax" },
    });
  }
  if (method === "GET" && path === "/api/inbox") {
    const { blobs } = await store().list({ prefix: "inbox/" });
    const rows = await Promise.all(
      blobs.map(async (b) => ({
        id: b.key.slice(6),
        created: parseInt(b.key.slice(6), 10),
        entry: await store().get(b.key, { type: "json" }),
      })),
    );
    return json(rows.sort((a, b) => b.created - a.created));
  }
  if (method === "GET" && path === "/api/draft") {
    const s = await state();
    return json({ site: s.draft || s.site, draft: !!s.draft, version: s.version });
  }
  if (method === "GET" && path === "/api/history") {
    const { blobs } = await store().list({ prefix: "rev/" });
    return json(
      blobs
        .map((b) => ({ id: b.key.slice(4), created: +b.key.slice(4) }))
        .sort((a, b) => b.created - a.created),
    );
  }
  if (method === "GET" && path.startsWith("/api/history/")) {
    const id = path.split("/").pop().replace(/\D/g, "");
    return json((await store().get("rev/" + id, { type: "json" })) ?? null);
  }
  if (method === "POST" && path === "/api/save") {
    const { site, publish, version } = await req.json().catch(() => ({}));
    const s = await state();
    if (version !== s.version) return code(409);
    if (
      !site?.pages?.some((p) => p.slug === "") ||
      !site.pages.every((p) => Array.isArray(p.sections) && p.sections.every((x) => Array.isArray(x.widgets)))
    )
      return code(400);
    if (publish) {
      await store().setJSON("rev/" + Date.now(), s.site);
      const { blobs } = await store().list({ prefix: "rev/" });
      const old = blobs.map((b) => b.key).sort().slice(0, -30);
      await Promise.all(old.map((k) => store().delete(k)));
    }
    const next = { site: publish ? site : s.site, draft: publish ? null : site, version: version + 1 };
    await store().setJSON("state", next);
    return json({ version: next.version });
  }
  if (method === "POST" && path === "/api/media") {
    const form = await req.formData().catch(() => null);
    const file = form?.get("file");
    if (!file || typeof file === "string") return code(400);
    const ext = types[file.type];
    if (!ext) return code(415);
    const data = await file.arrayBuffer();
    if (sniff(data) !== ext) return code(415);
    const name = randomBytes(16).toString("hex") + "." + ext;
    await uploads().set(name, data, { metadata: { type: file.type } });
    return json({ url: "/uploads/" + name });
  }
  if (method === "POST" && path === "/api/media/start") {
    const { type, size } = await req.json().catch(() => ({}));
    const ext = types[type];
    if (!ext) return code(415);
    if (!Number.isInteger(size) || size <= 0) return code(400);
    if (size > MAX) return code(413);
    const id = randomBytes(16).toString("hex");
    const name = randomBytes(16).toString("hex") + "." + ext;
    await store().setJSON("upload/" + id, { name, type, ext, size, parts: 0, got: 0, created: Date.now() });
    return json({ id, part: PART });
  }
  if (method === "POST" && path === "/api/media/part") {
    const id = (url.searchParams.get("id") || "").replace(/[^a-f0-9]/g, "");
    const n = Number(url.searchParams.get("n"));
    const job = id && (await store().get("upload/" + id, { type: "json" }));
    if (!job) return code(404);
    if (n !== job.parts) return code(409);
    const data = await req.arrayBuffer();
    if (!data.byteLength || data.byteLength > PART || job.got + data.byteLength > job.size) return code(413);
    if (n === 0 && sniff(data) !== job.ext) {
      await store().delete("upload/" + id);
      return code(415);
    }
    await uploads().set("parts/" + job.name + "/" + n, data);
    job.parts++;
    job.got += data.byteLength;
    await store().setJSON("upload/" + id, job);
    return json({ got: job.got });
  }
  if (method === "POST" && path === "/api/media/finish") {
    const { id } = await req.json().catch(() => ({}));
    const key = "upload/" + String(id || "").replace(/[^a-f0-9]/g, "");
    const job = await store().get(key, { type: "json" });
    if (!job) return code(404);
    if (job.got !== job.size) return code(400);
    await uploads().set(job.name, "", {
      metadata: { type: job.type, chunked: true, size: job.size, parts: job.parts, part: PART },
    });
    await store().delete(key);
    return json({ url: "/uploads/" + job.name });
  }
  if (method === "POST" && path === "/api/media/delete") {
    const { url: file } = await req.json().catch(() => ({}));
    const m = /^\/uploads\/([a-f0-9]{32}\.[a-z0-9]+)$/.exec(file || "");
    if (!m) return code(400);
    if (staticMedia.includes(file) || !(await uploads().getMetadata(m[1]))) return code(404);
    const s = await state();
    if (JSON.stringify([s.site, s.draft]).includes(file)) return code(409);
    const meta = (await uploads().getMetadata(m[1]))?.metadata;
    if (meta?.chunked) await dropParts(m[1], meta.parts);
    await uploads().delete(m[1]);
    return json({ ok: true });
  }
  if (method === "GET" && path === "/api/media") {
    const { blobs } = await uploads().list();
    return json([...blobs.filter((b) => fileName.test(b.key)).map((b) => "/uploads/" + b.key), ...staticMedia]);
  }
  if (path === "/api/source")
    return new Response("הורדת קוד המקור אינה זמינה בגרסת הסקירה הזו.", {
      status: 404,
      headers: { "content-type": "text/plain; charset=utf-8" },
    });
  return code(404);
};
export const config = { path: "/api/*" };
