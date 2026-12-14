// Elementor-style widgets: icon, icon box, image box, icon list, counter,
// progress bar, testimonial, tabs, social icons, alert and star rating.
import React, { useEffect, useRef, useState } from "react";
import { Star, X } from "lucide-react";
import {
  FaFacebook,
  FaInstagram,
  FaWhatsapp,
  FaTiktok,
  FaYoutube,
  FaLinkedin,
  FaXTwitter,
} from "react-icons/fa6";
import { Glyph } from "./icons";
import "./extra.css";

export const extraTypes = [
  "icon",
  "iconBox",
  "imageBox",
  "iconList",
  "counter",
  "progress",
  "testimonial",
  "tabs",
  "social",
  "alert",
  "rating",
];
const list = (v) => (Array.isArray(v) ? v : []);
function Wrap({ href, link, children, className }) {
  return href ? (
    <a href={link(href)} className={className}>
      {children}
    </a>
  ) : (
    <div className={className}>{children}</div>
  );
}
function IconMark({ w }) {
  return (
    <span className={"iconMark view-" + (w.view || "default")}>
      <Glyph name={w.icon} strokeWidth={w.stroke || 1.5} />
    </span>
  );
}
function useSeen(editing) {
  const ref = useRef();
  const [seen, setSeen] = useState(editing);
  useEffect(() => {
    if (editing) return setSeen(true);
    setSeen(false);
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        setSeen(true);
        io.disconnect();
      }
    });
    io.observe(el);
    return () => io.disconnect();
  }, [editing]);
  return [ref, seen];
}
function Counter({ w, editing }) {
  const [ref, seen] = useSeen(editing);
  // Kept to 15 digits so a typo like 1e308 cannot print hundreds of digits.
  const LIMIT = 999999999999999;
  const clamp = (v) => (Number.isFinite(+v) ? Math.max(-LIMIT, Math.min(LIMIT, +v)) : 0);
  const end = clamp(w.end),
    start = clamp(w.start);
  const [n, setN] = useState(editing ? end : start);
  useEffect(() => {
    if (editing || !seen) return setN(editing ? end : start);
    const ms = Math.max(200, +w.duration || 2000);
    let raf, t0;
    const step = (t) => {
      t0 ??= t;
      const p = Math.min(1, (t - t0) / ms);
      setN(start + (end - start) * (1 - Math.pow(1 - p, 3)));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [seen, editing, end, start, w.duration]);
  const digits = String(w.end).includes(".") ? 1 : 0;
  const shown = w.separator === false
    ? n.toFixed(digits)
    : n.toLocaleString("he-IL", {
        minimumFractionDigits: digits,
        maximumFractionDigits: digits,
      });
  return (
    <div className="counterBox" ref={ref}>
      <div className="counterNum" dir="ltr">
        {(w.prefix || "") + shown + (w.suffix || "")}
      </div>
      {w.title && <div className="counterTitle">{w.title}</div>}
    </div>
  );
}
function Progress({ w, editing }) {
  const [ref, seen] = useSeen(editing);
  const p = Math.max(0, Math.min(100, +w.percent || 0));
  return (
    <div className="progressBox" ref={ref}>
      {w.title && (
        <div className="progressHead">
          <span>{w.title}</span>
          {w.showPercent !== false && <span dir="ltr">{p}%</span>}
        </div>
      )}
      <div
        className="progressTrack"
        role="progressbar"
        aria-valuenow={p}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={w.title || "התקדמות"}
      >
        <div
          className={"progressBar" + (seen ? " seen" : "")}
          style={{ width: p + "%" }}
        >
          {w.inner && <span>{w.inner}</span>}
        </div>
      </div>
    </div>
  );
}
function Tabs({ w, editing }) {
  const items = list(w.items);
  const [i, setI] = useState(0);
  const cur = Math.min(i, Math.max(0, items.length - 1));
  if (!items.length) return <p className="extraEmpty">הוסיפו לשוניות בסרגל העריכה</p>;
  return (
    <div className={"tabsBox " + (w.vertical ? "vertical" : "")}>
      <div className="tabsNav" role="tablist">
        {items.map((t, k) => (
          <button
            key={k}
            type="button"
            role="tab"
            aria-selected={k === cur}
            className={k === cur ? "active" : ""}
            onClick={() => setI(k)}
          >
            {t.title}
          </button>
        ))}
      </div>
      <div className="tabsBody" role="tabpanel">
        {items[cur]?.text}
      </div>
    </div>
  );
}
function Alert({ w, editing }) {
  const [closed, close] = useState(false);
  if (closed && !editing) return null;
  return (
    <div className={"alertBox tone-" + (w.tone || "info")} role="note">
      {w.title && <strong>{w.title}</strong>}
      {w.text && <p>{w.text}</p>}
      {w.dismiss && (
        <button
          type="button"
          aria-label="סגירה"
          onClick={(e) => {
            if (!editing) close(true);
          }}
        >
          <X size={16} />
        </button>
      )}
    </div>
  );
}
function Rating({ w }) {
  const scale = Math.max(1, Math.min(10, +(w.outOf ?? w.scale) || 5));
  const value = Math.max(0, Math.min(scale, +w.value || 0));
  return (
    <div className="ratingBox">
      {w.title && <span className="ratingTitle">{w.title}</span>}
      <span
        className="stars"
        role="img"
        aria-label={"דירוג " + value + " מתוך " + scale}
      >
        {Array.from({ length: scale }, (_, k) => {
          const fill = Math.max(0, Math.min(1, value - k));
          return (
            <span className="star" key={k}>
              <Star className="starBack" />
              <span className="starFill" style={{ width: fill * 100 + "%" }}>
                <Star />
              </span>
            </span>
          );
        })}
      </span>
    </div>
  );
}
const socialIcons = {
  Instagram: FaInstagram,
  Facebook: FaFacebook,
  WhatsApp: FaWhatsapp,
  TikTok: FaTiktok,
  YouTube: FaYoutube,
  LinkedIn: FaLinkedin,
  X: FaXTwitter,
};
function Social({ w, site, link }) {
  const own = list(w.items).filter((v) => v.href);
  const items = own.length
    ? own
    : ["Instagram", "Facebook", "WhatsApp", "TikTok", "YouTube"]
        .filter((k) => site[k])
        .map((k) => ({ network: k, href: site[k] }));
  return (
    <div className={"socialBox shape-" + (w.shape || "circle") + " al-" + (w.align || "right")}>
      {items.map((v, k) => {
        const I = socialIcons[v.network] || FaInstagram;
        return (
          <a
            key={k}
            href={link(v.href)}
            target="_blank"
            rel="noreferrer"
            aria-label={v.network || "רשת חברתית"}
          >
            <I />
          </a>
        );
      })}
    </div>
  );
}
export function ExtraWidget({ w, site, editing, link, Mark }) {
  switch (w.type) {
    case "icon":
      return (
        <Wrap href={w.href} link={link} className="iconWidget">
          <IconMark w={w} />
        </Wrap>
      );
    case "iconBox":
      return (
        <Wrap
          href={w.href}
          link={link}
          className={"iconBoxW pos-" + (w.iconPos || "top") + " al-" + (w.align || "center")}
        >
          <IconMark w={w} />
          <div>
            {w.title && <h3>{w.title}</h3>}
            {w.text && <p>{w.text}</p>}
          </div>
        </Wrap>
      );
    case "imageBox":
      return (
        <Wrap
          href={w.href}
          link={link}
          className={"imageBoxW pos-" + (w.iconPos || "top") + " al-" + (w.align || "center")}
        >
          {w.src && <img src={w.src} alt={w.alt || ""} loading="lazy" />}
          <div>
            {w.title && <h3>{w.title}</h3>}
            {w.text && <p>{w.text}</p>}
          </div>
        </Wrap>
      );
    case "iconList":
      return (
        <ul className={"iconListW " + (w.inline ? "inline" : "")}>
          {list(w.items).map((v, k) => (
            <li key={k}>
              <Wrap href={v.href} link={link} className="iconListItem">
                <span className="iconMark">
                  <Glyph name={v.icon || w.icon || "Check"} strokeWidth={1.6} />
                </span>
                <span>{v.text}</span>
              </Wrap>
            </li>
          ))}
        </ul>
      );
    case "counter":
      return <Counter w={w} editing={editing} />;
    case "progress":
      return <Progress w={w} editing={editing} />;
    case "testimonial":
      return (
        <figure className={"testimonialW align-" + (w.layout || "center")}>
          <blockquote>{w.text}</blockquote>
          <figcaption>
            {w.src && <img src={w.src} alt={w.name || ""} loading="lazy" />}
            <span>
              <strong>{w.name}</strong>
              {w.role && <small>{w.role}</small>}
            </span>
          </figcaption>
        </figure>
      );
    case "tabs":
      return <Tabs w={w} editing={editing} />;
    case "social":
      return <Social w={w} site={site} link={link} />;
    case "alert":
      return <Alert w={w} editing={editing} />;
    case "rating":
      return <Rating w={w} />;
    default:
      return null;
  }
}
