import React, { useState } from "react";
import { LockKeyhole, ArrowUpLeft, ChevronRight } from "lucide-react";
import "./donation.css";
import { len } from "./styles";
const L = (v) => len(v) ?? undefined;

export const parseAmounts = (value) =>
  [
    ...new Set(
      String(value || "")
        .split(",")
        .map(Number)
        .filter((x) => Number.isFinite(x) && x > 0),
    ),
  ].slice(0, 8);
export default function Donation({ w, inside }) {
  const [monthly, frequency] = useState(!!w.monthlyFirst),
    [choice, choose] = useState(0),
    [custom, setCustom] = useState(""),
    [summary, review] = useState(false);
  const parts = (w.title || "").trim().split(/\s+/);
  const last = parts.pop();
  const amounts = parseAmounts(monthly ? w.monthlyAmounts : w.amounts);
  const other = choice < 0 || !amounts.length,
    amount = other ? Number(custom) : amounts[choice] || amounts[0];
  const options = monthly ? w.monthlyCaption : w.onceCaption;
  const message =
    (monthly ? w.monthlyImpact : w.impact)?.split("|")[choice] ||
    w.genericImpact;
  const selected = monthly ? w.monthlyTitle : w.onceTitle;
  const currency = w.currency || "₪";
  const url = (monthly ? w.monthlyUrl : w.onceUrl)
    ?.trim()
    .replaceAll("{amount}", String(amount))
    .replaceAll("{frequency}", monthly ? "monthly" : "once");
  const ready = false;
  function switchFrequency(m) {
    frequency(m);
    choose(0);
    setCustom("");
  }
  return (
    <div
      className="giving"
      style={{
        "--action": w.actionColor,
        "--tint": w.tint,
        "--soft": w.surface,
        "--round": L(w.radius),
      }}
    >
      <picture className="giftImage">
        <source media="(max-width: 800px)" srcSet={w.mobileSrc || w.src} />
        <img loading="lazy" src={w.src || null} alt={w.alt || w.title} />
      </picture>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (amount > 0 && Number.isFinite(amount)) review(true);
        }}
      >
        <div className="giftIntro">
          {w.kicker && <div className="label">{w.kicker}</div>}
          <h2>
            {w.emphasize ? (
              <>
                {parts.join(" ")} <em>{last}</em>
              </>
            ) : (
              w.title
            )}
          </h2>
          <p>
            {w.text}
            {monthly ? " " + w.monthlySuffix : ""}
          </p>
        </div>
        {!summary ? (
          <div className="giftChoose">
            <div className="freq" role="group" aria-label="תדירות התרומה">
              {[true, false].map((m) => (
                <button
                  key={String(m)}
                  type="button"
                  aria-pressed={monthly === m}
                  onClick={() => switchFrequency(m)}
                >
                  <i aria-hidden="true" />
                  {m ? w.monthlyTitle : w.onceTitle}
                </button>
              ))}
            </div>
            <div key={selected} className="giftNote" aria-live="polite">
              {options}
            </div>
            <div
              className="sums"
              style={{ "--num": Math.min(4, amounts.length + 1) }}
              role="group"
              aria-label="סכום התרומה"
            >
              {amounts.map((a, i) => (
                <button
                  key={a}
                  type="button"
                  aria-pressed={i === choice}
                  onClick={() => choose(i)}
                >
                  <bdi>
                    {a.toLocaleString("he-IL")} {currency}
                  </bdi>
                </button>
              ))}
              <button
                type="button"
                aria-pressed={other}
                onClick={() => choose(-1)}
              >
                {w.other}
              </button>
            </div>
            {other && (
              <label className="customGift">
                {w.customLabel}
                <input
                  required
                  autoFocus
                  type="number"
                  inputMode="decimal"
                  min="0.01"
                  max="10000000"
                  step="0.01"
                  value={custom}
                  onChange={(e) => setCustom(e.target.value)}
                />
                {currency}
              </label>
            )}
            <div key={message} className="giftNote" aria-live="polite">
              {message?.replaceAll("{amount}", String(amount))}
            </div>
          </div>
        ) : (
          <div className="giftReview">
            <strong>
              {selected} ·{" "}
              <bdi>
                {amount.toLocaleString("he-IL")} {currency}
              </bdi>
            </strong>
            <p>{ready ? w.summary : w.unconfigured}</p>
            <button type="button" onClick={() => review(false)}>
              <ChevronRight />
              {w.back}
            </button>
          </div>
        )}
        <div className="giftFoot">
          {!summary ? (
            <button className="giftNext lineLink">
              {w.next}
              <ArrowUpLeft size={20} />
            </button>
          ) : (
            ready && (
              <a
                className="giftNext lineLink"
                target="_blank"
                rel="noopener noreferrer"
                href={url}
                onClick={(e) => {
                  if (inside) e.preventDefault();
                }}
              >
                {w.pay}
                <ArrowUpLeft size={18} />
              </a>
            )
          )}
          <div className="giftSecure">
            {w.secure && (
              <small>
                <LockKeyhole />
                {w.secure}
              </small>
            )}
            <div className="paymentMarks">
              {[w.paypal, w.bit, w.credit].filter(Boolean).map((src, i) => (
                <img key={i} alt="" src={src} />
              ))}
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
