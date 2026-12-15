/* עזרים משותפים להדגמות: הופעה בגלילה, מונים, מתג תרומה. */
(function () {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // הופעה בגלילה
  const rv = document.querySelectorAll(".rv");
  if ("IntersectionObserver" in window && !reduce) {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    rv.forEach((el) => io.observe(el));
  } else rv.forEach((el) => el.classList.add("in"));

  // מונים: רצים מאפס בכל כניסה מחדש לאזור, ומתאפסים ביציאה
  const fmt = (n, el) => (el.dataset.dec ? n.toFixed(+el.dataset.dec) : Math.round(n).toLocaleString("en-US"));
  const run = (el) => {
    const to = parseFloat(el.dataset.count);
    cancelAnimationFrame(el._raf);
    if (reduce) { el.textContent = fmt(to, el); return; }
    const t0 = performance.now(), dur = 1700;
    const tick = (t) => {
      const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 4);
      el.textContent = fmt(to * e, el);
      if (p < 1) el._raf = requestAnimationFrame(tick);
    };
    el._raf = requestAnimationFrame(tick);
  };
  const cs = document.querySelectorAll("[data-count]");
  if ("IntersectionObserver" in window) {
    const io2 = new IntersectionObserver((es) => es.forEach((e) => {
      const el = e.target;
      if (el.hasAttribute("data-once")) {
        // רץ פעם אחת. בכניסה חוזרת רק פעימה עדינה של האלמנט העוטף
        if (!e.isIntersecting) return;
        if (!el._done) { el._done = true; run(el); return; }
        const t = el.closest("[data-pulse], .big") || el;
        t.classList.remove("pulse"); void t.offsetWidth; t.classList.add("pulse");
        return;
      }
      if (e.isIntersecting) run(el);
      else if (!reduce) { cancelAnimationFrame(el._raf); el.textContent = fmt(0, el); }
    }), { threshold: 0.4 });
    cs.forEach((el) => io2.observe(el));
  } else cs.forEach(run);

  // אלמנטים שמופעלים בכל כניסה (class "in") ונכבים ביציאה
  document.querySelectorAll("[data-replay]").forEach((el) => {
    if (reduce || !("IntersectionObserver" in window)) { el.classList.add("in"); return; }
    new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle("in", e.isIntersecting)), { threshold: 0.35 }).observe(el);
  });

  // מתג תרומה (הדגמה בלבד, לא שולח כלום)
  document.querySelectorAll("[data-donate]").forEach((root) => {
    const tabs = root.querySelectorAll(".don-tabs button");
    const amts = root.querySelectorAll(".don-amts button");
    const cta = root.querySelector("[data-cta]");
    const note = root.querySelector(".don-note");
    const sets = { once: ["תרומה חד-פעמית", "לתרום"], month: ["הוראת קבע חודשית", "להצטרף כתורמים חודשיים"], abroad: ["תרומה מחו\"ל (JGive)", "לתרום דרך JGive"] };
    let mode = "once", amt = "250";
    const paint = () => {
      tabs.forEach((b) => b.setAttribute("aria-pressed", b.dataset.mode === mode));
      amts.forEach((b) => b.setAttribute("aria-pressed", b.dataset.amt === amt));
      if (cta) cta.firstChild.textContent = (mode === "month" ? "₪" + amt + " בחודש · " : mode === "once" ? "₪" + amt + " · " : "") + sets[mode][1] + " ";
      if (note) note.textContent = "הדגמה בלבד. הסכומים והתשלום יוגדרו מול העמותה.";
    };
    tabs.forEach((b) => b.addEventListener("click", () => { mode = b.dataset.mode; paint(); }));
    amts.forEach((b) => b.addEventListener("click", () => { amt = b.dataset.amt; paint(); }));
    paint();
  });

  // מניעת שליחת טפסי ההדגמה
  document.querySelectorAll("form[data-demo]").forEach((f) => f.addEventListener("submit", (e) => { e.preventDefault(); const b = f.querySelector("button[type=submit]"); if (b) b.textContent = "הדגמה: לא נשלח"; }));
})();
