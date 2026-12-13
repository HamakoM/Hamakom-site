import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { statSync, mkdirSync, renameSync, rmSync } from "node:fs";
const run = promisify(execFile);
async function compressed(data, file) {
  if (!/\.(mp4|webm)$/i.test(file) || statSync(file).size < 10 * 1024 * 1024)
    return file;
  const dir = resolve(data, "delivery");
  mkdirSync(dir, { recursive: true });
  const dest = resolve(dir, digest(readFileSync(file), "hex") + ".mp4");
  if (!existsSync(dest)) {
    const tmp = dest + "." + randomUUID() + ".mp4";
    try {
      await run(
        "ffmpeg",
        [
          "-nostdin",
          "-loglevel",
          "error",
          "-i",
          file,
          "-vf",
          "scale='min(1440,iw)':-2,fps=25",
          "-threads",
          "3",
          "-c:v",
          "libx264",
          "-preset",
          "veryfast",
          "-crf",
          "23",
          "-maxrate",
          "2100k",
          "-bufsize",
          "4200k",
          "-pix_fmt",
          "yuv420p",
          "-c:a",
          "aac",
          "-b:a",
          "96k",
          "-movflags",
          "+faststart",
          tmp,
        ],
        { timeout: 150000 },
      );
      renameSync(tmp, dest);
    } finally {
      rmSync(tmp, { force: true });
    }
  }
  return dest;
}
import { sign, createHash, randomUUID } from "node:crypto";
import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { setGlobalProxyFromEnv } from "node:http";
const host = "https://elementis-il-review.yuvalw1991.chatgpt.site";
if (process.env.HTTPS_PROXY && setGlobalProxyFromEnv) setGlobalProxyFromEnv();
const digest = (data, type = "base64") =>
  createHash("sha256").update(data).digest(type);
export function publisher(data) {
  const keyFile = resolve(data, "publish.pem");
  if (!existsSync(keyFile)) return null;
  const key = readFileSync(keyFile);
  async function send(path, base, body) {
    const tag = digest(body);
    const signature = sign(
      "sha256",
      Buffer.from([path, base, tag].join("\n")),
      { key, dsaEncoding: "ieee-p1363" },
    ).toString("base64");
    const r = await fetch(host + path, {
      redirect: "error",
      method: "POST",
      headers: {
        "Content-Type": "application/octet-stream",
        "x-base": base,
        "x-content-hash": tag,
        "x-publish": signature,
      },
      body,
      signal: AbortSignal.timeout(90000),
    });
    if (!r.ok) throw new Error("Publication error " + r.status);
    return r.json();
  }
  async function state() {
    const r = await fetch(host + "/api/site?check=" + randomUUID(), {
      signal: AbortSignal.timeout(18000),
      redirect: "error",
    });
    if (!r.ok) throw new Error("State unavailable " + r.status);
    return r.json();
  }
  return {
    url: host,
    async publish(input) {
      const before = await state();
      if (!before.etag) throw new Error("No remote version");
      const site = structuredClone(input);
      for (const p of site.pages) {
        p.sections = p.sections.filter((s) => !s.hidden);
        for (const s of p.sections) {
          s.widgets = s.widgets.filter((w) => !w.hidden);
          for (const w of s.widgets)
            if (w.type === "donation") {
              w.onceUrl = "";
              w.monthlyUrl = "";
            }
        }
      }
      if (!site.showContacts) {
        site.email = "";
        site.phone = "";
      }
      if (!site.showSocial)
        for (const f of [
          "WhatsApp",
          "Facebook",
          "Instagram",
          "TikTok",
          "YouTube",
        ])
          site[f] = "";
      const paths = new Map();
      async function find(o) {
        for (const [k, v] of Object.entries(o)) {
          if (v && typeof v === "object") {
            await find(v);
            continue;
          }
          if (
            typeof v !== "string" ||
            !/^\/(media|uploads)\/[a-zA-Z0-9_.-]+\.(?:jpg|jpeg|png|webp|gif|avif|mp4|webm|woff|woff2)$/i.test(
              v,
            )
          )
            continue;
          if (
            /^\/media\/(makom-\d+\.jpg|11\.mp4|Plinko_Fs-VF\.woff2)$/.test(v) &&
            existsSync("sites/elementis-il-review/dist/client" + v)
          )
            continue;
          if (!paths.has(v)) {
            const source =
              v.startsWith("/uploads/") && existsSync(data + v)
                ? data + v
                : "public" + v;
            const file = await compressed(data, source);
            const ext = file
              .split(".")
              .at(-1)
              .toLowerCase()
              .replace("jpeg", "jpg");
            const target =
              "/uploads/" +
              digest(readFileSync(file), "hex").slice(0, 32) +
              "." +
              ext;
            paths.set(v, { file, target });
          }
          o[k] = paths.get(v).target;
        }
      }
      await find(site);
      const old = JSON.stringify(before.site);
      for (const { file, target } of paths.values())
        if (!old.includes(target)) {
          const blob = readFileSync(file);
          if (blob.length > 48 * 1024 * 1024) throw new Error("MEDIA_SIZE");
          await send(target, "file", blob);
        }
      const revision = randomUUID();
      const receipt = await send(
        "/api/publish",
        before.etag,
        Buffer.from(JSON.stringify({ site, revision })),
      );
      const live = await state();
      if (live.revision !== revision || receipt.revision !== revision)
        throw new Error("Cannot confirm publication");
      return revision;
    },
  };
}
