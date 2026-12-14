// Serves files uploaded from the editor (stored in Netlify Blobs).
// Files that ship with the site under /uploads are served statically first;
// netlify.toml sends any other /uploads address here.
// Large files are stored as 4MB parts. A function answer on Netlify is limited
// in size, so they are served by byte ranges (what video players ask for),
// at most one part per answer, and a plain request is streamed part by part.
import { getStore } from "@netlify/blobs";
const SMALL = 4 * 1024 * 1024;
export default async (req) => {
  const name = new URL(req.url).pathname.split("/").pop();
  if (!/^[a-f0-9]{32}\.[a-z0-9]+$/.test(name)) return new Response(null, { status: 404 });
  const store = getStore({ name: "hamakom-uploads", consistency: "strong" });
  const head = {
    "cache-control": "public, max-age=31536000, immutable",
    "x-content-type-options": "nosniff",
    "accept-ranges": "bytes",
  };
  const meta = (await store.getMetadata(name))?.metadata;
  if (!meta) return new Response(null, { status: 404 });
  head["content-type"] = meta.type || "application/octet-stream";
  if (!meta.chunked) {
    const r = await store.get(name, { type: "arrayBuffer" });
    if (!r) return new Response(null, { status: 404 });
    return new Response(r, { headers: head });
  }
  const { size, part } = meta;
  const piece = (n) => store.get("parts/" + name + "/" + n, { type: "arrayBuffer" });
  const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.get("range") || "");
  if (range && (range[1] !== "" || range[2] !== "")) {
    const start = range[1] === "" ? Math.max(0, size - Number(range[2])) : Number(range[1]);
    if (start >= size)
      return new Response(null, { status: 416, headers: { ...head, "content-range": "bytes */" + size } });
    let end = range[1] === "" || range[2] === "" ? size - 1 : Math.min(Number(range[2]), size - 1);
    // One part per answer at most; players ask again for the rest.
    const n = Math.floor(start / part);
    end = Math.min(end, (n + 1) * part - 1);
    const data = await piece(n);
    if (!data) return new Response(null, { status: 404 });
    const body = data.slice(start - n * part, end - n * part + 1);
    return new Response(body, {
      status: 206,
      headers: {
        ...head,
        "content-range": `bytes ${start}-${end}/${size}`,
        "content-length": String(body.byteLength),
      },
    });
  }
  if (size <= SMALL) return new Response(await piece(0), { headers: head });
  let n = 0;
  const stream = new ReadableStream({
    async pull(controller) {
      if (n >= meta.parts) return controller.close();
      const data = await piece(n++);
      if (!data) return controller.error(new Error("missing part"));
      controller.enqueue(new Uint8Array(data));
    },
  });
  return new Response(stream, { headers: { ...head, "content-length": String(size) } });
};
