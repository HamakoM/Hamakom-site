import express from "express";
import { publisher } from "./publish.js";
import { ZipFile } from "yazl";
import multer from "multer";
import { DatabaseSync } from "node:sqlite";
import {
  randomBytes,
  timingSafeEqual,
  scryptSync,
  createHash,
} from "node:crypto";
import {
  mkdirSync,
  readdirSync,
  renameSync,
  existsSync,
  readFileSync,
  unlinkSync,
} from "node:fs";
import { resolve } from "node:path";
import { seed } from "./src/model.js";

const data = resolve(process.env.DATA_DIR || "./data"),
  files = data + "/uploads";
mkdirSync(files, { recursive: true });
const publicPreview = publisher(data);
const db = new DatabaseSync(data + "/site.db");
db.exec(`PRAGMA journal_mode=WAL;
 CREATE TABLE IF NOT EXISTS storage (id TEXT PRIMARY KEY, value TEXT);
 CREATE TABLE IF NOT EXISTS sessions (key TEXT PRIMARY KEY, expires INTEGER);
 CREATE TABLE IF NOT EXISTS inbox (id INTEGER PRIMARY KEY, created INTEGER, entry TEXT);
 CREATE TABLE IF NOT EXISTS revisions (id INTEGER PRIMARY KEY, created INTEGER, content TEXT);`);
const get = (k) =>
  JSON.parse(
    db.prepare("SELECT value FROM storage WHERE id=?").get(k)?.value || "null",
  );
const put = (k, v) =>
  db
    .prepare("INSERT OR REPLACE INTO storage VALUES(?,?)")
    .run(k, JSON.stringify(v));
const hash = (pw, salt) => scryptSync(pw, salt, 64);
function setup(pw) {
  const salt = randomBytes(20).toString("hex");
  put("admin", { salt, hash: hash(pw, salt).toString("hex") });
}
if (!get("admin") && process.env.ADMIN_PASSWORD?.length >= 10)
  setup(process.env.ADMIN_PASSWORD);
if (!get("site"))
  put(
    "site",
    existsSync("content.json")
      ? JSON.parse(readFileSync("content.json", "utf8"))
      : seed,
  );
const api = express();
api.disable("x-powered-by");
api.use((req, res, next) => {
  res.set({
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Content-Security-Policy":
      "default-src 'self'; img-src 'self' data: blob: https:; media-src 'self' blob: https:; style-src 'self' 'unsafe-inline'; font-src 'self' data:; object-src 'none'; base-uri 'self'; frame-ancestors 'self'",
  });
  if (req.path.startsWith("/api/")) {
    res.set("Cache-Control", "no-store");
    if (req.method !== "GET" && req.get("x-site") !== "editor")
      return res.sendStatus(403);
  }
  next();
});
api.use(express.json({ limit: "3mb" }));
const token = (req) =>
  createHash("sha256")
    .update(
      req.headers.cookie?.match(/(?:^|; *)esid=([a-f0-9]{64})/)?.[1] || "",
    )
    .digest("hex");
const signed = (req) =>
  !!db
    .prepare("SELECT key FROM sessions WHERE key=? AND expires>?")
    .get(token(req), Date.now());
const allowed = process.env.ALLOW_SETUP === "1";
const limits = new Map();
function throttle(req, count) {
  const key = req.path + req.ip,
    now = Date.now();
  const recent = (limits.get(key) || []).filter((t) => t > now - 60000);
  limits.set(key, recent);
  if (recent.length >= count) return true;
  recent.push(now);
}
api.get("/api/site", (_, res) => res.json(get("site")));
api.get("/api/auth", (req, res) =>
  res.json({
    signed: signed(req),
    setup: !get("admin") && allowed,
    locked: !get("admin") && !allowed,
  }),
);
api.post("/api/login", (req, res) => {
  if (throttle(req, 10)) return res.sendStatus(429);
  const pw = req.body?.password;
  if (typeof pw !== "string" || pw.length < 10 || pw.length > 200)
    return res.sendStatus(400);
  if (!get("admin") && allowed && req.body.setup) setup(pw);
  const account = get("admin");
  if (
    !account ||
    !timingSafeEqual(hash(pw, account.salt), Buffer.from(account.hash, "hex"))
  )
    return res.sendStatus(401);
  const key = randomBytes(32).toString("hex"),
    ttl = 86400000;
  db.prepare("DELETE FROM sessions WHERE expires<?").run(Date.now());
  db.prepare("INSERT INTO sessions VALUES(?,?)").run(
    createHash("sha256").update(key).digest("hex"),
    Date.now() + ttl,
  );
  res
    .cookie("esid", key, {
      httpOnly: true,
      maxAge: ttl,
      sameSite: "lax",
      secure: req.secure || req.get("x-forwarded-proto") === "https",
    })
    .json({ ok: true });
});
api.post("/api/contact", (req, res) => {
  if (throttle(req, 8)) return res.sendStatus(429);
  const { name, email, phone, topics, page, consent, message } = req.body || {};
  if (
    !consent ||
    !name?.trim?.() ||
    !/^\S+@\S+\.\S+$/.test(email) ||
    JSON.stringify(req.body).length > 5000
  )
    return res.sendStatus(400);
  db.prepare("INSERT INTO inbox(created,entry) VALUES(?,?)").run(
    Date.now(),
    JSON.stringify({ name, email, phone, topics, page, message }),
  );
  res.json({ ok: true });
});
api.use("/api", (req, res, next) =>
  signed(req) ? next() : res.sendStatus(401),
);
api.post("/api/logout", (req, res) => {
  db.prepare("DELETE FROM sessions WHERE key=?").run(token(req));
  res.clearCookie("esid").json({ ok: true });
});
api.get("/api/inbox", (_, res) =>
  res.json(
    db
      .prepare("SELECT * FROM inbox ORDER BY id DESC")
      .all()
      .map((i) => ({ ...i, entry: JSON.parse(i.entry) })),
  ),
);
api.get("/api/draft", (_, res) =>
  res.json({
    site: get("draft") || get("site"),
    draft: !!get("draft"),
    version: get("version") || 0,
    publicUrl: publicPreview?.url,
  }),
);
api.get("/api/history", (_, res) =>
  res.json(
    db.prepare("SELECT id,created FROM revisions ORDER BY id DESC").all(),
  ),
);
api.get("/api/history/:id", (req, res) =>
  res.json(
    JSON.parse(
      db.prepare("SELECT content FROM revisions WHERE id=?").get(req.params.id)
        ?.content || "null",
    ),
  ),
);
let publishing = false;
api.post("/api/save", async (req, res) => {
  if (publishing) return res.sendStatus(423);
  const { site, publish, version } = req.body;
  if (version !== (get("version") || 0)) return res.sendStatus(409);
  if (
    !site?.pages?.some((p) => p.slug === "") ||
    !site.pages.every(
      (p) =>
        Array.isArray(p.sections) &&
        p.sections.every((s) => Array.isArray(s.widgets)),
    )
  )
    return res.sendStatus(400);
  if (publish && publicPreview) {
    publishing = true;
    try {
      await publicPreview.publish(site);
    } catch (err) {
      console.error("Preview publish failed", err.message);
      return res.sendStatus(err.message === "MEDIA_SIZE" ? 422 : 502);
    } finally {
      publishing = false;
    }
  }
  db.exec("BEGIN");
  try {
    if (publish) {
      db.prepare("INSERT INTO revisions(created,content) VALUES(?,?)").run(
        Date.now(),
        JSON.stringify(get("site")),
      );
      db.exec(
        "DELETE FROM revisions WHERE id NOT IN (SELECT id FROM revisions ORDER BY id DESC LIMIT 30)",
      );
      put("site", site);
    }
    put("draft", publish ? null : site);
    put("version", version + 1);
    db.exec("COMMIT");
    res.json({ version: version + 1 });
  } catch (e) {
    db.exec("ROLLBACK");
    throw e;
  }
});
const upload = multer({
  dest: files,
  limits: { fileSize: 150 * 1024 * 1024, files: 1 },
});
api.post("/api/media", upload.single("file"), (req, res) => {
  const f = req.file;
  if (!f) return res.sendStatus(400);
  const ext = {
    "image/png": "png",
    "image/jpeg": "jpg",
    "image/webp": "webp",
    "image/gif": "gif",
    "image/avif": "avif",
    "video/mp4": "mp4",
    "video/webm": "webm",
    "font/woff2": "woff2",
    "font/woff": "woff",
  }[f.mimetype];
  if (!ext) {
    unlinkSync(f.path);
    return res.sendStatus(415);
  }
  renameSync(f.path, f.path + "." + ext);
  res.json({ url: "/uploads/" + f.filename + "." + ext });
});
api.get("/api/media", (_, res) =>
  res.json([
    ...[
      ...readdirSync(files),
      ...(existsSync("dist/uploads") ? readdirSync("dist/uploads") : []),
    ]
      .filter((f) => f.includes("."))
      .map((f) => "/uploads/" + f),
    ...readdirSync("dist/media").map((f) => "/media/" + f),
  ]),
);
// Only export published content. Exclude credentials, leads, drafts and session state.
api.get("/api/source", (_, res) => {
  const zip = new ZipFile();
  const content = JSON.stringify(get("site"), null, 2);
  const add = (file, name = file) =>
    zip.addFile(file, name, { compress: !name.startsWith("public/") });
  for (const f of [
    "server.js",
    "publish.js",
    "package.json",
    "package-lock.json",
    "index.html",
    "README.md",
    ".gitignore",
    "public/logo.svg",
  ]) {
    if (existsSync(f)) add(f);
  }
  for (const dir of ["src", "public/media", "test"]) {
    if (existsSync(dir))
      for (const file of readdirSync(dir))
        if (/^[a-zA-Z0-9._-]+$/.test(file)) add(dir + "/" + file);
  }
  for (const f of new Set(
    content.match(/\/uploads\/[a-f0-9]{32}\.[a-z0-9]+/g) || [],
  )) {
    const path = existsSync(data + f) ? data + f : "public" + f;
    if (existsSync(path)) add(path, "public" + f);
  }
  zip.addBuffer(Buffer.from(content), "content.json");
  res.attachment("hamakom-rtl.zip");
  zip.on("error", (err) => res.destroy(err));
  zip.outputStream.pipe(res);
  zip.end();
});
api.use("/api", (_, res) => res.sendStatus(404));
api.use("/uploads", express.static(files));
api.use("/uploads", express.static("dist/uploads", { fallthrough: false }));
api.use(express.static("dist"));
api.get(/.*/, (_, res) => res.sendFile(resolve("dist/index.html")));
api.use((err, req, res, next) =>
  res.sendStatus(err.code === "LIMIT_FILE_SIZE" ? 413 : err.status || 500),
);
api.listen(Number(process.env.PORT) || 3000, "0.0.0.0", () =>
  console.log("Hamakom running"),
);
