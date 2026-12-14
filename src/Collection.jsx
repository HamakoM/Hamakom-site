import { classes, len } from "./styles";
const L = (v) => len(v) ?? undefined;
import React, { useRef, useState, useEffect } from "react";
import {
  ChevronLeft,
  ChevronRight,
  ArrowUpLeft,
  ArrowUp,
  ArrowDown,
  X,
  Pause,
  Play,
} from "lucide-react";
const fmt = (i) => String(i).padStart(2, "0");
function Arrows({ move, s }) {
  return (
    <div className="turns">
      <button
        type="button"
        onClick={() => move(-1)}
        aria-label={s.prev || "הקודם"}
      >
        {s.prev || <ChevronRight />}
      </button>
      <i>/</i>
      <button
        type="button"
        onClick={() => move(1)}
        aria-label={s.next || "הבא"}
      >
        {s.next || <ChevronLeft />}
      </button>
    </div>
  );
}
function Picture({ item, primary = false }) {
  if (!item.src && !item.mobileSrc) return null;
  return (
    <picture>
      <source media="(max-width:767px)" srcSet={item.mobileSrc || item.src} />
      <img
        loading={primary ? "eager" : "lazy"}
        src={item.src || item.mobileSrc}
        alt={item.alt || item.title}
        style={{ objectPosition: item.position }}
        draggable={false}
      />
    </picture>
  );
}
function Deck({
  s,
  items,
  props,
  editing,
  reduce,
  selected,
  link,
  idx,
  set,
  extra,
}) {
  const [pause, toggle] = useState(false),
    touch = useRef();
  const place = s.type === "places",
    item = items[idx];
  const move = (d) => set((idx + d + items.length) % items.length);
  useEffect(() => {
    if (!s.autoplay || editing || pause || reduce || items.length < 2) return;
    const timer = setTimeout(
      () => move(1),
      Math.max(2, s.interval || 7) * 1000,
    );
    return () => clearTimeout(timer);
  }, [s, idx, pause, editing, reduce, items.length]);
  const count = (
    <span className="digits" dir="ltr">
      {fmt(idx + 1)} <span>— {fmt(items.length)}</span>
    </span>
  );
  const controls = {
    onTouchStart: (e) => (touch.current = e.touches[0]),
    onTouchEnd: (e) => {
      if (!touch.current) return;
      const dx = e.changedTouches[0].clientX - touch.current.clientX,
        dy = e.changedTouches[0].clientY - touch.current.clientY;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) move(Math.sign(dx));
    },
    onKeyDown: (e) => {
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        e.preventDefault();
        move(e.key === "ArrowLeft" ? 1 : -1);
      }
    },
  };
  if (!place)
    return (
      <div className="featureDeck" {...controls}>
        <div className="deckLabel">
          <span className="label">{s.name}</span>
          <span>{s.hint}</span>
        </div>
        <div {...props(item, "featureBody")}>
          <div className="featurePicture" key={item.id}>
            <Picture item={item} />
          </div>
          <div className="featureText" key={"text" + item.id}>
            {count}
            <h2>{item.title}</h2>
            <p>{item.text}</p>
            {item.href && (
              <a href={link(item.href)}>
                {item.cta}
                <ArrowUpLeft />
              </a>
            )}
          </div>
          <Arrows move={move} s={s} />
        </div>
        {extra}
      </div>
    );
  return (
    <>
      <div className="placeDeck" {...controls}>
        {items.map((v, i) => (
          <div
            key={v.id}
            className={"landscape " + (idx === i ? "active" : "")}
          >
            <Picture item={v} primary />
          </div>
        ))}
        <div {...props(item, "placeContent")}>
          <div className="placeTitle">
            <h1 key={item.id}>{item.title}</h1>
          </div>
          <div className="deckLabel">
            <span className="label">{s.name}</span>
            <span key={item.id}>{item.sub}</span>
            {count}
          </div>
          <p key={"caption" + item.id}>{item.text}</p>
          {item.href && (
            <a className="lineLink" href={link(item.href)}>
              {item.cta || item.title}
              <ArrowUpLeft />
            </a>
          )}
        </div>
        <div className="previews">
          {s.autoplay && !reduce && !editing && (
            <button
              className="playDeck"
              aria-label={pause ? "הפעלה" : "השהיה"}
              onClick={() => toggle(!pause)}
            >
              {pause ? <Play size={16} /> : <Pause size={16} />}
            </button>
          )}
          {items.map((v, i) => (
            <button
              key={v.id}
              aria-label={v.title}
              aria-pressed={idx === i}
              onClick={(e) => {
                e.stopPropagation();
                set(i);
              }}
            >
              <span>{fmt(i + 1)}.</span>
              <Picture item={v} primary />
              {i === idx && (
                <i
                  key={idx}
                  style={{
                    animationDuration: Math.max(2, s.interval || 7) + "s",
                    animationPlayState:
                      pause || reduce || editing || !s.autoplay
                        ? "paused"
                        : "running",
                  }}
                />
              )}
            </button>
          ))}
        </div>
      </div>
      {extra}
    </>
  );
}
function Carousel({ s, items, props, selected, editing, link }) {
  const ref = useRef(),
    drag = useRef(null),
    [ratio, progress] = useState(0);
  function move(d) {
    const el = ref.current;
    el.scrollBy({
      left:
        -d *
        (el.children[1]?.offsetWidth + parseFloat(getComputedStyle(el).gap) ||
          el.clientWidth),
      behavior: "smooth",
    });
  }
  useEffect(() => {
    if (selected)
      ref.current
        .querySelector(".selected")
        ?.scrollIntoView({
          inline: "center",
          block: "nearest",
          behavior: "smooth",
        });
  }, [selected]);
  return (
    <div className="reel">
      <div
        ref={ref}
        className="belt"
        tabIndex="0"
        onPointerDown={(e) => {
          if (editing || e.pointerType !== "mouse" || e.target.closest("a"))
            return;
          const el = e.currentTarget;
          el.setPointerCapture(e.pointerId);
          el.classList.add("dragging");
          drag.current = { x: e.clientX, offset: el.scrollLeft };
        }}
        onPointerMove={(e) => {
          if (drag.current)
            e.currentTarget.scrollLeft =
              drag.current.offset + drag.current.x - e.clientX;
        }}
        onLostPointerCapture={(e) => {
          drag.current = null;
          e.currentTarget.classList.remove("dragging");
        }}
        onScroll={(e) => {
          const el = e.currentTarget;
          progress(
            Math.abs(el.scrollLeft) /
              Math.max(1, el.scrollWidth - el.clientWidth),
          );
        }}
      >
        {items.map((v, i) => (
          <article key={v.id} {...props(v)}>
            <small>{fmt(i + 1)}.</small>
            <Picture item={v} />
            <h3>{v.title}</h3>
            <p>{v.text}</p>
            {v.href && (
              <a href={link(v.href)}>
                {v.cta}
                <ArrowUpLeft />
              </a>
            )}
          </article>
        ))}
      </div>
      <div className="reelNav">
        <div>
          <span
            style={{
              width:
                Math.min(1, 1 / items.length + ratio * (1 - 1 / items.length)) *
                  100 +
                "%",
            }}
          />
        </div>
        <Arrows move={move} s={s} />
      </div>
    </div>
  );
}
function People({ s, items, props, editing, link }) {
  const modal = useRef(),
    [person, select] = useState(null);
  useEffect(() => {
    if (person) modal.current?.showModal();
  }, [person]);
  return (
    <>
      <h2>{s.name}</h2>
      <div className="people">
        {items.map((v) => (
          <button
            key={v.id}
            {...props(v)}
            {...(!editing && { onClick: () => select(v) })}
          >
            <Picture item={v} />
            <h3>
              {v.title}
              <ArrowUpLeft size={19} />
            </h3>
            <p>{v.text}</p>
          </button>
        ))}
      </div>
      <dialog
        data-lenis-prevent
        ref={modal}
        className="person"
        onClose={() => select(null)}
        onClick={(e) => {
          if (e.target === e.currentTarget) modal.current.close();
        }}
      >
        {person && (
          <div>
            <button
              className="close"
              aria-label="סגירה"
              onClick={() => modal.current.close()}
            >
              <X />
            </button>
            <Picture item={person} primary />
            <main>
              <h2>{person.title}</h2>
              <p>{person.text}</p>
              <p>{person.detail}</p>
              {person.href && (
                <a href={link(person.href)} className="lineLink">
                  {person.cta}
                  <ArrowUpLeft />
                </a>
              )}
            </main>
          </div>
        )}
      </dialog>
    </>
  );
}
export default function Collection({
  s,
  items,
  blocks,
  selected,
  editing,
  reduce,
  style,
  link,
  send,
  drag,
  drop,
}) {
  const [index, indexTo] = useState(0);
  const chosen = items.findIndex((v) => v.id === selected);
  const idx =
    chosen >= 0 && editing ? chosen : Math.min(index, items.length - 1);
  const item = items[idx];
  function set(i) {
    indexTo(i);
    if (editing && items[i])
      send({ action: "select", section: s.id, widget: items[i].id });
  }
  function props(v, base = "") {
    const info = { section: s.id, widget: v.id };
    return {
      id: v.id,
      style: {
        ...style(v),
        lineHeight: v.leading || undefined,
        letterSpacing: L(v.spacing),
        padding: L(v.inset),
        borderRadius: L(v.radius),
        transitionDelay: v.delay ? v.delay + "ms" : undefined,
      },
      className:
        base +
        " entry " +
        (v.id === selected ? "selected " : "") +
        (v.hideMobile ? "hideMobile " : "") +
        (classes(v) ? classes(v) + " " : "") +
        (v.motion || "reveal"),
      ...(editing && {
        ...drag(info),
        ...drop(info),
        onClick: (e) => {
          e.preventDefault();
          e.stopPropagation();
          send({ action: "select", ...info });
        },
      }),
    };
  }
  const extra = blocks.length ? <div className="lead">{blocks}</div> : null;
  if (!items.length) return extra;
  if (["places", "features"].includes(s.type))
    return (
      <Deck
        {...{
          s,
          items,
          props,
          editing,
          reduce,
          selected,
          link,
          idx,
          set,
          extra,
        }}
      />
    );
  return (
    <div className="collection">
      {extra}
      {s.type === "carousel" && (
        <Carousel {...{ s, items, props, selected, editing, link }} />
      )}
      {s.type === "profiles" && (
        <People {...{ s, items, props, editing, link }} />
      )}
      {s.type === "panels" && (
        <div className="folds">
          {items.map((v, i) => (
            <article key={v.id} {...props(v)}>
              <button
                type="button"
                aria-expanded={idx === i}
                onClick={() => set(idx === i ? -1 : i)}
              >
                <small>{fmt(i + 1)}</small>
                <h3>{v.title}</h3>
                {i === idx ? <ArrowUp /> : <ArrowDown />}
              </button>
              <div
                inert={i !== idx}
                className={"foldBody " + (idx === i ? "expanded" : "")}
              >
                <div>
                  <Picture item={v} />
                  <div>
                    <p>{v.text}</p>
                    {v.href && (
                      <a className="lineLink" href={link(v.href)}>
                        {v.cta || v.title}
                        <ArrowUpLeft />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
      {s.type === "points" && (
        <div className="pointsGrid">
          <figure>
            {items.map((v, i) => (
              <img
                key={v.id}
                className={idx === i ? "active" : ""}
                loading="lazy"
                src={v.src || null}
                alt={v.alt}
              />
            ))}
          </figure>
          <div>
            {items.map((v, i) => (
              <button
                key={v.id}
                {...props(v)}
                onMouseEnter={() => indexTo(i)}
                onFocus={() => indexTo(i)}
                {...(!editing && { onClick: () => set(i) })}
              >
                <span>{v.title}</span>
                <small>{fmt(i + 1)}</small>
              </button>
            ))}
          </div>
        </div>
      )}
      {s.type === "chapters" &&
        items.map((v, i) => (
          <article key={v.id} {...props(v)}>
            {v.anchor && <span className="anchor" id={v.anchor} />}
            <div>
              <small dir="ltr">
                {fmt(i + 1)} — {fmt(items.length)}
              </small>
              <h2>{v.title}</h2>
              <p>{v.text}</p>
              {v.points?.split("|").map((x, k) => (
                <div className="fact" key={k}>
                  <small>{fmt(k + 1)}</small>
                  {x}
                </div>
              ))}
            </div>
            <Picture item={v} />
          </article>
        ))}
      {s.type === "posts" && (
        <>
          {s.showName && <h2>{s.name}</h2>}
          {items.map((v) => (
            <a key={v.id} {...props(v)} href={link(v.href)}>
              <small>{v.sub}</small>
              <div>
                <h2>{v.title}</h2>
                <span className="lineLink">
                  {v.cta}
                  <ArrowUpLeft />
                </span>
              </div>
              <Picture item={v} />
            </a>
          ))}
        </>
      )}
      {s.type === "milestones" &&
        items.map((v) => (
          <article key={v.id} {...props(v)}>
            <p>/ {v.sub}</p>
            <div>
              <small>01</small>
              <h3>{v.title}</h3>
              <div>
                {v.text.split("|").map((t, i) => (
                  <a key={i} href={link(v.href)}>
                    {t}
                    <ArrowUpLeft size={18} />
                  </a>
                ))}
              </div>
            </div>
          </article>
        ))}
    </div>
  );
}
