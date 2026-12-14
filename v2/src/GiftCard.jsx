// Donation card: a floating card with the form on one side and a picture in
// the brand arch on the other. Same choice logic as the donation calculator
// (once or monthly, preset sums, another sum, a review step). Demo only: with
// no payment link it never leaves the page and never charges.
import React, { useState } from "react";
import { LockKeyhole, ChevronRight } from "lucide-react";
import { parseAmounts } from "./Donation";
import { Glyph } from "./icons";
import "./giftcard.css";


export default function GiftCard({ w, inside }) {
  const [monthly, setMonthly] = useState(!!w.monthlyFirst),
    [choice, choose] = useState(0),
    [custom, setCustom] = useState(""),
    [summary, review] = useState(false);
  const amounts = parseAmounts(monthly ? w.monthlyAmounts : w.amounts);
  const other = choice < 0 || !amounts.length;
  const amount = other ? Number(custom) : amounts[choice] || amounts[0];
  const currency = w.currency || "₪";
  const selected = monthly ? w.monthlyTitle : w.onceTitle;
  const caption = monthly ? w.monthlyCaption : w.onceCaption;
  const message =
    (other ? "" : (monthly ? w.monthlyImpact : w.impact)?.split("|")[choice]) ||
    w.genericImpact;
  // Demo only, like the donation calculator: no payment link is ever opened.
  const badges = Array.isArray(w.badges) ? w.badges.filter((b) => b.title || b.text) : [];
  const count = amounts.length + 1;
  function switchTo(m) {
    setMonthly(m);
    choose(0);
    setCustom("");
    review(false);
  }
  return (
    <div className="gcWrap">
      <div
        className={"giftCardBox shape-" + (w.artShape || "arch") + " side-" + (w.artSide || "end") + " m-" + (w.artMobile || "top")}
      >
        <form
          className="giftCardForm"
          onSubmit={(e) => {
            e.preventDefault();
            if (amount > 0 && Number.isFinite(amount)) review(true);
          }}
        >
          <div className="gcIntro">
            {w.kicker && <div className="label">{w.kicker}</div>}
            <h2>{w.title}</h2>
            {w.text && <p>{w.text}</p>}
          </div>
          {!summary ? (
            <>
              <div className="gcFreq" role="radiogroup" aria-label="תדירות התרומה">
                {[true, false].map((m) => (
                  <button
                    key={String(m)}
                    type="button"
                    role="radio"
                    aria-checked={monthly === m}
                    onClick={() => switchTo(m)}
                  >
                    {m ? w.monthlyTitle : w.onceTitle}
                  </button>
                ))}
              </div>
              {caption && (
                <div key={selected} className="gcNote" aria-live="polite">
                  {caption}
                </div>
              )}
              <div
                className="gcSums"
                role="radiogroup"
                aria-label="סכום התרומה"
                style={{ "--num": Math.min(4, count) }}
              >
                {amounts.map((a, i) => (
                  <button
                    key={a}
                    type="button"
                    role="radio"
                    aria-checked={!other && i === choice}
                    onClick={() => choose(i)}
                  >
                    <bdi>
                      {a.toLocaleString("he-IL")} {currency}
                    </bdi>
                  </button>
                ))}
                <button type="button" role="radio" aria-checked={other} onClick={() => choose(-1)}>
                  {w.other}
                </button>
              </div>
              {other && (
                <label className="gcCustom">
                  {w.customLabel}
                  <input
                    required
                    type="number"
                    inputMode="decimal"
                    min="1"
                    max="10000000"
                    step="1"
                    value={custom}
                    onChange={(e) => setCustom(e.target.value)}
                  />
                  {currency}
                </label>
              )}
              <div key={message} className="gcNote impact" aria-live="polite">
                {message?.replaceAll("{amount}", String(amount || ""))}
              </div>
              <button className="gcNext">{w.next}</button>
            </>
          ) : (
            <div className="gcReview">
              <strong>
                {selected} ·{" "}
                <bdi>
                  {amount.toLocaleString("he-IL")} {currency}
                </bdi>
              </strong>
              <p>{w.unconfigured}</p>
              <button type="button" className="gcBack" onClick={() => review(false)}>
                <ChevronRight size={16} />
                {w.back}
              </button>
            </div>
          )}
          {w.secure && (
            <small className="gcSecure">
              <LockKeyhole size={14} />
              {w.secure}
            </small>
          )}
        </form>
        <div className="giftCardArt" aria-hidden={w.src ? undefined : "true"}>
          {w.src && <img loading="lazy" src={w.src} alt={w.alt || ""} />}
        </div>
      </div>
      {badges.length > 0 && (
        <ul className="gcBadges">
          {badges.map((b, i) => (
            <li key={i}>
              {b.icon && <Glyph name={b.icon} size={22} />}
              <span>
                {b.title && <strong>{b.title}</strong>}
                {b.text && <small>{b.text}</small>}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
