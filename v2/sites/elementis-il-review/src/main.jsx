import React from "react";
import { createRoot } from "react-dom/client";
import Site from "./Site";
import "@fontsource-variable/heebo";
import "@fontsource-variable/assistant";
import "@fontsource-variable/rubik";
import "@fontsource/frank-ruhl-libre/400.css";
import "./site.css";

import "./sections.css";
import "./makom.css";
import initial from "./site.json";
const root = createRoot(document.getElementById("root"));
let revision;
let loading = false;
let timer;

async function load() {
  if (document.hidden || loading) return;
  loading = true;
  clearTimeout(timer);
  try {
    const response = await fetch("/api/site", {
      cache: "no-store",
      headers: revision ? { "If-None-Match": '"' + revision + '"' } : {},
      signal: AbortSignal.timeout(7000),
    });
    if (response.status === 304) return;
    if (!response.ok) throw new Error("Site unavailable");
    const { etag, site } = await response.json();
    if (etag && etag !== revision) {
      revision = etag;
      root.render(<Site site={site} />);
    }
  } catch {
    if (!revision) root.render(<Site site={initial} />);
  } finally {
    loading = false;
    if (!document.hidden) timer = setTimeout(load, 4000);
  }
}

load();
addEventListener("pageshow", load);
addEventListener("focus", load);
document.addEventListener("visibilitychange", load);
