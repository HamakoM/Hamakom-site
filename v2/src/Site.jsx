import { groups, globals, formDefaults } from "./fields";
import dialCodes from "./dialcodes.json";
const regions = new Intl.DisplayNames(["he"], { type: "region" });
const countries = Object.keys(dialCodes)
  .map((code) => ({ code, name: regions.of(code), dial: dialCodes[code] }))
  .sort((a, b) => a.name.localeCompare(b.name, "he"));
import Collection from "./Collection";
import Donation from "./Donation";
import GiftCard from "./GiftCard";
import { ExtraWidget, extraTypes } from "./Extra";
import { pageCss, classes, len } from "./styles";
const L = (v) => len(v) ?? undefined;
import React, {
  useState,
  useEffect,
  useRef,
  useContext,
  createContext,
} from "react";
import {
  ArrowDown,
  ArrowUpLeft,
  ArrowUp,
  X,
  Play,
  Pause,
  Plus,
  GripHorizontal,
  Pencil,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Copy,
  Trash2,
} from "lucide-react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { social } from "./model";
import {
  FaFacebook,
  FaInstagram,
  FaWhatsapp,
  FaTiktok,
  FaYoutube,
} from "react-icons/fa6";
const C = createContext();
const pad = (n) => String(n).padStart(2, "0");
const send = (data) => parent.postMessage(data, location.origin);
const link = (s) => (/^((https?:|mailto:|tel:|\/|#))/i.test(s) ? s : "#");
function style(o) {
  return {
    backgroundColor: o.bg || undefined,
    color: o.color || undefined,
    textAlign: o.align || undefined,
    fontFamily: o.font || undefined,
    fontWeight: o.weight || undefined,
    "--size": L(o.size),
    "--mob": L(o.mobileSize),
    "--gap": L(o.gap),
    "--pad": L(o.padding),
    "--max": L(o.width),
    "--cols": o.columns || undefined,
  };
}
function Mark({ text }) {
  return (text || "")
    .split("*")
    .map((s, i) => (i % 2 ? <em key={i}>{s}</em> : s));
}
function Marquee({ w }) {
  const { site } = useContext(C);
  const parts = site.brandStyle
    ? w.text.split(/\s*•\s*/).filter(Boolean)
    : [w.text];
  const repeats = Math.max(1, Math.ceil(38 / Math.max(w.text.length, 2)));
  return (
    <div className="marquee">
      <h1 className="sr">{w.text}</h1>
      <div
        aria-hidden="true"
        className="track"
        style={{ animationDuration: (w.duration || 25) + "s" }}
      >
        {[0, 1].map((j) => (
          <div key={j} dir="rtl">
            {Array.from({ length: repeats }, (_, i) => (
              <React.Fragment key={i}>
                {parts.map((part, index) => (
                  <React.Fragment key={index}>
                    {part}
                    <b />
                  </React.Fragment>
                ))}
              </React.Fragment>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
function Form({ w: values }) {
  const w = { ...formDefaults, ...values };
  return (
    <form
      className="contactForm"
      autoComplete="off"
      onSubmit={(e) => e.preventDefault()}
    >
      <h2>{w.text}</h2>
      <p>{w.description}</p>
      <div className="fields">
        {["name", "email", "phone", "country", "message"].map((key) => {
          if (w[key + "Visible"] === false) return null;
          if (key === "country")
            return (
              <label key={key}>
                {w.countryLabel}
                <select
                  name="country"
                  autoComplete="country-name"
                  defaultValue=""
                >
                  <option value="">{w.countryPlaceholder}</option>
                  {countries.map(({ code, name }) => (
                    <option value={name} key={code}>
                      {name}
                    </option>
                  ))}
                </select>
              </label>
            );
          const input = (
            <input
              aria-label={w[key + "Label"]}
              type={
                key === "email" ? "email" : key === "phone" ? "tel" : "text"
              }
              dir="auto"
              autoComplete={
                key === "phone"
                  ? "tel-national"
                  : key === "message"
                    ? "off"
                    : key
              }
              name={key}
              required={
                key === "name" || key === "email" || !!w[key + "Required"]
              }
              placeholder={w[key + "Label"]}
              maxLength={key === "message" ? 900 : 180}
            />
          );
          return key === "phone" && w.dialVisible ? (
            <div className="phoneField" key={key}>
              <span>{w.phoneLabel}</span>
              <div dir="ltr">
                <select
                  name="region"
                  aria-label={w.dialLabel}
                  defaultValue={w.defaultRegion?.trim().toUpperCase() || "IL"}
                >
                  {countries.map(({ code, name, dial }) => (
                    <option value={code} key={code}>
                      {dial} · {name}
                    </option>
                  ))}
                </select>
                {input}
              </div>
            </div>
          ) : (
            <label key={key}>
              {w[key + "Label"]}
              {input}
            </label>
          );
        })}
      </div>
      {w.topics && (
        <>
          <p>{w.topicLabel}</p>
          <div className="topics">
            {w.topics.split(",").map((t, i) => (
              <label key={i}>
                <input type="checkbox" name="topics" value={t} />
                {t}
              </label>
            ))}
          </div>
        </>
      )}
      <label>
        <input type="checkbox" name="consent" required />
        {w.agree}{" "}
        <a href={link(w.policyLink)} target="_blank">
          {w.privacy}
        </a>
      </label>
      <button disabled className="lineLink">
        {w.button}
        <ArrowUpLeft />
      </button>
      <output>תצוגה להמחשה בלבד. שליחת הפרטים אינה פעילה.</output>
    </form>
  );
}
function propDrag(info) {
  return {
    draggable: true,
    onDragStart: (e) => {
      e.stopPropagation();
      e.dataTransfer.setData("text/plain", JSON.stringify(info));
    },
  };
}
function dropProps(data) {
  return {
    onDragOver: (e) => {
      e.preventDefault();
      e.stopPropagation();
      e.currentTarget.classList.add("over");
    },
    onDragLeave: (e) => e.currentTarget.classList.remove("over"),
    onDrop: (e) => {
      e.preventDefault();
      e.stopPropagation();
      e.currentTarget.classList.remove("over");
      try {
        const move = JSON.parse(e.dataTransfer.getData("text/plain"));
        send({ action: "drop", move, ...data });
      } catch {}
    },
  };
}
function Inline({ w, info, finish }) {
  const input = useRef();
  useEffect(() => {
    const el = input.current;
    el.textContent = w.text;
    el.focus();
    const range = document.createRange();
    range.selectNodeContents(el);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
  }, []);
  return (
    <span
      className="inlineText"
      contentEditable="plaintext-only"
      dir="auto"
      ref={input}
      onBlur={finish}
      onKeyDown={(e) => {
        if (e.key === "Escape" || (e.key === "Enter" && !e.shiftKey)) {
          e.preventDefault();
          e.currentTarget.blur();
        }
      }}
      onInput={(e) =>
        send({ action: "typing", ...info, text: e.currentTarget.innerText })
      }
    />
  );
}
function Widget({ w, s }) {
  const [typing, write] = useState(false);
  const inline = ["text", "heading", "quote", "label"].includes(w.type);
  const { editing, selected, inside, reduce, site } = useContext(C);
  const info = { section: s.id, widget: w.id };
  const edit = editing
    ? {
        ...(typing ? {} : propDrag(info)),
        ...dropProps(info),
        title: inline ? "לחיצה כפולה לעריכת הטקסט" : undefined,
        onDoubleClick: (e) => {
          if (inline) {
            e.stopPropagation();
            write(true);
          }
        },
        onClick: (e) => {
          e.stopPropagation();
          if (typing) return;
          e.preventDefault();
          send({ action: "select", ...info });
        },
      }
    : {};
  const Tag =
    (w.type === "heading" && /^(h[1-6]|p|div)$/.test(w.tag || "") && w.tag) ||
    { heading: "h2", text: "p", quote: "blockquote" }[w.type] ||
    "div";
  let child;
  switch (w.type) {
    case "image":
      child = (
        <img
          src={w.src || null}
          loading="lazy"
          alt={w.alt || ""}
          style={{
            height: L(w.height),
            objectPosition: w.position,
          }}
        />
      );
      if (w.href)
        child = (
          <a href={link(w.href)} className="imageLink">
            {child}
          </a>
        );
      break;
    case "video":
      child = (
        <video
          key={w.src}
          poster={w.poster || undefined}
          src={w.src || null}
          controls={w.controls !== false}
          playsInline
          muted={!!w.autoplay}
          autoPlay={!!w.autoplay}
          loop={!!w.autoplay}
        />
      );
      break;
    case "marquee":
      child = <Marquee w={w} />;
      break;
    case "button":
      child = (
        <a href={link(w.href)} className="lineLink">
          {w.text}
          <ArrowUpLeft />
        </a>
      );
      break;
    case "accordion":
      child = (
        <details>
          <summary>
            {w.title}
            <ChevronDown />
          </summary>
          <p dir={w.dir || "auto"}>{w.text}</p>
        </details>
      );
      break;
    case "divider":
      child = <hr />;
      break;
    case "space":
      child = <div style={{ height: w.height }} />;
      break;
    case "donation":
      child = <Donation key={String(w.monthlyFirst)} w={w} inside={inside} />;
      break;
    case "donationCard":
      child = <GiftCard key={String(w.monthlyFirst)} w={w} inside={inside} />;
      break;
    case "form":
      child = <Form w={w} />;
      break;
    default:
      child = extraTypes.includes(w.type) ? (
        <ExtraWidget w={w} site={site} editing={editing} link={link} />
      ) : (
        <Mark text={w.text ?? w.title} />
      );
  }
  return (
    <Tag
      id={w.id}
      className={
        "widget " +
        w.type +
        " " +
        (selected === w.id ? "selected " : "") +
        (w.motion || "reveal") +
        (w.hideMobile ? " hideMobile" : "") +
        (classes(w) ? " " + classes(w) : "")
      }
      style={{
        ...style(w),
        lineHeight: w.leading || undefined,
        letterSpacing: L(w.spacing),
        padding: L(w.inset),
        borderRadius: L(w.radius),
        transitionDelay: w.delay ? w.delay + "ms" : undefined,
      }}
      {...edit}
    >
      {w.anchor && w.type !== "card" && (
        <span id={String(w.anchor)} className="anchor" />
      )}
      {editing && typing ? (
        <Inline w={w} info={info} finish={() => write(false)} />
      ) : (
        child
      )}
    </Tag>
  );
}
function Hero({ s, children }) {
  const { editing, reduce, setFilm, site } = useContext(C),
    ref = useRef(),
    cursor = useRef();
  const { mobile } = useContext(C),
    [paused, pause] = useState(reduce);
  const src = mobile && s.mobileVideo ? s.mobileVideo : s.video,
    poster = mobile && s.mobilePoster ? s.mobilePoster : s.poster;
  useEffect(() => {
    if (!ref.current) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || paused) ref.current?.pause();
      else ref.current?.play().catch(() => {});
    });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [src, paused]);
  const next = () => {
    const dest =
      document.getElementById(s.id).nextElementSibling ||
      document.querySelector("footer");
    dest?.scrollIntoView({ behavior: reduce ? "instant" : "smooth" });
  };
  return (
    <div
      className="heroBox"
      onMouseMove={(e) => {
        if (cursor.current)
          cursor.current.style.transform =
            "translate3d(" + e.clientX + "px," + e.clientY + "px,0)";
      }}
    >
      <div className="back">
        {src ? (
          <video
            key={src}
            ref={ref}
            muted
            autoPlay={!paused}
            loop
            playsInline
            preload="auto"
            fetchPriority="high"
            poster={poster || undefined}
            src={src}
          />
        ) : poster ? (
          <img src={poster} alt="" />
        ) : null}
      </div>
      <div
        className="wash"
        style={{ backgroundColor: "rgba(0,0,0," + (s.shade || 0) / 100 + ")" }}
      />
      {!editing && (src || s.film) && (
        <button
          className="filmTrigger"
          aria-label={
            s.film ? site.playFilm : paused ? "הפעלת הסרטון" : "השהיית הסרטון"
          }
          onClick={() => (s.film ? setFilm(s.film) : pause(!paused))}
        >
          <span ref={cursor}>{!s.film && !paused ? <Pause /> : <Play />}</span>
        </button>
      )}
      <div className="heroBody">
        {children.filter((c) => c.props.w.type !== "text")}
      </div>
      <div className="rail">
        <button onClick={next} aria-label={site.scrollDown}>
          <ArrowDown size={19} strokeWidth={1.4} />
        </button>
        <div>{children.filter((c) => c.props.w.type === "text")}</div>
        <button onClick={next}>{s.scroll}</button>
      </div>
    </div>
  );
}
function Slides({ s, items }) {
  const ref = useRef(),
    { editing, selected } = useContext(C);
  const [n, setN] = useState(0);
  const chosen = items.findIndex((w) => w.id === selected);
  const i = editing && chosen !== -1 ? chosen : Math.min(n, items.length - 1),
    cur = items[i];
  useEffect(() => {
    const run = () => {
      const { top, height } = ref.current.getBoundingClientRect();
      setN(
        Math.floor(
          Math.min(
            0.9999,
            Math.max(0, -top / Math.max(1, height - innerHeight)),
          ) * items.length,
        ),
      );
    };
    if (editing) return;
    run();
    addEventListener("scroll", run, { passive: true });
    addEventListener("resize", run);
    return () => {
      removeEventListener("scroll", run);
      removeEventListener("resize", run);
    };
  }, [items.length, editing]);
  function jump(delta) {
    const j = (i + items.length + delta) % items.length;
    if (editing) {
      setN(j);
      send({ action: "select", section: s.id, widget: items[j].id });
      return;
    }
    const { top, height } = ref.current.getBoundingClientRect();
    scrollTo({
      top: scrollY + top + (height - innerHeight) * ((j + 0.5) / items.length),
      behavior: "smooth",
    });
  }
  return (
    <div
      ref={ref}
      style={{
        height: editing
          ? "100svh"
          : 100 + items.length * (s.distance || 80) + "svh",
      }}
    >
      <div className="pinned">
        {items.map((w, k) => (
          <img
            className={"slideBg " + (k === i ? "active" : "")}
            key={w.id}
            src={w.bgSrc || w.src || null}
            loading="lazy"
            alt=""
          />
        ))}
        <div className="slideLine">
          <span className="label">{s.name}</span>
          <span>( {s.hint} )</span>
        </div>
        {cur && (
          <article
            className="storyCard"
            id={cur.id}
            style={style(cur)}
            onClick={
              editing
                ? (e) => {
                    e.stopPropagation();
                    send({ action: "select", section: s.id, widget: cur.id });
                  }
                : undefined
            }
          >
            <div className="counter">
              <button
                aria-label="השקף הקודם"
                onClick={(e) => {
                  e.stopPropagation();
                  jump(-1);
                }}
              >
                <ChevronRight />
              </button>
              <span dir="ltr">
                {pad(i + 1)} — {pad(items.length)}
              </span>
              <button
                aria-label="השקף הבא"
                onClick={(e) => {
                  e.stopPropagation();
                  jump(1);
                }}
              >
                <ChevronLeft />
              </button>
            </div>
            <a
              href={cur.href ? link(cur.href) : undefined}
              key={cur.id}
              onClick={editing ? (e) => e.preventDefault() : undefined}
            >
              <h2>{cur.title}</h2>
              <div>
                <img src={cur.src} alt="" />
              </div>
              <p>{cur.text}</p>
            </a>
          </article>
        )}
      </div>
    </div>
  );
}
function Links({ items, s }) {
  const [idx, set] = useState(0),
    { editing } = useContext(C);
  return (
    <div className="listLayout">
      <div>
        {items.map((w, i) => (
          <a
            key={w.id}
            id={w.id}
            style={style(w)}
            href={link(w.href)}
            onMouseEnter={() => set(i)}
            onFocus={() => set(i)}
            onClick={
              editing
                ? (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    send({ action: "select", section: s.id, widget: w.id });
                  }
                : undefined
            }
          >
            <small>{pad(i + 1)}</small>
            {w.title}
            <ArrowUpLeft />
          </a>
        ))}
      </div>
      <figure>
        {items.map((w, i) => (
          <img
            key={w.id}
            className={i === idx ? "active" : ""}
            src={w.src}
            alt={w.title}
            loading="lazy"
          />
        ))}
      </figure>
    </div>
  );
}
function Section({ s }) {
  const { site, editing, selected, inside, reduce, mobile } = useContext(C);
  const sectionStyle = style(s);
  if (site.brandStyle) {
    if (s.bg === "#1c332b") sectionStyle.backgroundColor = "var(--night)";
    if (s.bg === "#d6c9ac") sectionStyle.backgroundColor = "var(--paper)";
    if (s.color === "#1c332b") sectionStyle.color = "var(--night)";
  }
  const info = { section: s.id },
    chosen = selected === s.id;
  const widgets = s.widgets.filter(
    (w) =>
      !w.hidden &&
      !(w.hideMobile && mobile && ["card", "slide", "item"].includes(w.type)),
  );
  const blocks = widgets
    .filter((w) => !["slide", "item", "card"].includes(w.type))
    .map((w) => <Widget s={s} w={w} key={w.id} />);
  const action = (action, e) => {
    e.stopPropagation();
    send({ action, ...info });
  };
  const edit = editing
    ? {
        ...dropProps(info),
        onClick: (e) => {
          e.preventDefault();
          action("select", e);
        },
      }
    : {};
  return (
    <section
      id={s.id}
      className={[
        "part",
        s.type,
        chosen ? "selected" : "",
        s.reverse ? "reverse" : "",
        s.layout || "",
        s.hideMobile ? "hideMobile" : "",
        classes(s),
      ].join(" ")}
      style={sectionStyle}
      {...edit}
    >
      {s.anchor && <span id={s.anchor} className="anchor" />}
      {editing && (
        <div className="handle">
          {[
            ["add", Plus, "הוספה"],
            ["select", GripHorizontal, "עריכת סקשן"],
            ["copy", Copy, "שכפול"],
            ["delete", Trash2, "מחיקה"],
          ].map(([a, I, title]) => (
            <button
              key={a}
              title={title}
              {...propDrag(info)}
              onClick={(e) => action(a, e)}
            >
              <I size={16} />
            </button>
          ))}
        </div>
      )}
      {s.type === "hero" ? (
        <Hero s={s}>{blocks}</Hero>
      ) : groups.includes(s.type) ? (
        <Collection
          {...{
            s,
            blocks,
            selected,
            editing,
            reduce,
            style,
            link,
            send,
            drag: propDrag,
            drop: dropProps,
          }}
          items={widgets.filter((v) => v.type === "card")}
        />
      ) : (
        <>
          {s.type === "slides" && (
            <Slides s={s} items={widgets.filter((w) => w.type === "slide")} />
          )}
          {s.type === "links" && (
            <Links s={s} items={widgets.filter((w) => w.type === "item")} />
          )}
          <div className="content">
            {s.type === "split" ? (
              <>
                {blocks[0]}
                <div>{blocks.slice(1)}</div>
              </>
            ) : (
              blocks
            )}
          </div>
        </>
      )}
      {editing && !widgets.length && (
        <button className="empty" onClick={(e) => action("add", e)}>
          <Plus />
          הוספת וידג׳ט או גרירה לכאן
        </button>
      )}
    </section>
  );
}
function Header({ join }) {
  const { site, page, editing, nav, menu, setMenu } = useContext(C),
    [hover, setHover] = useState(page.image);
  const [state, set] = useState("");
  const darkStart =
    site.brandStyle &&
    ["hero", "places"].includes(page.sections.find((s) => !s.hidden)?.type);
  const lightLogo = darkStart && state !== "solid" && site.lightLogo;
  useEffect(() => {
    let last = scrollY;
    const update = () => {
      if (Math.abs(scrollY - last) < 4) return;
      set(scrollY < 45 ? "" : scrollY > last ? "away" : "solid");
      last = scrollY;
    };
    addEventListener("scroll", update);
    return () => removeEventListener("scroll", update);
  }, []);
  return (
    <>
      <header
        className={[state, darkStart && "overPhoto"].filter(Boolean).join(" ")}
      >
        <a href="/" aria-label={site.name} className="brand">
          {site.logo ? (
            <img src={lightLogo || site.logo} alt={site.name} />
          ) : (
            site.name
          )}
        </a>
        <nav>
          {nav
            .filter((p) => p.nav)
            .map((p) => (
              <a
                key={p.id}
                href={"/" + p.slug}
                className={p.id === page.id ? "current" : ""}
              >
                {p.name}
              </a>
            ))}
        </nav>
        <div className="actions">
          <a className="join" hidden={!site.showJoin} href={join}>
            {site.join}
            <ArrowUpLeft size={15} strokeWidth={1.4} />
          </a>
          <button
            aria-label={site.burgerTitle}
            aria-expanded={menu}
            className="hamburger"
            onClick={() => setMenu(true)}
          >
            <i />
            <i />
            <i />
          </button>
        </div>
      </header>
      {menu && (
        <div
          role="dialog"
          aria-label="תפריט"
          className="menu"
          data-lenis-prevent
        >
          <div className="menuArt">
            {nav.map((p) => (
              <img
                key={p.id}
                className={p.image === hover ? "active" : ""}
                src={p.image || null}
                alt=""
              />
            ))}
          </div>
          <div className="menuText">
            <button
              className="close"
              aria-label="סגירה"
              onClick={() => setMenu(false)}
            >
              <X strokeWidth={1.2} size={32} />
            </button>
            <span>{site.explore}</span>
            <div className="menuLinks">
              {nav.map((p) => (
                <a
                  className={p.id === page.id ? "current" : ""}
                  onMouseEnter={() => setHover(p.image)}
                  onFocus={() => setHover(p.image)}
                  key={p.id}
                  href={"/" + p.slug}
                >
                  {p.name}
                </a>
              ))}
            </div>
            {site.showContacts && <Contacts />}
            {site.showSocial && <Social />}
            <a
              className="lineLink"
              hidden={!site.showJoin}
              href={join}
              onClick={() => setMenu(false)}
            >
              {site.join}
              <ArrowUpLeft />
            </a>
            <a href={link(site.policyLink)}>{site.privacyTitle}</a>
          </div>
        </div>
      )}
    </>
  );
}
function Social() {
  const { site } = useContext(C);
  const icons = {
    Instagram: FaInstagram,
    Facebook: FaFacebook,
    WhatsApp: FaWhatsapp,
    TikTok: FaTiktok,
    YouTube: FaYoutube,
  };
  return (
    <div className="social" aria-label={site.socialTitle}>
      {Object.entries(icons).map(([key, I]) =>
        (site[key] ?? social[key]) ? (
          <a
            key={key}
            target="_blank"
            rel="noreferrer"
            aria-label={key}
            href={link(site[key] ?? social[key])}
          >
            <I />
          </a>
        ) : null,
      )}
    </div>
  );
}
function Contacts() {
  const { site } = useContext(C);
  return (
    <div className="contacts">
      <span>{site.contact}</span>
      <a href={"mailto:" + site.email}>{site.email}</a>
      {site.phone && (
        <a dir="ltr" href={"tel:" + site.phone}>
          {site.phone}
        </a>
      )}
    </div>
  );
}
export default function Site({
  site: data,
  pageId,
  editing = false,
  selected,
  inside = false,
}) {
  const site = { ...globals, ...data };
  const page =
    site.pages.find((p) =>
      pageId
        ? p.id === pageId
        : p.slug ===
          decodeURIComponent(location.pathname.replace(/^\/|\/$/g, "")),
    ) || site.pages[0];
  const nav = site.pages.filter((p) => p.menu),
    [menu, setMenu] = useState(false),
    [film, setFilm] = useState("");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const [mobile, setMobile] = useState(innerWidth <= 767);
  useEffect(() => {
    const m = matchMedia("(max-width:767px)");
    const resize = () => setMobile(m.matches);
    m.addEventListener("change", resize);
    return () => m.removeEventListener("change", resize);
  }, []);
  const wrap = useRef(),
    smooth = useRef();
  useEffect(() => {
    document.title = (page.seoTitle || page.name) + " | " + site.name;
    if (!editing && !reduce && site.smooth)
      smooth.current = new Lenis({ autoRaf: true, lerp: 0.09, anchors: true });
    const reset = () => wrap.current?.classList.remove("leaving");
    addEventListener("pageshow", reset);
    const initial = location.hash.slice(1);
    const target =
      initial &&
      document.getElementById(initial === "joinus" ? "join" : initial);
    // Back, forward and reload return to the place the visitor left. The
    // content arrives after the browser's own attempt, so the page does it.
    const live = !editing && !inside;
    if (live) history.scrollRestoration = "manual";
    const kind = performance.getEntriesByType("navigation")[0]?.type;
    const stored =
      live && !target && (kind === "back_forward" || kind === "reload")
        ? Number(sessionStorage.getItem("scroll:" + location.pathname)) || 0
        : 0;
    const save = () => {
      if (live)
        sessionStorage.setItem(
          "scroll:" + location.pathname,
          String(Math.round(scrollY)),
        );
    };
    addEventListener("pagehide", save);
    const adjust = () => {
      if (!target && !stored) return;
      if (smooth.current)
        smooth.current.scrollTo(target || stored, {
          force: true,
          immediate: true,
        });
      else if (target) target.scrollIntoView();
      else scrollTo(0, stored);
    };
    const anchorObserver = new ResizeObserver(adjust);
    const interactions = ["pointerdown", "wheel", "touchstart", "keydown"];
    function stopAdjust() {
      anchorObserver.disconnect();
      for (const event of interactions) removeEventListener(event, stopAdjust);
    }
    if (target || stored) {
      for (const event of interactions)
        addEventListener(event, stopAdjust, { passive: true });
      anchorObserver.observe(wrap.current);
    }
    const anchorTimer = setTimeout(stopAdjust, 2800);
    const scroll = () => {
      const y = scrollY;
      wrap.current.querySelectorAll(".hero").forEach((el) => {
        const a = el.getBoundingClientRect(),
          offset = Math.min(a.height, Math.max(0, -a.top));
        el.style.setProperty("--dy", offset * 0.4 + "px");
        el.style.setProperty("--alpha", 1 - offset / a.height);
      });
    };
    const escape = (e) => {
      if (e.key === "Escape") {
        setMenu(false);
        setFilm("");
      }
    };
    addEventListener("keydown", escape);
    if (!editing && !reduce) {
      scroll();
      addEventListener("scroll", scroll, { passive: true });
    }
    return () => {
      stopAdjust();
      clearTimeout(anchorTimer);
      removeEventListener("pageshow", reset);
      removeEventListener("pagehide", save);
      smooth.current?.destroy();
      smooth.current = null;
      removeEventListener("scroll", scroll);
      removeEventListener("keydown", escape);
    };
  }, [editing, page.id, site.smooth]);
  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("seen");
            obs.unobserve(e.target);
          }
        }),
      { rootMargin: "0px 0px -4% 0px" },
    );
    if (!editing)
      wrap.current
        .querySelectorAll(".widget,.entry")
        .forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, [editing, page, mobile]);
  useEffect(() => {
    if (menu || film) {
      smooth.current?.stop();
      document.body.style.overflow = "hidden";
    } else {
      smooth.current?.start();
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [menu, film]);
  useEffect(() => {
    if (!site.customFont) return;
    const font = new FontFace(
      "Custom",
      "url(" + JSON.stringify(site.customFont) + ")",
    );
    document.fonts.add(font);
    font.load().catch(() => {});
    return () => document.fonts.delete(font);
  }, [site.customFont]);
  function navigate(e) {
    const a = e.target.closest("a");
    if (editing && e.target.closest("header,footer")) {
      e.preventDefault();
      e.stopPropagation();
      send({ action: "settings" });
      return;
    }
    if (inside && editing && a) {
      e.preventDefault();
      return;
    }
    if (
      !a ||
      e.defaultPrevented ||
      editing ||
      e.metaKey ||
      e.ctrlKey ||
      a.target ||
      a.pathname.startsWith("/media/") ||
      a.pathname.startsWith("/uploads/") ||
      a.origin !== location.origin
    )
      return;
    if (a.getAttribute("href").startsWith("#")) {
      if (!document.getElementById(a.hash.slice(1)) && a.hash === "#join") {
        e.preventDefault();
        if (inside) send({ action: "page", slug: "", hash: "#join" });
        else location.assign("/#join");
      }
      return;
    }
    e.preventDefault();
    if (inside) {
      send({ action: "page", slug: a.pathname.slice(1), hash: a.hash });
      setMenu(false);
      return;
    }
    sessionStorage.setItem("scroll:" + location.pathname, String(Math.round(scrollY)));
    wrap.current.classList.add("leaving");
    setTimeout(() => location.assign(a.href), reduce ? 0 : site.transitionMs);
  }
  const join =
    site.joinTarget && site.joinTarget !== "#join"
      ? (site.joinTarget.startsWith("#") &&
        !page.sections.some(
          (s) => "#" + s.anchor === site.joinTarget && !s.hidden,
        )
          ? "/"
          : "") + link(site.joinTarget)
      : page.sections.some((s) => s.anchor === "join" && !s.hidden)
        ? "#join"
        : "/#join";
  return (
    <C.Provider
      value={{
        site,
        page,
        nav,
        inside,
        editing,
        selected,
        mobile,
        reduce,
        menu,
        setMenu,
        setFilm,
      }}
    >
      <div
        ref={wrap}
        className={[
          "website",
          editing && "editing",
          site.brandStyle && "makom",
          site.landscape && "landscapeTheme",
        ]
          .filter(Boolean)
          .join(" ")}
        style={{
          "--bg": page.bg || site.bg,
          "--fg": site.color,
          "--accent": site.accent,
          "--night": site.night,
          "--grain": Math.max(0, Math.min(100, site.grain ?? 26)) / 100,
          "--dawn": site.dawn,
          "--mountain": site.mountain,
          "--inkAccent": site.inkAccent,
          "--paper": site.paper,
          "--title": site.headingFont,
          fontFamily: site.font,
          "--screen": site.pageMask,
          "--change": site.transitionMs + "ms",
          "--logoSize": site.logoWidth + "vw",
          "--menuBg": site.menuBg,
          "--menuFg": site.menuColor,
          "--footBg": site.footerBg,
          "--footFg": site.footerColor,
          "--speed": site.speed + "s",
        }}
        onClickCapture={navigate}
      >
        {!inside && !reduce && site.loadLogo && site.logo && (
          <div className="opening" aria-hidden="true">
            <img alt="" src={site.logo} />
          </div>
        )}
        <style>{pageCss(site, page)}</style>
        {site.showHeader && <Header join={join} />}
        <main>
          {page.sections
            .filter((s) => !s.hidden)
            .map((s) => (
              <Section key={s.id} s={s} />
            ))}
        </main>
        {site.showFooter && (
          <footer>
            <a href="/" className="brand">
              <img
                src={(site.brandStyle && site.lightLogo) || site.logo || null}
                alt={site.name}
              />
            </a>
            <div>
              {site.previewNote && (
                <p className="previewNote">{site.previewNote}</p>
              )}
              {site.showContacts && <Contacts />}
              {site.showSocial && <Social />}
            </div>
            <div className="footLinks">
              {nav.map((p) => (
                <a key={p.id} href={"/" + p.slug}>
                  {p.name}
                </a>
              ))}
            </div>
            <div className="fine">
              <span dir="ltr">
                © {new Date().getFullYear()} {site.name} · {site.rights}
              </span>
              <a href={link(site.policyLink)}>{site.privacyTitle}</a>
              <button onClick={() => scrollTo({ top: 0, behavior: "smooth" })}>
                {site.toTop} <ArrowUp size={16} />
              </button>
            </div>
          </footer>
        )}
        {film && (
          <div className="cinema" role="dialog" aria-label="הסרט המלא">
            <button
              className="close"
              aria-label="סגירת הסרט"
              onClick={() => setFilm("")}
            >
              <X size={32} />
            </button>
            <video autoPlay controls playsInline src={film} />
          </div>
        )}
      </div>
    </C.Provider>
  );
}
