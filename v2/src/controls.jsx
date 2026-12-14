// Elementor-style controls for the editor panel: responsive values, sliders,
// four-sided spacing, segmented choices, an icon picker and a repeater.
import React, { useState } from "react";
import {
  Monitor,
  Tablet,
  Smartphone,
  Link2,
  Unlink2,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  X,
  Upload,
  AlignRight,
  AlignCenter,
  AlignLeft,
  AlignJustify,
} from "lucide-react";
import { icons } from "./icons";
import { rk } from "./styles";

export const deviceSuffix = { "100%": "", "768px": "_tablet", "390px": "_mobile" };
const deviceList = [
  ["100%", Monitor, "מחשב"],
  ["768px", Tablet, "טאבלט"],
  ["390px", Smartphone, "נייד"],
];
const alignIcons = {
  right: [AlignRight, "ימין"],
  center: [AlignCenter, "מרכז"],
  left: [AlignLeft, "שמאל"],
  justify: [AlignJustify, "מיושר לשני הצדדים"],
};
function DeviceSwitch({ device, setDevice }) {
  return (
    <span className="devicePick">
      {deviceList.map(([v, I, title]) => (
        <button
          type="button"
          key={v}
          title={"עריכה ל" + title}
          aria-label={"עריכה ל" + title}
          className={device === v ? "on" : ""}
          onClick={() => setDevice(v)}
        >
          <I size={13} />
        </button>
      ))}
    </span>
  );
}
function inherited(o, k, suffix) {
  if (suffix === "_mobile") return o[rk(k, "_tablet")] ?? o[k];
  if (suffix === "_tablet") return o[k];
  return undefined;
}
// Units, like Elementor. A plain number is stored for the field's own unit, so
// everything saved before 15.12.2026 keeps working as it was. Any other unit is
// stored with the number ("2.5vw"), so each device keeps its own unit.
export const LEN = ["px", "%", "em", "rem", "vw", "vh", "custom"];
const unitNames = { "": "—", custom: "מותאם", auto: "auto" };
function parseLen(v, base) {
  if (v === undefined || v === null || v === "") return { n: "", u: null };
  if (typeof v === "number" || /^-?(\d+\.?\d*|\.\d+)$/.test(String(v).trim()))
    return { n: +v, u: base };
  const t = String(v).trim();
  const m = t.match(/^(-?(?:\d+\.?\d*|\.\d+))(px|%|em|rem|vw|vh)$/i);
  if (m) return { n: +m[1], u: m[2].toLowerCase() };
  if (t === "auto") return { n: "", u: "auto" };
  return { n: "", u: "custom", text: t };
}
function rangeFor(u, base, min, max, step) {
  if (u === base) return [min, max, step];
  if (u === "em" || u === "rem") return [Math.min(0, min / 16), Math.max(1, Math.round((max / 16) * 10) / 10), 0.05];
  if (u === "%" || u === "vw" || u === "vh") return [min < 0 ? -100 : 0, 100, 0.5];
  if (base === "" || base === "%") return [min < 0 ? -400 : 0, base === "" ? 200 : 2400, 1];
  return [min < 0 ? Math.min(min, -400) : 0, max, 1];
}
function UnitSelect({ unit, units, onUnit }) {
  return (
    <select
      className="unitPick"
      dir="ltr"
      value={unit}
      title="יחידת מידה"
      aria-label="יחידת מידה"
      onChange={(e) => onUnit(e.target.value)}
    >
      {units.map((u) => (
        <option key={u} value={u}>
          {unitNames[u] ?? u}
        </option>
      ))}
    </select>
  );
}
function Slider({ value, placeholder, change, min = 0, max = 100, step = 1, unit, units }) {
  const base = units ? (unit ?? "px") : unit;
  const cur = units ? parseLen(value, base) : { n: value ?? "", u: base };
  const hint = units ? parseLen(placeholder, base) : { n: placeholder, u: base };
  const [picked, pick] = useState(null);
  const u = cur.u ?? picked ?? hint.u ?? base;
  const [lo, hi, st] = units ? rangeFor(u, base, min, max, step) : [min, max, step];
  const emit = (n, unitNow = u) => {
    if (n === "" || n === undefined || Number.isNaN(n)) return change(undefined);
    change(!units || unitNow === base ? n : n + unitNow);
  };
  function onUnit(next) {
    pick(next);
    if (next === "auto") return change("auto");
    if (next === "custom") return change(cur.u === "custom" ? cur.text : undefined);
    if (cur.n !== "") emit(cur.n, next);
    else if (cur.u === "auto" || cur.u === "custom") change(undefined);
  }
  const shown = cur.n;
  const unitBox = units ? (
    <UnitSelect unit={u} units={units} onUnit={onUnit} />
  ) : (
    unit && <small>{unit}</small>
  );
  if (u === "custom" || u === "auto")
    return (
      <div className="slider custom">
        <input
          dir="ltr"
          value={u === "auto" ? "auto" : (cur.text ?? "")}
          disabled={u === "auto"}
          placeholder="calc(100% - 40px)"
          aria-label="ערך מותאם"
          onChange={(e) => change(e.target.value === "" ? undefined : e.target.value)}
        />
        {unitBox}
      </div>
    );
  return (
    <div className="slider">
      <input
        type="range"
        min={lo}
        max={hi}
        step={st}
        value={shown === "" ? (hint.u === u && hint.n !== "" && hint.n !== undefined ? hint.n : lo) : shown}
        onChange={(e) => emit(+e.target.value)}
        aria-hidden="true"
        tabIndex={-1}
      />
      <input
        type="number"
        step={st}
        value={shown}
        placeholder={hint.n === undefined || hint.n === "" ? "" : String(hint.n) + (hint.u && hint.u !== u ? hint.u : "")}
        onChange={(e) => emit(e.target.value === "" ? "" : +e.target.value)}
      />
      {unitBox}
    </div>
  );
}
// Four sides. Saved as { top, right, bottom, left, unit }. Each box moves only
// the side written under it; the chain button (off by default) moves all four.
const sideKeys = ["top", "right", "bottom", "left"];
const sideNames = { top: "למעלה", right: "ימין", bottom: "למטה", left: "שמאל" };
function readSides(v) {
  if (v === undefined || v === null || v === "") return {};
  if (typeof v === "object") return v;
  const parts = String(v).split(" ");
  const o = { unit: "px" };
  sideKeys.forEach((k, i) => {
    if (parts[i] !== undefined && parts[i] !== "") o[k] = parts[i];
  });
  return o;
}
function Dims({ value, placeholder, change, units = LEN }) {
  const o = readSides(value);
  const hint = readSides(placeholder);
  const filled = sideKeys.filter((k) => o[k] !== undefined && o[k] !== "");
  const [linked, link] = useState(
    filled.length === 4 && filled.every((k) => String(o[k]) === String(o.top)),
  );
  const [picked, pick] = useState(null);
  const unit = o.unit || picked || hint.unit || "px";
  const custom = unit === "custom";
  function save(next) {
    const clean = { unit };
    for (const k of sideKeys)
      if (next[k] !== undefined && next[k] !== "") clean[k] = custom ? String(next[k]) : +next[k];
    if (next.unit) clean.unit = next.unit;
    change(sideKeys.some((k) => clean[k] !== undefined) ? clean : undefined);
  }
  function set(k, v) {
    if (linked) save({ top: v, right: v, bottom: v, left: v });
    else save({ ...o, [k]: v });
  }
  function toggle() {
    const next = !linked;
    link(next);
    const first = sideKeys.map((k) => o[k]).find((v) => v !== undefined && v !== "");
    if (next && first !== undefined) save({ top: first, right: first, bottom: first, left: first });
  }
  function onUnit(next) {
    pick(next);
    if (filled.length) save({ ...o, unit: next });
  }
  return (
    <div className="dims">
      {sideKeys.map((k) => (
        <label key={k}>
          <input
            type={custom ? "text" : "number"}
            dir="ltr"
            value={o[k] ?? ""}
            placeholder={hint[k] !== undefined ? String(hint[k]) : ""}
            aria-label={sideNames[k]}
            data-side={k}
            onChange={(e) => set(k, e.target.value)}
          />
          <small>{sideNames[k]}</small>
        </label>
      ))}
      <button
        type="button"
        className={"linkBtn " + (linked ? "on" : "")}
        title={linked ? "הצדדים מקושרים: לחיצה תפריד אותם" : "לחיצה תקשר את כל הצדדים לאותו ערך"}
        aria-label={linked ? "ביטול קישור הצדדים" : "קישור כל הצדדים"}
        aria-pressed={linked}
        onClick={toggle}
      >
        {linked ? <Link2 size={14} /> : <Unlink2 size={14} />}
      </button>
      <UnitSelect unit={unit} units={units} onUnit={onUnit} />
    </div>
  );
}
function Choose({ value, options, change }) {
  return (
    <div className="choose" role="radiogroup">
      {Object.entries(options).map(([key, text]) => {
        const I = alignIcons[key]?.[0];
        return (
          <button
            type="button"
            key={key}
            role="radio"
            aria-checked={(value ?? "") === key}
            title={text}
            className={(value ?? "") === key ? "on" : ""}
            onClick={() => change(key === "" ? undefined : key)}
          >
            {I && key ? <I size={15} /> : text}
          </button>
        );
      })}
    </div>
  );
}
export function IconPick({ value, change, allowEmpty }) {
  const [open, setOpen] = useState(false);
  const Current = icons[value]?.[0];
  return (
    <div className="iconPick">
      <button type="button" className="secondary" onClick={() => setOpen(!open)}>
        {Current ? <Current size={18} /> : null}
        {icons[value]?.[1] || (allowEmpty ? "כמו ברירת המחדל" : "בחירת אייקון")}
      </button>
      {open && (
        <div className="iconGrid">
          {allowEmpty && (
            <button type="button" title="ללא" onClick={() => (change(""), setOpen(false))}>
              <X size={16} />
            </button>
          )}
          {Object.entries(icons).map(([name, [I, label]]) => (
            <button
              type="button"
              key={name}
              title={label}
              aria-label={label}
              className={value === name ? "on" : ""}
              onClick={() => {
                change(name);
                setOpen(false);
              }}
            >
              <I size={18} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
function Repeater({ value, fields, change, itemLabel = "פריט", pick }) {
  const items = Array.isArray(value) ? value : [];
  const [open, setOpen] = useState(0);
  const update = (i, k, v) =>
    change(items.map((it, j) => (j === i ? { ...it, [k]: v } : it)));
  const move = (i, d) => {
    const next = [...items];
    const j = i + d;
    if (j < 0 || j >= next.length) return;
    [next[i], next[j]] = [next[j], next[i]];
    change(next);
    setOpen(j);
  };
  return (
    <div className="repeater">
      {items.map((it, i) => (
        <div className="repItem" key={i}>
          <div className="repHead">
            <button type="button" onClick={() => setOpen(open === i ? -1 : i)}>
              {it.title || it.text || it.network || itemLabel + " " + (i + 1)}
            </button>
            <button type="button" title="למעלה" aria-label="למעלה" onClick={() => move(i, -1)}>
              <ArrowUp size={14} />
            </button>
            <button type="button" title="למטה" aria-label="למטה" onClick={() => move(i, 1)}>
              <ArrowDown size={14} />
            </button>
            <button
              type="button"
              title="מחיקה"
              aria-label="מחיקה"
              onClick={() => change(items.filter((_, j) => j !== i))}
            >
              <Trash2 size={14} />
            </button>
          </div>
          {open === i &&
            fields.map(([k, label, type, options]) => (
              <div className="field" key={k}>
                <label>{label}</label>
                {type === "icon" ? (
                  <IconPick value={it[k]} allowEmpty change={(v) => update(i, k, v)} />
                ) : type === "area" ? (
                  <textarea rows={4} value={it[k] ?? ""} onChange={(e) => update(i, k, e.target.value)} />
                ) : options ? (
                  <select value={it[k] ?? ""} onChange={(e) => update(i, k, e.target.value)}>
                    {Object.entries(options).map(([o, t]) => (
                      <option key={o} value={o}>
                        {t}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    value={it[k] ?? ""}
                    dir={type === "url" ? "ltr" : undefined}
                    placeholder={type === "url" ? "https://… או /עמוד או #עוגן" : ""}
                    onChange={(e) => update(i, k, e.target.value)}
                  />
                )}
              </div>
            ))}
        </div>
      ))}
      <button
        type="button"
        className="secondary"
        onClick={() => {
          change([...items, Object.fromEntries(fields.map(([k]) => [k, ""]))]);
          setOpen(items.length);
        }}
      >
        <Plus size={15} />
        הוספת {itemLabel}
      </button>
    </div>
  );
}
// One control. spec: [key, label, type, options, extra]
export function Control({ spec, obj, change, device, setDevice, pick, defaults = {} }) {
  const [k, label, type = "text", options, extra = {}] = spec;
  const suffix = extra.r ? deviceSuffix[device] || "" : "";
  const key = extra.r ? rk(k, suffix) : k;
  const value = obj[key] ?? (suffix ? undefined : defaults[k] ?? extra.default);
  const placeholder = extra.r ? inherited(obj, k, suffix) : undefined;
  const set = (v) => change(key, v);
  const head = (
    <div className="ctrlHead">
      <label>{label}</label>
      {extra.r && <DeviceSwitch device={device} setDevice={setDevice} />}
    </div>
  );
  if (type === "check")
    return (
      <div className="field ctrl checkRow">
        <label className="check">
          <input type="checkbox" checked={!!(value ?? false)} onChange={(e) => set(e.target.checked)} />
          {label}
        </label>
        {extra.r && <DeviceSwitch device={device} setDevice={setDevice} />}
      </div>
    );
  let input;
  if (type === "slider")
    input = (
      <Slider
        value={value}
        placeholder={placeholder}
        change={set}
        min={extra.min}
        max={extra.max}
        step={extra.step}
        unit={extra.unit}
        units={extra.units ?? (extra.unit === "px" ? LEN : undefined)}
      />
    );
  else if (type === "dims") input = <Dims key={key} value={value} placeholder={placeholder} change={set} />;
  else if (type === "choose") input = <Choose value={value} options={options} change={set} />;
  else if (type === "icon") input = <IconPick value={value} change={set} />;
  else if (type === "repeater")
    input = <Repeater value={value} fields={extra.fields} itemLabel={extra.item} change={set} pick={pick} />;
  else if (type === "code")
    input = (
      <textarea
        className="code"
        dir="ltr"
        rows={7}
        spellCheck={false}
        value={value ?? ""}
        placeholder={extra.hint || ""}
        onChange={(e) => set(e.target.value)}
      />
    );
  else if (type === "area")
    input = <textarea rows={4} value={value ?? ""} onChange={(e) => set(e.target.value)} />;
  else if (options)
    input = (
      <select value={value ?? ""} onChange={(e) => set(e.target.value === "" ? undefined : e.target.value)}>
        {Object.entries(options).map(([o, t]) => (
          <option key={o} value={o}>
            {t}
          </option>
        ))}
      </select>
    );
  else if (type === "color")
    input = (
      <div className="row">
        <input type="color" value={/^#[0-9a-f]{6}$/i.test(value || "") ? value : "#ffffff"} onChange={(e) => set(e.target.value)} aria-label={label} />
        <input dir="ltr" value={value ?? ""} placeholder="ברירת מחדל" onChange={(e) => set(e.target.value)} aria-label={label} />
        <button type="button" className="iconBtn" title="איפוס" aria-label="איפוס" onClick={() => set(undefined)}>
          <X size={15} />
        </button>
      </div>
    );
  else if (type === "image")
    input = (
      <>
        <div className="row">
          <input dir="ltr" value={value ?? ""} placeholder="https://…" onChange={(e) => set(e.target.value)} aria-label={label} />
          <button type="button" className="iconBtn" title={"בחירה או העלאה · " + label} aria-label={"בחירה או העלאה · " + label} onClick={() => pick({ change: set, kind: "image" })}>
            <Upload size={16} />
          </button>
        </div>
        {value && (
          <button type="button" className="previewImg" onClick={() => pick({ change: set, kind: "image" })}>
            <img src={value} alt={label} />
          </button>
        )}
      </>
    );
  else
    input = (
      <input
        type={type === "number" ? "number" : "text"}
        dir={type === "url" ? "ltr" : undefined}
        value={value ?? ""}
        placeholder={placeholder ?? (type === "url" ? "https://… או /עמוד או #עוגן" : "")}
        min={extra.min}
        max={extra.max}
        onChange={(e) =>
          set(
            type === "number"
              ? e.target.value === "" || !Number.isFinite(+e.target.value)
                ? undefined
                : Math.max(extra.min ?? -Infinity, Math.min(extra.max ?? Infinity, +e.target.value))
              : e.target.value,
          )
        }
        aria-label={label}
      />
    );
  return (
    <div className="field ctrl">
      {head}
      {input}
      {extra.help && <p className="help">{extra.help}</p>}
    </div>
  );
}
export function Group({ title, children, open = false }) {
  const items = React.Children.toArray(children).filter(Boolean);
  if (!items.length) return null;
  return (
    <details className="group" open={open}>
      <summary>{title}</summary>
      <div>{items}</div>
    </details>
  );
}

// ---------- Specs ----------
const R = { r: true };
const weight = {
  "": "אוטומטי",
  100: "דק מאוד",
  200: "דק",
  300: "קל",
  400: "רגיל",
  500: "בינוני",
  600: "מודגש למחצה",
  700: "מודגש",
  800: "כבד",
};
const align = { "": "אוטומטי", right: "ימין", center: "מרכז", left: "שמאל", justify: "מיושר" };
export function typography(fontList, isWidget) {
  return [
    ["font", "פונט", "select", fontList],
    isWidget && ["size", "גודל טקסט", "slider", null, { r: true, min: 8, max: 220, unit: "px" }],
    ["weight", "משקל", "select", weight],
    isWidget && ["leading", "גובה שורה", "slider", null, { r: true, min: 0.6, max: 3, step: 0.05, unit: "", units: ["", "px", "em", "custom"] }],
    isWidget && ["spacing", "ריווח אותיות", "slider", null, { r: true, min: -5, max: 30, step: 0.5, unit: "px" }],
    ["wordSpacing", "ריווח מילים", "slider", null, { r: true, min: -5, max: 40, unit: "px" }],
    ["textTransform", "אותיות (לטקסט לועזי)", "select", { "": "ברירת מחדל", uppercase: "גדולות", lowercase: "קטנות", capitalize: "ראשונה גדולה", none: "רגיל" }],
    ["fontStyle", "סגנון", "select", { "": "ברירת מחדל", normal: "רגיל", italic: "נטוי" }],
    ["decoration", "קישוט", "select", { "": "ברירת מחדל", underline: "קו תחתון", overline: "קו עליון", "line-through": "קו חוצה", none: "ללא" }],
    ["align", "יישור", "choose", align, R],
  ].filter(Boolean);
}
export const colors = [
  ["color", "צבע טקסט", "color"],
  ["hoverColor", "צבע טקסט במעבר עכבר", "color"],
];
export function backgroundSpec(o, section) {
  return [
    ["bgType", "סוג רקע", "choose", { "": "צבע", gradient: "מעבר צבע", image: "תמונה" }],
    ["bg", o.bgType === "gradient" ? "צבע ראשון" : "צבע רקע", "color"],
    o.bgType === "gradient" && ["bg2", "צבע שני", "color"],
    o.bgType === "gradient" && ["bgGradient", "צורת המעבר", "select", { "": "קווי", radial: "עגול" }],
    o.bgType === "gradient" && o.bgGradient !== "radial" && ["bgAngle", "זווית", "slider", null, { min: 0, max: 360, unit: "°" }],
    o.bgType === "gradient" && ["bgStop1", "נקודת התחלה", "slider", null, { min: 0, max: 100, unit: "%" }],
    o.bgType === "gradient" && ["bgStop2", "נקודת סיום", "slider", null, { min: 0, max: 100, unit: "%" }],
    o.bgType === "image" && ["bgImage", "תמונת רקע", "image"],
    o.bgType === "image" && ["bgPos", "מיקום", "select", { "": "מרכז", "top center": "למעלה", "bottom center": "למטה", "center right": "ימין", "center left": "שמאל" }],
    o.bgType === "image" && ["bgSize", "גודל", "select", { "": "כיסוי מלא", contain: "התאמה", auto: "מקורי" }],
    o.bgType === "image" && ["bgRepeat", "חזרה", "select", { "": "ללא חזרה", repeat: "חזרה", "repeat-x": "אופקית", "repeat-y": "אנכית" }],
    o.bgType === "image" && ["bgFixed", "רקע קבוע בגלילה (פרלקסה)", "check"],
    ["hoverBg", "צבע רקע במעבר עכבר", "color"],
    section && ["overlay", "שכבת צבע מעל הרקע", "color"],
    section && ["overlayOpacity", "שקיפות השכבה", "slider", null, { min: 0, max: 100, unit: "%" }],
  ].filter(Boolean);
}
export const border = [
  ["borderStyle", "סוג מסגרת", "select", { "": "ללא שינוי", none: "ללא", solid: "קו רציף", dashed: "מקווקו", dotted: "נקודות", double: "כפול" }],
  ["borderWidth", "עובי המסגרת", "dims", null, R],
  ["borderColor", "צבע המסגרת", "color"],
  ["hoverBorderColor", "צבע מסגרת במעבר עכבר", "color"],
  ["radius", "עיגול פינות", "slider", null, { r: true, min: 0, max: 200, unit: "px" }],
];
export const shadows = [
  ["shColor", "צבע הצל", "color"],
  ["shX", "הזזה אופקית", "slider", null, { min: -60, max: 60, unit: "px" }],
  ["shY", "הזזה אנכית", "slider", null, { min: -60, max: 60, unit: "px" }],
  ["shBlur", "טשטוש", "slider", null, { min: 0, max: 120, unit: "px" }],
  ["shSpread", "התפשטות", "slider", null, { min: -40, max: 60, unit: "px" }],
  ["shInset", "צל פנימי", "check"],
  ["hoverShColor", "צבע הצל במעבר עכבר", "color"],
  ["tsColor", "צל לטקסט: צבע", "color"],
  ["tsX", "צל לטקסט: הזזה אופקית", "slider", null, { min: -20, max: 20, unit: "px" }],
  ["tsY", "צל לטקסט: הזזה אנכית", "slider", null, { min: -20, max: 20, unit: "px" }],
  ["tsBlur", "צל לטקסט: טשטוש", "slider", null, { min: 0, max: 40, unit: "px" }],
];
export const effects = [
  ["opacity", "שקיפות", "slider", null, { min: 0, max: 100, unit: "%" }],
  ["hoverOpacity", "שקיפות במעבר עכבר", "slider", null, { min: 0, max: 100, unit: "%" }],
  ["blur", "טשטוש", "slider", null, { min: 0, max: 20, unit: "px" }],
  ["brightness", "בהירות", "slider", null, { min: 0, max: 200, unit: "%" }],
  ["contrast", "ניגודיות", "slider", null, { min: 0, max: 200, unit: "%" }],
  ["saturate", "רוויה", "slider", null, { min: 0, max: 200, unit: "%" }],
  ["grayscale", "שחור-לבן", "slider", null, { min: 0, max: 100, unit: "%" }],
  ["hue", "גוון", "slider", null, { min: 0, max: 360, unit: "°" }],
  ["hoverBrightness", "בהירות במעבר עכבר", "slider", null, { min: 0, max: 200, unit: "%" }],
  ["hoverGrayscale", "שחור-לבן במעבר עכבר", "slider", null, { min: 0, max: 100, unit: "%" }],
  ["hoverDur", "משך המעבר (מ״ש)", "slider", null, { min: 0, max: 2000, step: 50 }],
];
export function widgetStyle(w) {
  const t = w.type;
  if (t === "button")
    return [
      "כפתור",
      [
        ["btnBg", "צבע רקע", "color"],
        ["btnColor", "צבע טקסט", "color"],
        ["btnBorder", "צבע מסגרת", "color"],
        ["btnHoverBg", "רקע במעבר עכבר", "color"],
        ["btnHoverColor", "טקסט במעבר עכבר", "color"],
        ["btnHoverBorder", "מסגרת במעבר עכבר", "color"],
        ["btnSize", "גודל טקסט", "slider", null, { r: true, min: 10, max: 60, unit: "px" }],
        ["btnPad", "ריפוד הכפתור", "dims", null, R],
        ["btnRadius", "עיגול פינות", "slider", null, { r: true, min: 0, max: 100, unit: "px" }],
        ["btnFull", "רוחב מלא", "check", null, R],
        ["btnIcon", "הצגת החץ", "check", null, { default: true }],
      ],
    ];
  if (t === "image")
    return [
      "תמונה",
      [
        ["height", "גובה", "slider", null, { r: true, min: 40, max: 1200, unit: "px" }],
        ["imgWidth", "רוחב", "slider", null, { r: true, min: 5, max: 100, unit: "%", units: LEN }],
        ["imgRatio", "יחס תמונה", "select", { "": "מקורי", "1/1": "ריבוע", "4/3": "4:3", "3/2": "3:2", "16/9": "16:9", "3/4": "לאורך 3:4", "9/16": "לאורך 9:16" }, R],
        ["imgFit", "התאמה למסגרת", "select", { "": "כיסוי", contain: "התאמה מלאה", fill: "מתיחה" }],
        ["imgRadius", "עיגול פינות התמונה", "slider", null, { min: 0, max: 400, unit: "px" }],
        ["noZoom", "ביטול הגדלה במעבר עכבר", "check"],
      ],
    ];
  if (t === "divider")
    return [
      "קו",
      [
        ["divStyle", "סוג קו", "select", { "": "רציף", dashed: "מקווקו", dotted: "נקודות", double: "כפול" }],
        ["divWeight", "עובי", "slider", null, { min: 1, max: 20, unit: "px" }],
        ["divColor", "צבע", "color"],
        ["divWidth", "רוחב", "slider", null, { r: true, min: 5, max: 100, unit: "%", units: LEN }],
        ["divAlign", "יישור", "choose", { "": "אוטומטי", right: "ימין", center: "מרכז", left: "שמאל" }, R],
      ],
    ];
  if (["icon", "iconBox", "iconList", "social", "rating"].includes(t))
    return [
      t === "rating" ? "כוכבים" : "אייקון",
      [
        ["iconSize", "גודל", "slider", null, { r: true, min: 8, max: 200, unit: "px" }],
        ["iconColor", "צבע", "color"],
        t !== "rating" && ["iconBg", "צבע רקע לאייקון", "color"],
        t !== "rating" && ["iconHover", "צבע במעבר עכבר", "color"],
        ["itemGap", "מרווח", "slider", null, { r: true, min: 0, max: 80, unit: "px" }],
      ].filter(Boolean),
    ];
  if (t === "counter")
    return [
      "מספר",
      [
        ["numColor", "צבע המספר", "color"],
        ["numSize", "גודל המספר", "slider", null, { r: true, min: 12, max: 260, unit: "px" }],
      ],
    ];
  if (t === "progress")
    return [
      "פס",
      [
        ["barColor", "צבע הפס", "color"],
        ["trackColor", "צבע המסילה", "color"],
        ["barHeight", "גובה", "slider", null, { min: 2, max: 60, unit: "px" }],
      ],
    ];
  if (t === "tabs") return ["לשוניות", [["tabActive", "צבע הלשונית הפעילה", "color"]]];
  if (t === "text") return ["טקסט", [["textColumns", "מספר טורים", "slider", null, { r: true, min: 1, max: 4 }]]];
  if (t === "donationCard")
    return [
      "כרטיס התרומה",
      [
        ["cardBg", "רקע הכרטיס", "color"],
        ["cardColor", "צבע הטקסט בכרטיס", "color"],
        ["cardBorder", "צבע מסגרת הכרטיס", "color"],
        ["actionColor", "צבע הכפתור והבחירה", "color"],
        ["tint", "צבע הדגשת הסכום", "color"],
        ["artBg", "רקע צד התמונה", "color"],
        ["cardRadius", "עיגול פינות הכרטיס", "slider", null, { r: true, min: 0, max: 80, unit: "px" }],
        ["cardMax", "רוחב מרבי של הכרטיס", "slider", null, { r: true, min: 320, max: 1800, unit: "px" }],
        ["cardPad", "ריפוד אזור הטופס", "dims", null, R],
        ["titleSize", "גודל הכותרת", "slider", null, { r: true, min: 18, max: 120, unit: "px" }],
      ],
    ];
  if (t === "donation")
    return [
      "טופס התרומה",
      [
        ["actionColor", "צבע הפעולה הראשית", "color"],
        ["surface", "משטח הטופס", "color"],
        ["tint", "צבע הדגשה ובחירה", "color"],
      ],
    ];
  return null;
}
export function sectionLayout(s) {
  return [
    s.type === "hero"
      ? ["shade", "הכהיית רקע", "slider", null, { min: 0, max: 100, unit: "%" }]
      : ["padding", "ריווח אנכי", "slider", null, { r: true, min: 0, max: 400, unit: "px" }],
    s.type !== "hero" && ["gap", "מרווח בין רכיבים", "slider", null, { r: true, min: 0, max: 200, unit: "px" }],
    s.type !== "hero" && ["width", "רוחב תוכן מרבי", "slider", null, { r: true, min: 300, max: 2400, unit: "px" }],
    s.type === "giftCard" && ["band", "צבע הפס התחתון", "color"],
    s.type === "giftCard" && ["bandAt", "גובה תחילת הפס", "slider", null, { r: true, min: 0, max: 100, unit: "%" }],
    ["grid", "profiles", "carousel"].includes(s.type) && ["columns", "מספר עמודות", "slider", null, { r: true, min: 1, max: 6 }],
    ["minHeight", "גובה מינימלי", "slider", null, { r: true, min: 0, max: s.minHeightUnit === "vh" ? 100 : 1400, unit: s.minHeightUnit || "px", units: LEN }],
    ["vAlign", "יישור אנכי של התוכן", "select", { "": "אוטומטי", start: "למעלה", center: "מרכז", end: "למטה", stretch: "מתיחה" }, R],
  ].filter(Boolean);
}
export function advanced(o, isWidget) {
  return {
    spacing: [
      ["margins", "שוליים חיצוניים (margin)", "dims", null, R],
      ["paddings", "ריפוד פנימי (padding)", "dims", null, R],
      isWidget && ["inset", "ריפוד אחיד", "slider", null, { r: true, min: 0, max: 200, unit: "px" }],
    ].filter(Boolean),
    size: [
      isWidget && ["widthMode", "רוחב", "select", { "": "ברירת מחדל", full: "רוחב מלא", auto: "לפי התוכן", custom: "מותאם" }, R],
      isWidget && ["customWidth", "רוחב מותאם", "slider", null, { r: true, min: 1, max: o.widthUnit === "px" ? 1600 : 100, unit: o.widthUnit || "%", units: LEN }],
      ["maxWidth", "רוחב מרבי", "slider", null, { r: true, min: 0, max: 2400, unit: "px" }],
      isWidget && ["alignSelf", "מיקום בתוך העמודה", "select", { "": "אוטומטי", start: "ימין", center: "מרכז", end: "שמאל", stretch: "מתיחה" }, R],
      ["zIndex", "סדר שכבות (z-index)", "number"],
      ["position", "מיקום", "select", { "": "רגיל", relative: "יחסי", absolute: "מוחלט", sticky: "נצמד בגלילה" }],
      o.position && ["pos_top", "מלמעלה", "slider", null, { min: -400, max: 400, unit: "px", units: [...LEN, "auto"] }],
      o.position && ["pos_right", "מימין", "slider", null, { min: -400, max: 400, unit: "px", units: [...LEN, "auto"] }],
      o.position && ["pos_bottom", "מלמטה", "slider", null, { min: -400, max: 400, unit: "px", units: [...LEN, "auto"] }],
      o.position && ["pos_left", "משמאל", "slider", null, { min: -400, max: 400, unit: "px", units: [...LEN, "auto"] }],
    ].filter(Boolean),
    transform: [
      ["rotate", "סיבוב", "slider", null, { min: -180, max: 180, unit: "°" }],
      ["scale", "קנה מידה", "slider", null, { min: 10, max: 200, unit: "%" }],
      ["moveX", "הזזה אופקית", "slider", null, { min: -400, max: 400, unit: "px" }],
      ["moveY", "הזזה אנכית", "slider", null, { min: -400, max: 400, unit: "px" }],
      ["hoverScale", "קנה מידה במעבר עכבר", "slider", null, { min: 10, max: 200, unit: "%" }],
      ["hoverRotate", "סיבוב במעבר עכבר", "slider", null, { min: -180, max: 180, unit: "°" }],
      ["hoverY", "הזזה אנכית במעבר עכבר", "slider", null, { min: -100, max: 100, unit: "px" }],
    ],
    motion: [
      isWidget && ["motion", "אנימציית כניסה", "select", { "": "עלייה", slideDown: "ירידה", slideRight: "כניסה מימין", slideLeft: "כניסה משמאל", fade: "עמעום", zoom: "הגדלה", bounceIn: "צמיחה", flip: "היפוך", blurIn: "מטושטש לחד", none: "ללא" }],
      isWidget && ["animDur", "משך האנימציה (מ״ש)", "slider", null, { min: 100, max: 4000, step: 50 }],
      isWidget && ["delay", "עיכוב אנימציה (מ״ש)", "slider", null, { min: 0, max: 4000, step: 50 }],
      ["hoverAnim", "אנימציה במעבר עכבר", "select", { "": "ללא", grow: "הגדלה", shrink: "הקטנה", float: "ריחוף", sink: "שקיעה", rotate: "הטיה", pulse: "פעימה" }],
    ].filter(Boolean),
    responsive: [
      ["hideDesktop", "הסתרה במחשב", "check"],
      ["hideTablet", "הסתרה בטאבלט", "check"],
      ["hideMobile", "הסתרה בנייד", "check"],
    ],
    attrs: [
      isWidget && ["anchor", "מזהה לעוגן (בלי #)", "text", null, { help: "אפשר לקשר לרכיב הזה עם #המזהה" }],
      ["cssClass", "מחלקות CSS", "text"],
    ].filter(Boolean),
    css: [
      ["customCss", "CSS מותאם", "code", null, { hint: "selector { color: red; }\nselector:hover { opacity: .8; }", help: "המילה selector מתייחסת לרכיב הזה בלבד" }],
    ],
  };
}
const links = ["href", "קישור", "url"];
export function widgetContent(w) {
  switch (w.type) {
    case "donationCard":
      return [
        ["kicker", "תווית מעל הכותרת"],
        ["title", "כותרת"],
        ["text", "תיאור", "area"],
        ["src", "תמונה", "image"],
        ["alt", "טקסט חלופי לתמונה"],
        ["artShape", "צורת התמונה", "select", { arch: "בתוך קשת (כמו הלוגו)", rect: "ממלאת את הצד" }],
        ["artSide", "צד התמונה במחשב", "choose", { end: "שמאל", start: "ימין" }],
        ["artMobile", "התמונה בנייד", "select", { top: "מעל הטופס", bottom: "מתחת לטופס", hide: "מוסתרת" }],
        ["onceTitle", "כותרת תרומה חד־פעמית"],
        ["monthlyTitle", "כותרת תרומה חודשית"],
        ["monthlyFirst", "תרומה חודשית כברירת מחדל", "check"],
        ["onceCaption", "הסבר מתחת לבחירה (חד־פעמית)", "area"],
        ["monthlyCaption", "הסבר מתחת לבחירה (חודשית)", "area"],
        ["amounts", "סכומים חד־פעמיים מופרדים בפסיק"],
        ["monthlyAmounts", "סכומים חודשיים מופרדים בפסיק"],
        ["currency", "מטבע"],
        ["other", "כפתור סכום אחר"],
        ["customLabel", "תווית סכום מותאם"],
        ["impact", "מסר לכל סכום חד־פעמי, בהפרדת |", "area"],
        ["monthlyImpact", "מסר לכל סכום חודשי, בהפרדת |", "area"],
        ["genericImpact", "מסר לסכום אחר"],
        ["next", "כפתור לשלב הבא"],
        ["secure", "כיתוב מתחת לכפתור"],
        ["unconfigured", "הודעה בשלב הסיכום", "area"],
        ["back", "חזרה לבחירה"],
        [
          "badges",
          "שורת אמון מתחת לכרטיס",
          "repeater",
          null,
          {
            item: "פריט",
            fields: [
              ["icon", "אייקון", "icon"],
              ["title", "כותרת"],
              ["text", "תיאור"],
            ],
          },
        ],
      ];
    case "icon":
      return [
        ["icon", "אייקון", "icon"],
        ["view", "תצוגה", "select", { default: "רגיל", stacked: "בעיגול מלא", framed: "בעיגול עם מסגרת" }],
        links,
      ];
    case "iconBox":
      return [
        ["icon", "אייקון", "icon"],
        ["view", "תצוגת האייקון", "select", { default: "רגיל", stacked: "בעיגול מלא", framed: "בעיגול עם מסגרת" }],
        ["title", "כותרת"],
        ["text", "תיאור", "area"],
        ["iconPos", "מיקום האייקון", "choose", { top: "למעלה", start: "בצד" }],
        links,
      ];
    case "imageBox":
      return [
        ["src", "תמונה", "image"],
        ["alt", "טקסט חלופי"],
        ["title", "כותרת"],
        ["text", "תיאור", "area"],
        ["iconPos", "מיקום התמונה", "choose", { top: "למעלה", start: "בצד" }],
        links,
      ];
    case "iconList":
      return [
        ["icon", "אייקון ברירת מחדל", "icon"],
        ["items", "פריטים", "repeater", null, { item: "פריט", fields: [["text", "טקסט"], ["href", "קישור", "url"], ["icon", "אייקון לפריט", "icon"]] }],
        ["inline", "פריטים בשורה אחת", "check"],
      ];
    case "counter":
      return [
        ["start", "מספר התחלה", "number", null, { min: -999999999999999, max: 999999999999999 }],
        ["end", "מספר סיום", "number", null, { min: -999999999999999, max: 999999999999999 }],
        ["prefix", "לפני המספר"],
        ["suffix", "אחרי המספר"],
        ["title", "כותרת"],
        ["duration", "משך הספירה (מ״ש)", "slider", null, { min: 200, max: 8000, step: 100 }],
        ["separator", "הפרדת אלפים", "check", null, { default: true }],
      ];
    case "progress":
      return [
        ["title", "כותרת"],
        ["percent", "אחוז", "slider", null, { min: 0, max: 100, unit: "%" }],
        ["showPercent", "הצגת האחוז", "check", null, { default: true }],
        ["inner", "טקסט בתוך הפס"],
      ];
    case "testimonial":
      return [
        ["text", "נוסח ההמלצה", "area"],
        ["name", "שם"],
        ["role", "תפקיד"],
        ["src", "תמונה", "image"],
        ["layout", "יישור", "choose", { center: "מרכז", start: "צד" }],
      ];
    case "tabs":
      return [
        ["items", "לשוניות", "repeater", null, { item: "לשונית", fields: [["title", "כותרת"], ["text", "תוכן", "area"]] }],
        ["vertical", "לשוניות בטור", "check"],
      ];
    case "social":
      return [
        ["shape", "צורה", "select", { circle: "עיגול", square: "ריבוע", none: "ללא מסגרת" }],
        ["items", "רשתות", "repeater", null, {
          item: "רשת",
          fields: [
            ["network", "רשת", "select", { "": "בחירה", Instagram: "Instagram", Facebook: "Facebook", WhatsApp: "WhatsApp", TikTok: "TikTok", YouTube: "YouTube", LinkedIn: "LinkedIn", X: "X" }],
            ["href", "קישור", "url"],
          ],
        }],
      ];
    case "alert":
      return [
        ["tone", "סוג", "select", { info: "מידע", success: "הצלחה", warning: "שימו לב", danger: "חשוב" }],
        ["title", "כותרת"],
        ["text", "תוכן", "area"],
        ["dismiss", "כפתור סגירה", "check"],
      ];
    case "rating":
      return [
        ["value", "דירוג", "slider", null, { min: 0, max: 10, step: 0.5 }],
        ["outOf", "מתוך", "slider", null, { min: 1, max: 10 }],
        ["title", "כותרת"],
      ];
    default:
      return null;
  }
}
// All style and advanced keys, for copy, paste and reset of a design.
export const styleKeys = (() => {
  const base = [
    "color", "bg", "font", "weight", "align", "size", "mobileSize", "leading", "spacing", "inset", "radius", "delay", "motion", "padding", "gap", "width", "columns", "shade", "hideMobile",
  ];
  const fake = { bgType: "gradient", position: "relative", widthUnit: "", minHeightUnit: "" };
  const fakeImg = { bgType: "image" };
  const specs = [
    ...typography({}, true),
    ...colors,
    ...backgroundSpec(fake, true),
    ...backgroundSpec(fakeImg, true),
    ...border,
    ...shadows,
    ...effects,
    ...Object.values(advanced(fake, true)).flat(),
    ...sectionLayout({ type: "grid" }),
    ...sectionLayout({ type: "giftCard" }),
    ...["button", "image", "divider", "icon", "counter", "progress", "tabs", "text", "donation", "donationCard"].flatMap((type) => widgetStyle({ type })?.[1] || []),
  ];
  const keys = new Set(base);
  for (const [k, , , , extra] of specs) {
    keys.add(k);
    if (extra?.r) {
      keys.add(rk(k, "_tablet"));
      keys.add(rk(k, "_mobile"));
    }
  }
  for (const k of ["size", "align", "leading", "spacing", "padding", "gap", "width", "columns", "radius", "inset"]) {
    keys.add(k + "_tablet");
    keys.add(rk(k, "_mobile"));
  }
  keys.delete("anchor");
  return [...keys];
})();
