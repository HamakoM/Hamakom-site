import { test } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdtempSync, rmSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { once } from "node:events";
import { randomBytes } from "node:crypto";
import { seed } from "../src/model.js";
test("navigation, layouts and local media", () => {
  const slugs = seed.pages.map((p) => p.slug);
  assert.equal(new Set(slugs).size, slugs.length);
  for (const p of seed.pages) {
    assert.ok(p.sections.length);
    for (const s of p.sections)
      for (const obj of [s, ...s.widgets]) {
        for (const value of Object.values(obj)) {
          if (typeof value === "string" && value.startsWith("/media/"))
            assert.ok(existsSync("public" + value), value);
        }
        if (obj.href?.startsWith("/") && !obj.href.startsWith("/media/"))
          assert.ok(slugs.includes(obj.href.slice(1).split("#")[0]));
      }
  }
});
test("access control, drafts, revisions, uploads, contacts and backup", async (t) => {
  const dir = mkdtempSync(join(tmpdir(), "elementis-test-"));
  const port = 32000 + Math.floor(Math.random() * 8000);
  const child = spawn(process.execPath, ["server.js"], {
    env: {
      ...process.env,
      DATA_DIR: dir,
      ALLOW_SETUP: "1",
      ADMIN_PASSWORD: "",
      PORT: String(port),
    },
  });
  t.after(async () => {
    if (child.exitCode === null) {
      child.kill();
      await once(child, "exit");
    }
    rmSync(dir, { recursive: true, force: true });
  });
  await Promise.race([
    once(child.stdout, "data"),
    once(child, "exit").then(() => {
      throw Error("server startup failed");
    }),
  ]);
  const base = "http://localhost:" + port + "/api/";
  let cookie = "";
  const request = (route, body) =>
    fetch(base + route, {
      method: body ? "POST" : "GET",
      headers: {
        cookie,
        "x-site": "editor",
        ...(body instanceof FormData
          ? {}
          : { "content-type": "application/json" }),
      },
      body: body instanceof FormData ? body : JSON.stringify(body),
    });
  const read = async (route) => (await request(route)).json();
  for (const path of ["source", "draft", "inbox", "history", "media"])
    assert.equal((await request(path)).status, 401);
  const r = await request("login", {
    setup: true,
    password: randomBytes(20).toString("hex"),
  });
  assert.equal(r.status, 200);
  cookie = r.headers.get("set-cookie").split(";")[0];
  const { site, version } = await read("draft");
  const orig = site.name;
  const form = new FormData();
  form.append(
    "file",
    new Blob([Buffer.from([137, 80, 78, 71])], { type: "image/png" }),
    "sample.png",
  );
  const { url } = await (await request("media", form)).json();
  assert.ok(url.startsWith("/uploads/"));
  site.logo = url;
  site.name = "שינוי תוכן";
  assert.ok((await request("save", { site, version })).ok);
  // A file whose first bytes do not match its type is refused.
  const fake = new FormData();
  fake.append("file", new Blob([Buffer.from("not a png")], { type: "image/png" }), "x.png");
  assert.equal((await request("media", fake)).status, 415);
  // Deleting: a file in use stays, an unused upload goes, site files cannot.
  const spare = new FormData();
  spare.append("file", new Blob([Buffer.from([255, 216, 255, 224])], { type: "image/jpeg" }), "y.jpg");
  const second = (await (await request("media", spare)).json()).url;
  assert.equal((await request("media/delete", { url })).status, 409);
  assert.equal((await request("media/delete", { url: second })).status, 200);
  assert.equal((await request("media/delete", { url: second })).status, 404);
  assert.equal((await request("media/delete", { url: "/media/logo.svg" })).status, 400);
  assert.ok(!(await read("media")).includes(second));
  // A file larger than one request goes up in parts and comes back whole.
  const big = Buffer.alloc(5 * 1024 * 1024 + 123, 7);
  Buffer.from([0, 0, 0, 24, 102, 116, 121, 112, 105, 115, 111, 109]).copy(big);
  assert.equal((await request("media/start", { type: "video/mp4", size: 151 * 1024 * 1024 })).status, 413);
  const job = await (await request("media/start", { type: "video/mp4", size: big.length })).json();
  for (let n = 0, at = 0; at < big.length; n++, at += job.part) {
    const r = await fetch(base + "media/part?id=" + job.id + "&n=" + n, {
      method: "POST",
      headers: { cookie, "x-site": "editor", "content-type": "application/octet-stream" },
      body: big.subarray(at, at + job.part),
    });
    assert.equal(r.status, 200);
  }
  const done = await (await request("media/finish", { id: job.id })).json();
  const back = Buffer.from(await (await fetch(base.replace("/api/", "") + done.url)).arrayBuffer());
  assert.ok(back.equals(big));
  assert.equal((await request("media/delete", { url: done.url })).status, 200);
  assert.equal((await read("site")).name, orig);
  assert.equal((await read("draft")).site.name, site.name);
  assert.equal(
    (await request("save", { site, version, publish: true })).status,
    409,
  );
  assert.ok(
    (await request("save", { site, version: version + 1, publish: true })).ok,
  );
  assert.equal((await read("site")).name, site.name);
  const [old] = await read("history");
  assert.equal((await read("history/" + old.id)).name, orig);
  assert.ok(
    (
      await request("contact", {
        name: "Test",
        email: "test@example.org",
        consent: true,
      })
    ).ok,
  );
  assert.equal((await read("inbox")).length, 1);
  const zip = await request("source");
  assert.equal(zip.status, 200);
  assert.equal(zip.headers.get("Content-Type"), "application/zip");
  await zip.body.cancel();
  await request("logout", {});
  assert.equal((await request("draft")).status, 401);
});

test("shared preview campaign precedes signup and IDs are unique per page", () => {
  const campaigns = [];
  for (const page of seed.pages) {
    const ids = new Set();
    for (const [i, s] of page.sections.entries()) {
      for (const entry of [s, ...s.widgets]) {
        assert.ok(entry.id);
        assert.ok(!ids.has(entry.id));
        ids.add(entry.id);
      }
      if (s.anchor !== "join") continue;
      const preceding = page.sections[i - 1];
      assert.equal(preceding.anchor, "donate");
      assert.equal(preceding.sync, "giving");
      const { id, ...campaign } = preceding.widgets[0];
      assert.equal(campaign.type, "donation");
      assert.equal(campaign.amounts, "280,560,840");
      campaigns.push(campaign);
    }
  }
  assert.equal(campaigns.length, seed.pages.filter(p=>p.slug!=="privacy-terms").length);
  assert.equal(campaigns[0].onceUrl,"");
  assert.equal(campaigns[0].monthlyUrl,"");
  for (const item of campaigns) assert.deepEqual(item, campaigns[0]);
});
