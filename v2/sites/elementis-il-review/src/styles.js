// Elementor-style styling engine.
// Every section and widget can carry style and advanced keys. Responsive keys
// use the suffixes "_tablet" and "_mobile" (the legacy mobile font size stays
// "mobileSize"). The engine turns them into one stylesheet for the page, so the
// editor preview and the public site render exactly the same rules.
export const devices = ["", "_tablet", "_mobile"];
const queries = {
  _tablet: "@media (max-width: 1024px)",
  _mobile: "@media (max-width: 767px)",
};
export const rk = (key, d) =>
  d === "_mobile" && key === "size" ? "mobileSize" : key + d;
const has = (v) => v !== undefined && v !== null && v !== "";
const num = (v) => (has(v) && !isNaN(+v) ? +v : null);
// A length value: a bare number uses the default unit (px unless stated),
// a string may carry its own unit ("2.5vw", "40%"), "auto", or a calc().
const unitRe = /^-?(\d+\.?\d*|\.\d+)(px|%|em|rem|vw|vh|svh|dvh|ch|deg)$/i;
export function len(v, unit = "px") {
  if (!has(v)) return null;
  if (typeof v === "number" || /^-?(\d+\.?\d*|\.\d+)$/.test(String(v).trim()))
    return +v + unit;
  const t = String(v).trim();
  if (unitRe.test(t)) return t.toLowerCase();
  if (t === "auto") return "auto";
  if (/^calc\([\d\s.+\-*/%a-z()]+\)$/i.test(t)) return t;
  return null;
}
const px = (v) => len(v);
const safeUrl = (u) =>
  /^(\/[^\s"'()\\]*|https:\/\/[^\s"'()\\]+)$/.test(u || "") ? u : "";
const color = (c) =>
  /^(#[0-9a-f]{3,8}|rgba?\([\d\s.,%]+\)|hsla?\([\d\s.,%deg]+\)|[a-z]{3,20}|var\(--[a-zA-Z]+\))$/i.test(
    String(c || "").trim(),
  )
    ? String(c).trim()
    : "";
// Four sides. New format: { top, right, bottom, left, unit, linked }.
// Old format (before 15.12.2026): "top right bottom left" in px, single-space
// separated, empty for a side that was not set. Both are read here.
export const sideNames = ["top", "right", "bottom", "left"];
export function readSides(v) {
  if (!has(v)) return null;
  if (typeof v === "object") return v;
  const parts = String(v).split(" ");
  const o = { unit: "px" };
  sideNames.forEach((k, i) => {
    if (has(parts[i])) o[k] = parts[i];
  });
  return o;
}
// Returns longhand declarations, only for the sides that have a value, so a
// side that was left empty keeps whatever the site already had there.
export function sides(prop, v, suffix = "") {
  const o = readSides(v);
  if (!o) return [];
  const out = [];
  const unit = o.unit && o.unit !== "custom" ? o.unit : "px";
  for (const k of sideNames) {
    const value = len(o[k], unit);
    if (value !== null) out.push(prop + "-" + k + suffix + ":" + value);
  }
  return out;
}
export const escapeId = (id) =>
  "#" +
  String(id)
    .replace(/[^\w-]/g, "")
    .replace(/^(\d)/, "\\3$1 ");
export function cleanCss(text) {
  return String(text || "")
    .replace(/<\/?style/gi, "")
    .replace(/@import[^;]*;?/gi, "")
    .replace(/expression\s*\(/gi, "");
}
export function classes(o) {
  return [
    o.cssClass ? String(o.cssClass).replace(/[^\w\s-]/g, "") : "",
    o.hideDesktop ? "hideDesktop" : "",
    o.hideTablet ? "hideTablet" : "",
    o.hoverAnim ? "hv-" + String(o.hoverAnim).replace(/\W/g, "") : "",
  ]
    .filter(Boolean)
    .join(" ");
}
function shadow(o) {
  const list = [];
  const c = color(o.shColor);
  if (c)
    list.push(
      (o.shInset ? "inset " : "") +
        [o.shX, o.shY, o.shBlur, o.shSpread].map((v) => px(v) || "0px").join(" ") +
        " " +
        c,
    );
  const ov = color(o.overlay);
  if (ov) {
    const alpha = Math.max(0, Math.min(100, num(o.overlayOpacity) ?? 50)) / 100;
    list.push("inset 0 0 0 100vmax " + mix(ov, alpha));
  }
  return list.join(", ");
}
function mix(c, alpha) {
  const hex = c.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (!hex) return c;
  let h = hex[1];
  if (h.length === 3) h = h.replace(/./g, "$&$&");
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
  return `rgba(${r},${g},${b},${alpha})`;
}
function filters(o, prefix = "") {
  const f = [];
  const v = (k) => num(o[prefix + k]);
  if (v("blur") !== null) f.push(`blur(${v("blur")}px)`);
  if (v("brightness") !== null) f.push(`brightness(${v("brightness")}%)`);
  if (v("contrast") !== null) f.push(`contrast(${v("contrast")}%)`);
  if (v("saturate") !== null) f.push(`saturate(${v("saturate")}%)`);
  if (v("grayscale") !== null) f.push(`grayscale(${v("grayscale")}%)`);
  if (v("hue") !== null) f.push(`hue-rotate(${v("hue")}deg)`);
  return f.join(" ");
}
function background(o) {
  const out = [];
  if (o.bgType === "gradient") {
    const a = color(o.bg) || "transparent",
      b = color(o.bg2) || "transparent";
    const from = num(o.bgStop1) ?? 0,
      to = num(o.bgStop2) ?? 100;
    out.push(
      "background-image:" +
        (o.bgGradient === "radial"
          ? `radial-gradient(circle at center, ${a} ${from}%, ${b} ${to}%)`
          : `linear-gradient(${num(o.bgAngle) ?? 180}deg, ${a} ${from}%, ${b} ${to}%)`),
    );
  } else if (o.bgType === "image" && safeUrl(o.bgImage)) {
    out.push(`background-image:url("${safeUrl(o.bgImage)}")`);
    out.push("background-position:" + (o.bgPos || "center center"));
    out.push("background-size:" + (o.bgSize || "cover"));
    out.push("background-repeat:" + (o.bgRepeat || "no-repeat"));
    if (o.bgFixed) out.push("background-attachment:fixed");
  }
  return out;
}
const hoverKeys = [
  "hoverColor",
  "hoverBg",
  "hoverBorderColor",
  "hoverOpacity",
  "hoverScale",
  "hoverRotate",
  "hoverY",
  "hoverBrightness",
  "hoverGrayscale",
  "hoverShColor",
];
// Declarations for one element on one device.
function declarations(o, d) {
  const g = (k) => o[rk(k, d)];
  const out = [];
  const add = (prop, v) => v !== null && v !== "" && out.push(prop + ":" + v);
  // Legacy keys whose desktop value is written inline by the site components.
  if (d) {
    if (len(g("size")) !== null) {
      add("--size", len(g("size")));
      if (d === "_mobile") add("--mob", len(g("size")));
    }
    add("line-height", len(g("leading"), ""));
    add("letter-spacing", px(g("spacing")));
    add("text-align", g("align") || null);
    add("--gap", px(g("gap")));
    add("--pad", px(g("padding")));
    add("--max", px(g("width")));
    add("--cols", num(g("columns")));
    add("border-radius", px(g("radius")));
    add("padding", px(g("inset")));
  }
  add("word-spacing", px(g("wordSpacing")));
  out.push(...sides("margin", g("margins")));
  out.push(...sides("padding", g("paddings")));
  add("max-width", px(g("maxWidth")));
  if (has(g("minHeight")))
    add("min-height", len(g("minHeight"), o.minHeightUnit || "px"));
  if (g("widthMode") === "full") add("width", "100%");
  else if (g("widthMode") === "auto") add("width", "auto");
  else if (g("widthMode") === "custom" && len(g("customWidth"), o.widthUnit || "%") !== null)
    add("width", len(g("customWidth"), o.widthUnit || "%"));
  add("justify-self", g("alignSelf") || null);
  add("column-count", num(g("textColumns")));
  out.push(...sides("border", g("borderWidth"), "-width"));
  if (d) return out;
  // Desktop-only declarations.
  add("text-transform", o.textTransform || null);
  add("font-style", o.fontStyle || null);
  add("text-decoration", o.decoration || null);
  if (color(o.tsColor))
    add(
      "text-shadow",
      [o.tsX, o.tsY, o.tsBlur].map((v) => px(v) || "0px").join(" ") +
        " " +
        color(o.tsColor),
    );
  out.push(...background(o));
  if (o.borderStyle && o.borderStyle !== "none") {
    add("border-style", o.borderStyle);
    if (!has(o.borderWidth)) add("border-width", "1px");
    add("border-color", color(o.borderColor) || "currentColor");
  } else if (o.borderStyle === "none") add("border-style", "none");
  add("box-shadow", shadow(o) || null);
  if (num(o.opacity) !== null) add("opacity", num(o.opacity) / 100);
  add("filter", filters(o) || null);
  add("z-index", num(o.zIndex));
  if (o.position) {
    add("position", o.position);
    for (const side of ["top", "right", "bottom", "left"]) {
      const v = o["pos_" + side];
      if (has(v)) add(side, len(v) ?? String(v).replace(/[^\w.%-]/g, ""));
    }
  }
  if (num(o.rotate) !== null) add("rotate", num(o.rotate) + "deg");
  // An old star rating keeps its star count in "scale"; that is not a size.
  const oldRating = o.type === "rating" && o.outOf === undefined;
  if (num(o.scale) !== null && !oldRating) add("scale", num(o.scale) / 100);
  if (len(o.moveX) !== null || len(o.moveY) !== null)
    add("translate", (px(o.moveX) || "0px") + " " + (px(o.moveY) || "0px"));
  if (num(o.animDur) !== null) add("--animDur", num(o.animDur) + "ms");
  if (hoverKeys.some((k) => has(o[k])) || o.hoverAnim) {
    const t = (num(o.hoverDur) ?? 300) + "ms";
    add(
      "transition",
      ["color", "background-color", "border-color", "box-shadow", "filter", "scale", "rotate", "translate"]
        .map((p) => p + " " + t)
        .concat([
          "opacity " + (num(o.animDur) !== null ? num(o.animDur) + "ms" : "0.95s"),
          "transform " + (num(o.animDur) !== null ? num(o.animDur) + "ms" : "1.15s") + " cubic-bezier(0.14, 0.72, 0.21, 1)",
        ])
        .join(", "),
    );
  }
  return out;
}
function hover(o) {
  const out = [];
  const add = (prop, v) => v !== null && v !== "" && out.push(prop + ":" + v);
  add("color", color(o.hoverColor) || null);
  add("background-color", color(o.hoverBg) || null);
  add("border-color", color(o.hoverBorderColor) || null);
  if (num(o.hoverOpacity) !== null) add("opacity", num(o.hoverOpacity) / 100);
  if (num(o.hoverScale) !== null) add("scale", num(o.hoverScale) / 100);
  if (num(o.hoverRotate) !== null) add("rotate", num(o.hoverRotate) + "deg");
  if (len(o.hoverY) !== null) add("translate", "0 " + len(o.hoverY));
  const f = filters(
    { brightness: o.hoverBrightness, grayscale: o.hoverGrayscale },
    "",
  );
  add("filter", f || null);
  if (color(o.hoverShColor))
    add(
      "box-shadow",
      [o.shX, o.shY, o.shBlur, o.shSpread].map((v) => px(v) || "0px").join(" ") +
        " " +
        color(o.hoverShColor),
    );
  return out;
}
// Widget-specific parts (button, divider, image, icon and the new widgets).
function parts(o, d) {
  const g = (k) => o[rk(k, d)];
  const rules = [];
  const rule = (sub, list, state = "") => list.length && rules.push([sub, state, list]);
  const L = () => [];
  if (Array.isArray(o.widgets) && /^(start|center|end|stretch)$/.test(g("vAlign") || ""))
    rule(" > .content", ["align-items:" + g("vAlign")]);
  if (o.type === "button") {
    const a = L(), h = L();
    if (!d) {
      if (color(o.btnBg)) a.push("background-color:" + color(o.btnBg));
      if (color(o.btnColor)) a.push("color:" + color(o.btnColor));
      if (color(o.btnBorder)) a.push("border:1px solid " + color(o.btnBorder));
      if (color(o.btnHoverBg)) h.push("background-color:" + color(o.btnHoverBg));
      if (color(o.btnHoverColor)) h.push("color:" + color(o.btnHoverColor));
      if (color(o.btnHoverBorder)) h.push("border-color:" + color(o.btnHoverBorder));
      if (o.btnIcon === false) rule(" .lineLink svg", ["display:none"]);
      if (o.btnBg || o.btnBorder || o.btnHoverBg)
        a.push("transition:background-color .3s, color .3s, border-color .3s");
    }
    a.push(...sides("padding", g("btnPad")));
    if (px(g("btnRadius")) !== null) a.push("border-radius:" + px(g("btnRadius")));
    if (px(g("btnSize")) !== null) a.push("font-size:" + px(g("btnSize")));
    if (g("btnFull") === true) a.push("width:100%", "justify-content:center");
    rule(" .lineLink", a);
    rule(" .lineLink", h, ":hover");
  }
  if (o.type === "divider") {
    const a = L();
    if (!d && (o.divStyle || px(o.divWeight) !== null || color(o.divColor)))
      a.push(
        "border:0",
        `border-top:${px(o.divWeight) || "1px"} ${o.divStyle || "solid"} ${color(o.divColor) || "currentColor"}`,
      );
    if (len(g("divWidth"), "%") !== null) a.push("width:" + len(g("divWidth"), "%"));
    if (g("divAlign"))
      a.push(
        { right: "margin-inline:0 auto", center: "margin-inline:auto", left: "margin-inline:auto 0" }[g("divAlign")] || "",
      );
    rule(" hr", a.filter(Boolean));
  }
  if (o.type === "image" || o.type === "imageBox" || o.type === "testimonial") {
    const a = L();
    if (d && px(g("height")) !== null && o.type === "image") a.push("height:" + px(g("height")));
    if (len(g("imgWidth"), "%") !== null) a.push("width:" + len(g("imgWidth"), "%"));
    if (!d && o.imgFit) a.push("object-fit:" + o.imgFit);
    if (has(g("imgRatio"))) a.push("aspect-ratio:" + String(g("imgRatio")).replace(/[^\d/ .]/g, ""));
    if (!d && px(o.imgRadius) !== null) a.push("border-radius:" + px(o.imgRadius));
    rule(" img", a);
    if (!d && o.noZoom) rule(":hover img", ["transform:none"]);
  }
  if (["icon", "iconBox", "iconList", "rating", "social"].includes(o.type)) {
    const a = L(), h = L();
    if (px(g("iconSize")) !== null) a.push("--icon:" + px(g("iconSize")));
    if (!d) {
      if (color(o.iconColor)) a.push("--iconColor:" + color(o.iconColor));
      if (color(o.iconBg)) a.push("--iconBg:" + color(o.iconBg));
      if (color(o.iconHover)) h.push("--iconColor:" + color(o.iconHover));
    }
    if (px(g("itemGap")) !== null) a.push("--itemGap:" + px(g("itemGap")));
    rule("", a);
    rule("", h, ":hover");
  }
  if (["progress"].includes(o.type) && !d) {
    const a = L();
    if (color(o.barColor)) a.push("--bar:" + color(o.barColor));
    if (color(o.trackColor)) a.push("--track:" + color(o.trackColor));
    if (px(o.barHeight) !== null) a.push("--barH:" + px(o.barHeight));
    rule("", a);
  }
  if (o.type === "counter" && !d) {
    const a = L();
    if (color(o.numColor)) a.push("--numColor:" + color(o.numColor));
    if (px(o.numSize) !== null) a.push("--numSize:" + px(o.numSize));
    rule("", a);
  }
  if (o.type === "counter" && d && px(g("numSize")) !== null)
    rule("", ["--numSize:" + px(g("numSize"))]);
  if (o.type === "donationCard") {
    const a = L();
    if (!d)
      for (const [k, v] of [
        ["cardBg", "--cardBg"],
        ["cardColor", "--cardColor"],
        ["cardBorder", "--cardBorder"],
        ["actionColor", "--action"],
        ["tint", "--tint"],
        ["artBg", "--artBg"],
      ])
        if (color(o[k])) a.push(v + ":" + color(o[k]));
    if (px(g("cardRadius")) !== null) a.push("--round:" + px(g("cardRadius")));
    if (px(g("cardMax")) !== null) a.push("--cardMax:" + px(g("cardMax")));
    if (px(g("titleSize")) !== null) a.push("--titleSize:" + px(g("titleSize")));
    rule("", a);
    rule(" .giftCardForm", sides("padding", g("cardPad")));
  }
  if (o.type === "giftCard") {
    const a = L();
    if (!d && color(o.band)) a.push("--band:" + color(o.band));
    if (len(g("bandAt"), "%") !== null) a.push("--bandAt:" + len(g("bandAt"), "%"));
    rule("", a);
  }
  if (o.type === "tabs" && !d) {
    const a = L();
    if (color(o.tabActive)) a.push("--tabActive:" + color(o.tabActive));
    rule("", a);
  }
  return rules;
}
function block(selector, list, important) {
  if (!list.length) return "";
  return (
    selector +
    "{" +
    list
      .map((v) => String(v).replace(/[{}<>;]/g, "") + (important ? " !important" : ""))
      .join(";") +
    "}"
  );
}
export function elementCss(o) {
  if (!o?.id) return "";
  const sel = ".website " + escapeId(o.id);
  let css = "";
  css += block(sel, declarations(o, ""), true);
  for (const [sub, state, list] of parts(o, "")) css += block(sel + state + sub, list, true);
  css += block(sel + ":hover", hover(o), true);
  for (const d of ["_tablet", "_mobile"]) {
    let inner = block(sel, declarations(o, d), true);
    for (const [sub, state, list] of parts(o, d)) inner += block(sel + state + sub, list, true);
    if (inner) css += queries[d] + "{" + inner + "}";
  }
  if (o.customCss) css += cleanCss(o.customCss).replace(/\bselector\b/g, sel);
  return css;
}
export function pageCss(site, page) {
  let css = "";
  if (site.customCss) css += cleanCss(site.customCss);
  if (page?.customCss) css += cleanCss(page.customCss);
  for (const s of page?.sections || []) {
    if (s.hidden) continue;
    css += elementCss(s);
    for (const w of s.widgets) if (!w.hidden) css += elementCss(w);
  }
  return css;
}
