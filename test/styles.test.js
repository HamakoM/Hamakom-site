import { test } from "node:test";
import assert from "node:assert/strict";
import { len, sides, elementCss } from "../src/styles.js";
import { migrate, widget } from "../src/model.js";

test("lengths keep their unit, bare numbers use the field's unit", () => {
  assert.equal(len(12), "12px");
  assert.equal(len("12"), "12px");
  assert.equal(len(40, "%"), "40%");
  assert.equal(len(1.4, ""), "1.4");
  for (const v of ["2.5vw", "10%", "1.2em", "2rem", "50vh", "-8px"]) assert.equal(len(v), v);
  assert.equal(len("auto"), "auto");
  assert.equal(len("calc(100% - 40px)"), "calc(100% - 40px)");
  assert.equal(len("red"), null);
  assert.equal(len("1px;}body{"), null);
});

test("each spacing side moves only its own side", () => {
  // Old saved format: "top right bottom left", empty for an unset side.
  assert.deepEqual(sides("margin", " 10  "), ["margin-right:10px"]);
  assert.deepEqual(sides("margin", "5   "), ["margin-top:5px"]);
  assert.deepEqual(sides("padding", "   7"), ["padding-left:7px"]);
  assert.deepEqual(sides("padding", "1 2 3 4"), [
    "padding-top:1px",
    "padding-right:2px",
    "padding-bottom:3px",
    "padding-left:4px",
  ]);
  // New format, with a unit.
  assert.deepEqual(sides("margin", { right: 3, unit: "vw" }), ["margin-right:3vw"]);
  assert.deepEqual(sides("margin", { top: "auto", left: "calc(2px + 1%)", unit: "custom" }), [
    "margin-top:auto",
    "margin-left:calc(2px + 1%)",
  ]);
  assert.deepEqual(sides("border", { bottom: 2 }, "-width"), ["border-bottom-width:2px"]);
});

test("device values stay on their device", () => {
  const css = elementCss({ id: "w1", margins: { top: 10 }, margins_mobile: { top: 2, unit: "vw" } });
  assert.match(css, /#w1\{margin-top:10px !important\}/);
  assert.match(css, /@media \(max-width: 767px\)\{\.website #w1\{margin-top:2vw !important\}\}/);
  assert.doesNotMatch(css, /margin-right/);
});

test("star count is not the size scale", () => {
  assert.equal(widget("rating").scale, undefined);
  assert.equal(widget("rating").outOf, 5);
  // Content saved before the fix: "scale" held the star count.
  const old = { id: "r1", type: "rating", value: 4, scale: 5 };
  assert.doesNotMatch(elementCss(old), /scale:/);
  const site = { pages: [{ sections: [{ widgets: [old] }] }] };
  migrate(site);
  assert.equal(old.outOf, 5);
  assert.equal(old.scale, undefined);
  // After the move, "scale" is the general size again.
  assert.match(elementCss({ ...old, scale: 150 }), /scale:1.5/);
});
