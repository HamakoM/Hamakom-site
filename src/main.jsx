import React, { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import Site from "./Site";
import "@fontsource-variable/heebo";
import "@fontsource-variable/assistant";
import "@fontsource-variable/rubik";
import "@fontsource/frank-ruhl-libre/400.css";
import "./site.css";

function Canvas() {
  const [state, set] = useState(null);
  useEffect(() => {
    function receive(e) {
      if (e.origin !== location.origin || e.source !== parent) return;
      if (e.data.render) set(e.data.render);
      if (e.data.replay)
        setTimeout(() => {
          const el = document.getElementById(e.data.replay);
          if (!el) return;
          el.classList.add("replay");
          void el.offsetWidth;
          setTimeout(() => el.classList.remove("replay"), 60);
        }, 80);
      if (e.data.scroll)
        requestAnimationFrame(() =>
          document.getElementById(e.data.scroll)?.scrollIntoView({
            block: "center",
            behavior: e.data.instant ? "instant" : "smooth",
          }),
        );
    }
    addEventListener("message", receive);
    parent.postMessage({ ready: true }, location.origin);
    return () => removeEventListener("message", receive);
  }, []);
  return state ? <Site key={state.pageId} {...state} /> : null;
}
const root = createRoot(document.getElementById("root"));
if (/^\/admin\/?$/.test(location.pathname)) {
  import("./Admin").then(({ default: Admin }) => root.render(<Admin />));
} else if (location.pathname === "/canvas" && parent !== window)
  root.render(<Canvas />);
else {
  let current = "";
  async function refresh() {
    const response = await fetch("/api/site", { cache: "no-store" });
    if (!response.ok) return;
    const payload = await response.text();
    if (current !== payload) {
      current = payload;
      root.render(<Site site={JSON.parse(payload)} />);
    }
  }
  refresh();
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) refresh();
  });
  addEventListener("pageshow", (e) => {
    if (e.persisted) refresh();
  });
  setInterval(() => {
    if (!document.hidden) refresh();
  }, 30000);
}
import "./sections.css";
import "./makom.css";
