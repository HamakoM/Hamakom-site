import {
  groups,
  globalFields,
  themeFields,
  donationFields,
  formFields,
  globals,
  formDefaults,
} from "./fields";
import {
  Heart,
  Users,
  Newspaper,
  GalleryHorizontal,
  MapPin,
  PictureInPicture,
  BookOpen,
  Waypoints,
  Milestone,
} from "lucide-react";
import React, { useState, useEffect, useRef } from "react";
import {
  Plus,
  Layers,
  Settings2,
  PanelsTopLeft,
  PanelRightClose,
  PanelRightOpen,
  History,
  Mail,
  Monitor,
  Smartphone,
  Tablet,
  Undo2,
  Redo2,
  Eye,
  EyeOff,
  Save,
  LogOut,
  GripVertical,
  ChevronLeft,
  ChevronDown,
  ArrowUp,
  ArrowDown,
  Copy,
  Trash2,
  Image,
  Video,
  MousePointer2,
  GalleryHorizontalEnd,
  Text,
  Heading,
  Quote,
  MoveHorizontal,
  Space,
  Minus,
  Rows3,
  SquareMenu,
  FileText,
  LayoutGrid,
  PanelTop,
  Wallpaper,
  Columns2,
  Play,
  Upload,
  X,
  Check,
  Pencil,
  Download,
  Globe,
  Paintbrush,
  ExternalLink,
} from "lucide-react";
import { id, section, widget, fonts, labels, media, social } from "./model";
import "./admin.css";
const blocks = {
  donation: Heart,
  heading: Heading,
  text: Text,
  image: Image,
  video: Video,
  button: MousePointer2,
  marquee: MoveHorizontal,
  form: Mail,
  accordion: SquareMenu,
  quote: Quote,
  divider: Minus,
  space: Space,
  label: Rows3,
};
const templates = {
  fundraiser: Heart,
  places: MapPin,
  features: PictureInPicture,
  carousel: GalleryHorizontal,
  panels: Rows3,
  profiles: Users,
  posts: Newspaper,
  points: Waypoints,
  chapters: BookOpen,
  milestones: Milestone,
  statement: Text,
  wide: Image,
  signup: Mail,
  spotlight: Wallpaper,
  article: FileText,
  mission: Text,
  ecosystem: GalleryHorizontalEnd,
  commitment: PanelsTopLeft,
  grid: LayoutGrid,
  hero: Wallpaper,
  intro: PanelTop,
  split: Columns2,
  gallery: GalleryHorizontalEnd,
  slides: PanelsTopLeft,
  links: Rows3,
};
const tabs = {
  layers: [Layers, "מבנה"],
  add: [Plus, "הוספה"],
  pages: [FileText, "עמודים"],
  settings: [Settings2, "הגדרות"],
  inbox: [Mail, "פניות"],
  history: [History, "גרסאות"],
};
const clip = (u) => /\.(mp4|webm)(\?|$)/i.test(u);
const font = (u) => /\.woff2?$/i.test(u);
async function api(route, body) {
  const r = await fetch(
    "/api/" + route,
    body
      ? {
          method: "POST",
          headers: {
            "x-site": "editor",
            ...(!(body instanceof FormData) && {
              "Content-Type": "application/json",
            }),
          },
          body: body instanceof FormData ? body : JSON.stringify(body),
        }
      : {},
  );
  if (!r.ok)
    throw new Error(
      {
        401: "יש להתחבר מחדש",
        409: "נשמרו שינויים בחלון אחר. יש לרענן את העמוד",
        422: "קובץ מדיה גדול מ־48MB. יש להקטין את הקובץ ולנסות שוב.",
        423: "מתבצע פרסום בחלון אחר. אפשר לנסות שוב בעוד רגע.",
        502: "לא התקבל אישור פרסום מהקישור החיצוני. השינויים עדיין בעורך. שמרו טיוטה ונסו שוב.",
        413: "הקובץ גדול מדי",
        415: "סוג קובץ לא נתמך",
        429: "יותר מדי ניסיונות, נסו בעוד דקה",
      }[r.status] || "הפעולה נכשלה, נסו שוב",
    );
  return r.json();
}
function Icon({ I, title, onClick, active, ...props }) {
  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      className={"iconBtn " + (active ? "chosen" : "")}
      onClick={onClick}
      {...props}
    >
      <I size={17} />
    </button>
  );
}
export default function Admin() {
  const [auth, set] = useState({}),
    [err, error] = useState("");
  useEffect(() => {
    api("auth")
      .then(set)
      .catch((e) => error(e.message));
  }, []);
  async function login(e) {
    e.preventDefault();
    const f = new FormData(e.currentTarget),
      password = f.get("password");
    if (auth.setup && password !== f.get("again"))
      return error("הסיסמאות אינן תואמות");
    try {
      await api("login", { password, setup: auth.setup });
      set({ signed: true });
    } catch (e) {
      error(e.message.includes("מחדש") ? "סיסמה שגויה" : e.message);
    }
  }
  if (auth.signed) return <Editor />;
  return (
    <div className="loginPage admin">
      <form onSubmit={login}>
        <a href="/">
          <img src="/media/makom-line.svg" alt="המקום" />
        </a>
        {auth.locked ? (
          <p>יש להגדיר סיסמת מנהל בשרת לפני ההתחברות.</p>
        ) : (
          auth.signed === false && (
            <>
              <h1>{auth.setup ? "יצירת חשבון מנהל" : "כניסה לניהול האתר"}</h1>
              {auth.setup && (
                <p>
                  בכניסה הראשונה בוחרים סיסמה אישית לניהול האתר. שמרו אותה במקום
                  בטוח.
                </p>
              )}
              <label>
                סיסמת מנהל
                <input
                  type="password"
                  name="password"
                  minLength={10}
                  maxLength={200}
                  autoComplete={
                    auth.setup ? "new-password" : "current-password"
                  }
                  placeholder="לפחות 10 תווים"
                  required
                />
              </label>
              {auth.setup && (
                <label>
                  אימות סיסמה
                  <input
                    type="password"
                    name="again"
                    autoComplete="new-password"
                    required
                  />
                </label>
              )}
              <button className="primary">
                {auth.setup ? "יצירת סיסמה וכניסה לעורך" : "כניסה לעורך"}
                <ChevronLeft size={18} />
              </button>
            </>
          )
        )}
        <output>{err}</output>
        <a href="/">חזרה לאתר</a>
      </form>
    </div>
  );
}
function Library({ picker, close }) {
  const [items, set] = useState([]),
    [message, say] = useState("");
  useEffect(() => {
    api("media")
      .then(set)
      .catch((e) => say(e.message));
  }, []);
  const { kind, change } = picker;
  const valid = (u) =>
    kind === "font"
      ? font(u)
      : kind === "video"
        ? clip(u)
        : !font(u) && !clip(u) && !u.endsWith(".pdf");
  async function upload(e) {
    const file = e.target.files[0];
    if (!file) return;
    const f = new FormData();
    f.append("file", file);
    say("מעלה קובץ…");
    try {
      const { url } = await api("media", f);
      if (!valid(url)) return say("יש לבחור קובץ מהסוג המתאים");
      change(url);
      close();
    } catch (e) {
      say(e.message);
    }
  }
  return (
    <div className="scrim" onClick={close}>
      <div className="library" onClick={(e) => e.stopPropagation()}>
        <div className="row">
          <h2>ספריית מדיה</h2>
          <Icon I={X} title="סגירה" onClick={close} />
        </div>
        <label className="primary">
          <Upload size={18} />
          העלאת קובץ עד 150MB
          <input
            hidden
            type="file"
            accept={
              kind === "font"
                ? ".woff,.woff2"
                : kind === "video"
                  ? "video/mp4,video/webm"
                  : "image/jpeg,image/png,image/webp,image/gif,image/avif"
            }
            onChange={upload}
          />
        </label>
        <p>{message}</p>
        <div className="thumbs">
          {items.filter(valid).map((u) => (
            <button
              key={u}
              title={u.split("/").pop()}
              onClick={() => {
                change(u);
                close();
              }}
            >
              {clip(u) ? (
                <>
                  <video src={u + "#t=0.3"} muted preload="metadata" />
                  <Play size={17} />
                </>
              ) : font(u) ? (
                u.split("/").pop()
              ) : (
                <img loading="lazy" src={u} alt={u} />
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
function Field({
  label,
  value,
  change,
  type = "text",
  options,
  pick,
  min,
  max,
}) {
  if (type === "check")
    return (
      <label className="check">
        <input
          type="checkbox"
          checked={!!value}
          onChange={(e) => change(e.target.checked)}
        />
        {label}
      </label>
    );
  const input = {
    value: value ?? "",
    onChange: (e) =>
      change(
        type === "number"
          ? e.target.value === ""
            ? undefined
            : +e.target.value
          : e.target.value,
      ),
    "aria-label": label,
  };
  return (
    <div className="field">
      <label>{label}</label>
      {options ? (
        <select {...input}>
          {Object.entries(options).map(([key, text]) => (
            <option value={key} key={key}>
              {text}
            </option>
          ))}
        </select>
      ) : type === "area" ? (
        <textarea
          rows={Math.min(8, Math.max(3, Math.ceil((value || "").length / 32)))}
          {...input}
        />
      ) : type === "color" ? (
        <div className="row">
          <input type="color" {...input} value={value || "#ffffff"} />
          <input dir="ltr" {...input} placeholder="ברירת מחדל" />
          <Icon title="איפוס" I={X} onClick={() => change("")} />
        </div>
      ) : (
        <div className="row">
          <input
            type={pick ? "text" : type}
            min={min}
            max={max}
            dir={pick ? "ltr" : undefined}
            {...input}
            placeholder={pick ? "https://…" : ""}
          />
          {pick && (
            <Icon
              I={Upload}
              title={"בחירה או העלאה · " + label}
              onClick={() => pick({ change, kind: type })}
            />
          )}
        </div>
      )}
      {pick && value && type === "image" && (
        <button
          className="previewImg"
          onClick={() => pick({ change, kind: type })}
        >
          <img src={value} alt={label} />
        </button>
      )}
    </div>
  );
}
function Editor() {
  const [site, set] = useState(),
    [saved, saveState] = useState(),
    [publicUrl, setPublicUrl] = useState(""),
    [pid, pageId] = useState(),
    [sel, select] = useState({}),
    [tab, go] = useState("layers"),
    [preview, view] = useState(false),
    [device, size] = useState("100%"),
    [picker, pick] = useState(),
    [message, say] = useState(""),
    [busy, wait] = useState(false),
    [rows, list] = useState([]),
    [draft, mark] = useState(false),
    [collapsed, fold] = useState(false),
    [design, paint] = useState(false);
  const iframe = useRef(),
    past = useRef([]),
    future = useRef([]),
    version = useRef(0),
    last = useRef({}),
    timer = useRef();
  const page = site?.pages.find((p) => p.id === pid) || site?.pages[0],
    s = page?.sections.find((o) => o.id === sel.section),
    w = s?.widgets.find((o) => o.id === sel.widget),
    obj = w || s,
    dirty = site !== saved;
  const post = (data) =>
    iframe.current?.contentWindow.postMessage(data, location.origin);
  function toast(msg) {
    say(msg);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => say(""), 4500);
  }
  function commit(next, key) {
    if (
      !key ||
      last.current.key !== key ||
      Date.now() - last.current.time > 700
    ) {
      past.current.push(site);
      if (past.current.length > 70) past.current.shift();
    }
    last.current = { key, time: Date.now() };
    future.current = [];
    set(next);
  }
  function history(back) {
    const [a, b] = back ? [past, future] : [future, past];
    if (a.current.length) {
      b.current.push(site);
      set(a.current.pop());
      last.current = {};
    }
  }
  useEffect(() => {
    api("draft")
      .then((r) => {
        set(r.site);
        setPublicUrl(r.publicUrl || "");
        saveState(r.site);
        mark(r.draft);
        version.current = r.version;
        const anchor = new URLSearchParams(location.search).get("edit");
        if (anchor) {
          const section = r.site.pages[0].sections.find(
            (section) => section.anchor === anchor && !section.hidden,
          );
          if (section)
            focus(
              section.id,
              section.widgets.find(
                (o) => o.type === "donation" || o.type === "form",
              )?.id,
              false,
            );
        }
      })
      .catch((e) => say(e.message));
  }, []);
  useEffect(() => {
    if (!["history", "inbox"].includes(tab)) return;
    list([]);
    let active = true;
    api(tab)
      .then((r) => {
        if (active) list(r);
      })
      .catch((e) => toast(e.message));
    return () => {
      active = false;
    };
  }, [tab]);
  function render() {
    if (page)
      post({
        render: {
          site,
          pageId: page.id,
          editing: !preview,
          inside: true,
          selected: obj?.id,
        },
      });
  }
  useEffect(render, [site, page, preview, obj]);
  useEffect(() => {
    if (!obj?.id) return;
    const timer = setTimeout(
      () => post({ scroll: obj.id, instant: true }),
      180,
    );
    return () => clearTimeout(timer);
  }, [preview, device, collapsed, !!site]);
  function focus(section, widget, scroll = true) {
    select({ section, widget });
    go("edit");
    paint(false);
    fold(false);
    if (scroll) setTimeout(() => post({ scroll: widget || section }), 90);
  }
  function swap(p) {
    pageId(p.id);
    select({});
    go("layers");
  }
  function update(fn, key) {
    const next = structuredClone(site),
      p = next.pages.find((v) => v.id === page.id),
      sec = p.sections.find((v) => v.id === s?.id),
      wid = sec?.widgets.find((v) => v.id === w?.id);
    fn(p, sec, wid, next);
    commit(next, key);
  }
  function change(target, key, value) {
    update((p, sec, wid, all) => {
      const x =
        target === site ? all : target === page ? p : target === w ? wid : sec;
      x[key] = value;
      if (sec?.sync && (x === sec || x === wid) && key !== "sync") {
        for (const page of all.pages)
          for (const part of page.sections) {
            if (part === sec || part.sync !== sec.sync) continue;
            const dest =
              x === sec ? part : part.widgets[sec.widgets.indexOf(wid)];
            if (dest && dest.type === x.type) dest[key] = value;
          }
      }
    }, target.id + key);
  }
  async function save(publish) {
    if (busy) return;
    wait(true);
    try {
      const result = await api("save", {
        version: version.current,
        site,
        publish,
      });
      version.current = result.version;
      saveState(site);
      mark(!publish);
      toast(
        publish
          ? publicUrl
            ? "פורסם ואומת בקישור השיתוף"
            : "השינויים פורסמו באתר"
          : "טיוטה נשמרה בעורך בלבד. לעדכון האתר לחצו על פרסום",
      );
      if (tab === "history") list(await api("history"));
    } catch (e) {
      toast(e.message);
    } finally {
      wait(false);
    }
  }
  function arrange(action, info) {
    const sec = page.sections.find((v) => v.id === info.section);
    if (!sec) return;
    const target = sec.widgets.find((v) => v.id === info.widget) || sec;
    const isWidget = target !== sec;
    if (action === "select")
      return focus(sec.id, isWidget ? target.id : null, false);
    if (action === "add") {
      select({ section: sec.id });
      go("add");
      fold(false);
      return;
    }
    update((p) => {
      const arr = isWidget
          ? p.sections.find((x) => x.id === sec.id).widgets
          : p.sections,
        i = arr.findIndex((x) => x.id === target.id);
      if (action === "copy") {
        const copy = structuredClone(target);
        copy.id = id();
        if (!isWidget) {
          copy.sync = "";
          copy.name += " (עותק)";
          copy.anchor = "";
          copy.widgets.forEach((v) => (v.id = id()));
        }
        arr.splice(i + 1, 0, copy);
        focus(isWidget ? sec.id : copy.id, isWidget ? copy.id : null);
      } else if (action === "delete") {
        arr.splice(i, 1);
        go("layers");
        select({});
      } else if (action === "hide") arr[i].hidden = !arr[i].hidden;
      else if (action === "up" || action === "down") {
        const j = i + (action === "up" ? -1 : 1);
        if (j >= 0 && j < arr.length) arr.splice(j, 0, ...arr.splice(i, 1));
        setTimeout(() => post({ scroll: target.id }), 90);
      }
    });
  }
  function drop(move, to = {}) {
    if (!move || !page) return;
    const { type, group } = move;
    if (
      type &&
      !(
        Object.hasOwn(group === "section" ? templates : blocks, type) ||
        ["item", "slide", "card"].includes(type)
      )
    )
      return;
    const isWidget = type ? group !== "section" : !!move.widget;
    if (
      !type &&
      move.section === to.section &&
      (!isWidget || move.widget === to.widget)
    )
      return;
    const source = page.sections.find((x) => x.id === move.section);
    const item = type
      ? isWidget
        ? widget(type)
        : section(type)
      : isWidget
        ? source?.widgets.find((x) => x.id === move.widget)
        : source;
    if (!item) return;
    if (
      isWidget &&
      ["slide", "item", "card"].includes(item.type) &&
      !page.sections.find((x) => x.id === to.section)
    )
      return toast("בחרו סקשן מתאים");
    update((p) => {
      let dest = p.sections.find((x) => x.id === to.section);
      if (isWidget) {
        if (!dest) {
          dest = section("grid");
          p.sections.push(dest);
        }
        if (
          (item.type === "card" && !groups.includes(dest.type)) ||
          (item.type === "item" && dest.type !== "links") ||
          (item.type === "slide" && dest.type !== "slides")
        )
          return toast("יש להעביר לסקשן מאותו סוג");
        if (!type) {
          const from = p.sections.find((x) => x.id === source.id);
          from.widgets = from.widgets.filter((x) => x.id !== item.id);
        }
        const at = dest.widgets.findIndex((x) => x.id === to.widget);
        dest.widgets.splice(at < 0 ? dest.widgets.length : at, 0, item);
        focus(dest.id, item.id);
      } else {
        if (!type) p.sections = p.sections.filter((x) => x.id !== item.id);
        const at = p.sections.indexOf(dest);
        p.sections.splice(
          at === -1 ? p.sections.length : at + (to.after ? 1 : 0),
          0,
          item,
        );
        focus(item.id);
      }
    });
  }
  useEffect(() => {
    function receive(e) {
      if (
        e.origin !== location.origin ||
        e.source !== iframe.current?.contentWindow
      )
        return;
      const d = e.data;
      if (d.ready) {
        render();
        if (obj) setTimeout(() => post({ scroll: obj.id, instant: true }), 160);
        return;
      }
      if (d.action === "page") {
        const next = site.pages.find((p) => p.slug === d.slug);
        if (next) {
          swap(next);
          if (d.hash) setTimeout(() => post({ scroll: d.hash.slice(1) }), 120);
        }
        return;
      }
      if (preview) return;
      if (d.action === "typing") {
        update((p, sec, wid, all) => {
          const o = p.sections
            .find((x) => x.id === d.section)
            ?.widgets.find((x) => x.id === d.widget);
          if (o) {
            o.text = d.text;
            const part = p.sections.find((x) => x.id === d.section);
            if (part.sync) {
              const index = part.widgets.indexOf(o);
              for (const other of all.pages)
                for (const block of other.sections) {
                  if (
                    block.sync === part.sync &&
                    block.widgets[index]?.type === o.type
                  )
                    block.widgets[index].text = d.text;
                }
            }
          }
        }, d.widget + "text");
      } else if (d.action === "settings") {
        go("settings");
        fold(false);
      } else if (d.action === "drop") drop(d.move, d);
      else arrange(d.action, d);
    }
    function keys(e) {
      if (e.key === "Escape") {
        pick(null);
        view(false);
      }
      if (!e.ctrlKey && !e.metaKey) return;
      if (e.key === "s") {
        e.preventDefault();
        save(false);
      }
      if (["INPUT", "TEXTAREA"].includes(e.target.tagName)) return;
      if (e.key === "z") {
        e.preventDefault();
        history(!e.shiftKey);
      }
    }
    function warn(e) {
      if (dirty) {
        e.preventDefault();
        e.returnValue = true;
      }
    }
    addEventListener("message", receive);
    addEventListener("keydown", keys);
    addEventListener("beforeunload", warn);
    return () => {
      removeEventListener("message", receive);
      removeEventListener("keydown", keys);
      removeEventListener("beforeunload", warn);
    };
  });
  if (!site)
    return <div className="loginPage">{message || "טוען את העורך…"}</div>;
  const field = (t, k, label, type, options, min, max) => (
    <Field
      key={k}
      label={label}
      value={t[k] ?? (t.type === "form" ? formDefaults[k] : undefined)}
      type={type}
      options={options}
      min={min}
      max={max}
      change={(v) => change(t, k, v)}
      pick={["image", "video", "font"].includes(type) ? pick : null}
    />
  );
  const f = (...args) => field(obj, ...args),
    settings = (...args) => field(site, ...args);
  const fontList = {
    "": "ברירת מחדל",
    ...Object.fromEntries(fonts.map((v) => [v, v.replace(" Variable", "")])),
    ...(site.customFont && { Custom: "הפונט שלי" }),
  };
  function controls(o) {
    const target = { section: s.id, widget: w?.id };
    return (
      <div className="toolRow">
        {[
          ["up", ArrowUp, "למעלה"],
          ["down", ArrowDown, "למטה"],
          ["copy", Copy, "שכפול"],
          ["hide", o.hidden ? Eye : EyeOff, o.hidden ? "הצגה" : "הסתרה"],
          ["delete", Trash2, "מחיקה"],
        ].map(([action, I, title]) => (
          <Icon
            key={action}
            title={title}
            I={I}
            onClick={() => arrange(action, target)}
          />
        ))}
      </div>
    );
  }
  const drag = (info) => ({
    draggable: true,
    onDragStart: (e) => {
      e.stopPropagation();
      e.dataTransfer.setData("text/plain", JSON.stringify(info));
    },
  });
  const target = (info) => ({
    onDragOver: (e) => {
      e.preventDefault();
      e.stopPropagation();
      e.currentTarget.classList.add("hovered");
    },
    onDragLeave: (e) => e.currentTarget.classList.remove("hovered"),
    onDrop: (e) => {
      e.preventDefault();
      e.stopPropagation();
      e.currentTarget.classList.remove("hovered");
      try {
        drop(JSON.parse(e.dataTransfer.getData("text/plain")), info);
      } catch {}
    },
  });
  function layer(sec, wid) {
    const d = { section: sec.id, widget: wid?.id },
      v = wid || sec,
      I = blocks[v.type] || templates[v.type] || Image;
    return (
      <div
        className={
          "layer " +
          (wid ? "child " : "") +
          (v.hidden ? "dim " : "") +
          (obj === v ? "chosen" : "")
        }
        key={v.id}
        {...target(d)}
        {...drag(d)}
      >
        <GripVertical size={15} />
        <button onClick={() => focus(sec.id, wid?.id)}>
          <I size={16} />
          <span>{wid ? wid.title || wid.text || labels[v.type] : v.name}</span>
        </button>
        <Icon
          title={v.hidden ? "הצגה" : "הסתרה"}
          I={v.hidden ? EyeOff : Eye}
          onClick={() => arrange("hide", d)}
        />
      </div>
    );
  }
  function tools(group, types) {
    return (
      <div className="choices">
        {Object.entries(types).map(([type, I]) => (
          <button
            key={type}
            {...drag({ type, group })}
            onClick={() =>
              drop({ type, group }, { section: s?.id, after: true })
            }
          >
            <I size={22} />
            {type === "grid" ? "סקשן ריק" : labels[type]}
          </button>
        ))}
      </div>
    );
  }
  function panel() {
    if (tab === "add")
      return (
        <>
          <h3>הוספת סקשן</h3>
          {tools("section", templates)}
          <h3>וידג׳טים</h3>
          <p>
            {s
              ? "לחיצה תוסיף לסקשן ״" + s.name + "״. "
              : "לחיצה תיצור סקשן חדש. "}
            אפשר גם לגרור למיקום בעמוד.
          </p>
          {tools("widget", blocks)}
        </>
      );
    if (tab === "settings")
      return (
        <>
          <h3>הגדרות האתר</h3>
          {publicUrl && (
            <div className="publishHelp">
              <a
                className="secondary"
                href={publicUrl + "/"}
                target="_blank"
                rel="noopener noreferrer"
              >
                פתיחת הקישור לשיתוף <ExternalLink size={16} />
              </a>
              <p>
                שמירת טיוטה זמינה רק בעורך. לחיצה על פרסום מעדכנת גם את קישור
                השיתוף. טופס ההצטרפות והתרומות מיועדים להדגמה בלבד.
              </p>
            </div>
          )}
          {settings("name", "שם האתר")}
          {settings("logo", "לוגו", "image")}
          {settings("lightLogo", "לוגו לבן על רקע כהה", "image")}
          {settings("font", "פונט טקסט", "select", fontList)}
          {settings("headingFont", "פונט כותרות", "select", fontList)}
          {settings("customFont", "העלאת פונט WOFF או WOFF2", "font")}
          {settings("bg", "רקע", "color")}
          {settings("color", "טקסט", "color")}
          {settings("accent", "הדגשה", "color")}
          <details>
            <summary>צבעי המותג והרקעים</summary>
            {Object.entries(themeFields).map(([key, args]) =>
              settings(key, ...args),
            )}
          </details>
          <h3>ניווט ויצירת קשר</h3>
          {settings("join", "כפתור הצטרפות")}
          {settings("explore", "כותרת תפריט")}
          {settings("contact", "כותרת יצירת קשר")}
          {settings("email", "אימייל")}
          {settings("phone", "טלפון")}
          <details>
            <summary>ניווט, כותרת עליונה, תחתית ומעברים</summary>
            {Object.entries(globalFields).map(([key, args]) =>
              settings(key, ...args),
            )}
          </details>
          <h3>רשתות חברתיות</h3>
          {Object.keys(social).map((key) => (
            <Field
              key={key}
              label={key}
              value={site[key] ?? social[key]}
              change={(v) => change(site, key, v)}
            />
          ))}
          <a href="/api/source" className="secondary">
            <Download size={15} />
            הורדת קוד המקור והאתר שפורסם
          </a>
          <button
            className="secondary"
            onClick={async () => {
              if (!dirty || confirm("לצאת ללא שמירת השינויים?")) {
                await api("logout", {});
                location.reload();
              }
            }}
          >
            <LogOut size={16} />
            התנתקות
          </button>
        </>
      );
    if (tab === "pages")
      return (
        <>
          <h3>ניהול עמודים</h3>
          {site.pages.map((p) => (
            <div
              className={"pageRow " + (page === p ? "chosen" : "")}
              key={p.id}
            >
              <button
                onClick={() => {
                  pageId(p.id);
                  select({});
                }}
              >
                {p.name || "ללא שם"}
              </button>
              <Icon title="פתיחה בעורך" I={Pencil} onClick={() => swap(p)} />
            </div>
          ))}
          <button
            className="secondary"
            onClick={() => {
              const p = {
                id: id(),
                slug: "page-" + id().slice(0, 6),
                menu: true,
                nav: false,
                name: "עמוד חדש",
                image: media(1),
                sections: [section("hero")],
              };
              commit({ ...site, pages: [...site.pages, p] });
              pageId(p.id);
              select({});
            }}
          >
            <Plus size={16} />
            הוספת עמוד
          </button>
          <h3>פרטי העמוד</h3>
          {field(page, "name", "שם העמוד")}
          {field(page, "seoTitle", "כותרת לשונית הדפדפן")}
          {page.slug && !["privacy-terms"].includes(page.slug) && (
            <Field
              label="כתובת העמוד"
              value={page.slug}
              change={(v) => {
                v = v.toLowerCase().replace(/[^a-z0-9/-]/g, "");
                if (
                  v &&
                  ![
                    "admin",
                    "canvas",
                    "api",
                    "uploads",
                    "media",
                    "assets",
                  ].includes(v) &&
                  !site.pages.some((p) => p.slug === v)
                )
                  change(page, "slug", v);
              }}
            />
          )}
          {field(page, "menu", "הצגה בתפריט", "check")}
          {field(page, "nav", "הצגה בניווט העליון", "check")}
          {field(page, "image", "תמונה בתפריט", "image")}
          {page.slug && page.slug !== "privacy-terms" && (
            <button
              className="secondary"
              onClick={() => {
                if (confirm("למחוק את העמוד?")) {
                  commit({
                    ...site,
                    pages: site.pages.filter((p) => p !== page),
                  });
                  swap(site.pages[0]);
                }
              }}
            >
              <Trash2 size={16} />
              מחיקת עמוד
            </button>
          )}
        </>
      );
    if (tab === "inbox" || tab === "history")
      return (
        <>
          <h3>{tab === "inbox" ? "פניות מהאתר" : "שחזור גרסאות"}</h3>
          {!rows.length && (
            <p>
              {tab === "inbox"
                ? "עדיין אין פניות"
                : "כאן יופיעו גרסאות קודמות לאחר פרסום"}
            </p>
          )}
          {rows.map(({ id, created, entry: e }) => (
            <article key={id}>
              <small>{new Date(created).toLocaleString("he-IL")}</small>
              {e ? (
                <>
                  <h4>{String(e.name)}</h4>
                  <div>{String(e.email)}</div>
                  <div>{String(e.phone || "")}</div>
                  <p style={{ whiteSpace: "pre-line" }}>
                    {String(e.message || "")}
                  </p>
                  <p>{String(e.topics || "")}</p>
                  <small>{String(e.page)}</small>
                </>
              ) : (
                <button
                  className="secondary"
                  onClick={async () => {
                    const r = await api("history/" + id);
                    if (r) {
                      commit(r);
                      swap(r.pages[0]);
                      toast("הגרסה נטענה לעורך");
                    }
                  }}
                >
                  שחזור לעורך
                </button>
              )}
            </article>
          ))}
        </>
      );
    if (tab !== "edit" || !obj)
      return (
        <>
          <div className="row">
            <h3>מבנה העמוד</h3>
            <Icon
              I={Plus}
              title="הוספת רכיב"
              onClick={() => {
                select({});
                go("add");
              }}
            />
          </div>
          <p>
            לחצו לעריכה או גררו לשינוי הסדר. לחיצה כפולה על טקסט בעמוד מאפשרת
            להקליד ישירות.
          </p>
          {page.sections.map((sec) => (
            <details
              key={sec.id}
              className="tree"
              open={sec === s || (!s && sec === page.sections[0])}
            >
              <summary>
                <ChevronDown size={14} />
                {layer(sec)}
              </summary>
              {sec.widgets.map((v) => layer(sec, v))}
              <button
                className="addLine"
                onClick={() => arrange("add", { section: sec.id })}
              >
                <Plus size={14} />
                הוספת וידג׳ט
              </button>
            </details>
          ))}
          <button
            className="secondary"
            {...target({})}
            onClick={() => {
              select({});
              go("add");
            }}
          >
            <Plus size={16} />
            הוספת סקשן
          </button>
        </>
      );
    return (
      <>
        <button
          className="crumb"
          onClick={() => (w ? focus(s.id, null, false) : go("layers"))}
        >
          {w ? s.name : "מבנה העמוד"}
          <ChevronLeft size={14} />
        </button>
        <h3>עריכת {labels[obj.type]}</h3>
        {controls(obj)}
        <div className="switch">
          <button
            className={!design ? "chosen" : ""}
            onClick={() => paint(false)}
          >
            <Pencil size={15} />
            תוכן
          </button>
          <button
            className={design ? "chosen" : ""}
            onClick={() => paint(true)}
          >
            <Paintbrush size={15} />
            עיצוב
          </button>
        </div>
        {design ? (
          <>
            {f("color", "צבע טקסט", "color")}
            {f("bg", "צבע רקע", "color")}
            {f("font", "פונט", "select", fontList)}
            {f("weight", "משקל", "select", {
              "": "אוטומטי",
              100: "דק מאוד",
              200: "דק",
              300: "קל",
              400: "רגיל",
              500: "בינוני",
              600: "מודגש למחצה",
              700: "מודגש",
              800: "כבד",
            })}
            {f("align", "יישור", "select", {
              "": "אוטומטי",
              right: "ימין",
              center: "מרכז",
              left: "שמאל",
            })}
            {w ? (
              <>
                {f("size", "גודל במחשב (px)", "number")}
                {f("mobileSize", "גודל בנייד (px)", "number")}
                {f("motion", "אנימציית כניסה", "select", {
                  "": "עלייה",
                  fade: "עמעום",
                  zoom: "הגדלה",
                  none: "ללא",
                })}
              </>
            ) : (
              <>
                {s.type === "hero" ? (
                  f("shade", "הכהיית רקע (%)", "number", null, 0, 100)
                ) : (
                  <>
                    {f("padding", "ריווח אנכי (px)", "number")}
                    {f("gap", "מרווח בין רכיבים (px)", "number")}
                    {f("width", "רוחב מרבי (px)", "number")}
                  </>
                )}
              </>
            )}
            {w && (
              <>
                {f("leading", "גובה שורה", "number")}
                {f("spacing", "ריווח אותיות (px)", "number")}
                {f("inset", "ריפוד פנימי (px)", "number")}
                {f("radius", "עיגול פינות (px)", "number")}
                {f("delay", "עיכוב אנימציה במ״ש", "number")}
              </>
            )}
            {w?.type === "donation" && (
              <>
                {f("actionColor", "צבע הפעולה הראשית", "color")}
                {f("surface", "משטח הטופס", "color")}
                {f("tint", "צבע הדגשה ובחירה", "color")}
              </>
            )}
            {f("hideMobile", "הסתרה בנייד", "check")}
          </>
        ) : w ? (
          <>
            {s.sync && (
              <p>
                עריכת השדות מתעדכנת בכל העמודים המקושרים. ניתן לנתק בהגדרות
                הסקשן.
              </p>
            )}
            {"title" in w && f("title", "כותרת")}
            {"text" in w && f("text", "טקסט", "area")}
            {w.type === "heading" && (
              <p>להדגשה בצבע השתמשו ב־*מילים מודגשות*</p>
            )}
            {"src" in w &&
              f(
                "src",
                w.type === "video" ? "וידאו" : "תמונה",
                w.type === "video" ? "video" : "image",
              )}
            {"alt" in w && f("alt", "טקסט חלופי")}
            {"href" in w && f("href", "קישור לעמוד, כתובת או #עוגן")}
            {"autoplay" in w &&
              f("autoplay", "ניגון אוטומטי מושתק בלולאה", "check")}
            {"duration" in w &&
              f("duration", "משך מחזור בשניות", "number", null, 1, 300)}
            {["image", "space"].includes(w.type) &&
              f("height", "גובה (px)", "number")}
            {w.type === "donation" && (
              <>
                {Object.entries(donationFields).map(([k, args]) =>
                  f(k, ...args),
                )}
                <p>
                  ניתן להוסיף לכתובת ספק תשלום תומך את המשתנים {"{amount}"} ו־
                  {"{frequency}"}. התשלום מבוצע אצל הספק החיצוני.
                </p>
              </>
            )}
            {w.type === "video" && f("poster", "תמונת פתיחה", "image")}
            {w.type === "image" &&
              f("position", "מיקום חיתוך", "select", {
                "": "מרכז",
                top: "למעלה",
                bottom: "למטה",
                left: "שמאל",
                right: "ימין",
              })}
            {w.type === "card" && (
              <>
                {f("sub", "כותרת משנה או תאריך")}
                {f("mobileSrc", "תמונה בנייד", "image")}
                {f("cta", "טקסט הקישור")}
                {s.type === "profiles" && f("detail", "תוכן הפרופיל", "area")}
                {s.type === "chapters" && (
                  <>
                    {f("points", "נקודות בהפרדת |", "area")}
                    {f("anchor", "עוגן לפרק")}
                  </>
                )}
              </>
            )}
            {w.type === "form" && (
              <>
                {f("topics", "תחומי עניין מופרדים בפסיקים", "area")}
                {f("button", "טקסט כפתור")}
                {Object.entries(formFields).map(([k, args]) => f(k, ...args))}
              </>
            )}
          </>
        ) : (
          <>
            {f("name", "שם הסקשן")}
            {f("anchor", "עוגן לקישור (ללא #)")}
            {s.sync && (
              <button
                className="secondary"
                onClick={() => change(s, "sync", "")}
              >
                ניתוק מהעריכה המשותפת
              </button>
            )}
            {s.type === "slides" &&
              f("distance", "מרחק גלילה לכל שקף (% מסך)", "number")}
            {["features", "places"].includes(s.type) && (
              <>
                {f("autoplay", "מעבר אוטומטי", "check")}
                {f("interval", "משך שקף בשניות", "number")}
              </>
            )}
            {["features", "carousel"].includes(s.type) && (
              <>
                {f("prev", "כפתור קודם")}
                {f("next", "כפתור הבא")}
              </>
            )}
            {s.type === "features" && f("hint", "כותרת משנית")}
            {["profiles", "carousel"].includes(s.type) &&
              f("columns", "מספר עמודות", "number", null, 1, 6)}
            {s.type === "posts" && f("showName", "הצגת כותרת", "check")}
            {s.type === "hero" && (
              <>
                {f("scroll", "טקסט גלילה")}
                {f("video", "וידאו רקע", "video")}
                {f("poster", "תמונת רקע", "image")}
                {f("mobileVideo", "וידאו חלופי בנייד", "video")}
                {f("mobilePoster", "תמונה חלופית בנייד", "image")}
                {f("film", "סרט מלא בלחיצה", "video")}
                <p>
                  להצגת תמונה קבועה יש לרוקן את שדות הווידאו. בנייד ייעשה שימוש
                  בגרסה הרגילה אם לא הוגדרה חלופה.
                </p>
              </>
            )}
            {s.type === "split" && f("reverse", "היפוך צדדים", "check")}
            {s.type === "grid" &&
              f("columns", "מספר עמודות", "number", null, 1, 6)}
            {s.type === "slides" && f("hint", "הנחיית גלילה")}
            <h3>רכיבים בסקשן</h3>
            {s.widgets.map((v) => layer(s, v))}
            {groups.includes(s.type) && (
              <button
                className="secondary"
                onClick={() => drop({ group: "widget", type: "card" }, sel)}
              >
                + הוספת כרטיס
              </button>
            )}
            {["slides", "links"].includes(s.type) && (
              <button
                className="secondary"
                onClick={() =>
                  drop(
                    {
                      group: "widget",
                      type: s.type === "slides" ? "slide" : "item",
                    },
                    sel,
                  )
                }
              >
                + {s.type === "slides" ? "הוספת שקף" : "הוספת פריט"}
              </button>
            )}
            <button className="secondary" onClick={() => go("add")}>
              <Plus size={16} />
              הוספת וידג׳ט
            </button>
          </>
        )}
      </>
    );
  }
  return (
    <div className="admin studio">
      <div className="bar">
        <div>
          <Icon
            I={collapsed ? PanelRightOpen : PanelRightClose}
            title="סרגל עריכה"
            onClick={() => {
              fold(!collapsed);
              view(false);
            }}
          />
          <select
            value={page.id}
            aria-label="בחירת עמוד"
            onChange={(e) =>
              swap(site.pages.find((p) => p.id === e.target.value))
            }
          >
            {site.pages.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
          <Icon
            I={Undo2}
            title="ביטול"
            disabled={!past.current.length}
            onClick={() => history(true)}
          />
          <Icon
            I={Redo2}
            title="ביצוע חוזר"
            disabled={!future.current.length}
            onClick={() => history(false)}
          />
        </div>
        <div className="devices">
          {[
            ["100%", Monitor, "מחשב"],
            ["768px", Tablet, "טאבלט"],
            ["390px", Smartphone, "נייד"],
          ].map(([v, I, title]) => (
            <Icon
              key={v}
              title={title}
              I={I}
              active={device === v}
              onClick={() => size(v)}
            />
          ))}
        </div>
        <div>
          <small>
            {dirty ? "שינויים שלא נשמרו" : draft ? "טיוטה שמורה" : "פורסם"}
          </small>
          <Icon
            I={preview ? Pencil : Eye}
            active={preview}
            title={preview ? "חזרה לעריכה" : "תצוגה מקדימה"}
            onClick={() => view(!preview)}
          />
          <a
            title={publicUrl ? "צפייה בקישור השיתוף" : "צפייה באתר"}
            href={publicUrl + "/" + page.slug}
            target="_blank"
            rel="noreferrer"
          >
            <ExternalLink size={17} />
          </a>
          <button
            className="save"
            title="שמירת טיוטה"
            disabled={busy}
            onClick={() => save(false)}
          >
            <Save size={16} />
            <span>שמירת טיוטה</span>
          </button>
          <button
            disabled={busy}
            className="primary"
            onClick={() => save(true)}
          >
            {busy ? "מעדכן…" : "פרסום"}
          </button>
        </div>
      </div>
      <div className="desk">
        {!collapsed && !preview && (
          <aside>
            <div className="tabs">
              {Object.entries(tabs).map(([key, [I, title]]) => (
                <button
                  title={title}
                  key={key}
                  className={tab === key ? "chosen" : ""}
                  onClick={() => go(key)}
                >
                  <I size={18} />
                  {title}
                </button>
              ))}
            </div>
            <div className="panel" key={tab + (tab === "edit" ? obj?.id : "")}>
              {panel()}
            </div>
          </aside>
        )}
        <div className="canvas">
          <iframe
            title="תצוגת האתר"
            src="/canvas"
            ref={iframe}
            style={{ width: device }}
            onLoad={render}
          />
        </div>
      </div>
      {picker && <Library picker={picker} close={() => pick(null)} />}
      {message && (
        <div className="toast" role="status">
          {message}
        </div>
      )}
    </div>
  );
}
