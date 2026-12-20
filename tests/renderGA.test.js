import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { formGA } from "../GAHandler/index.js";
import { renderGA } from "../renderGA/index.js";

const model = JSON.parse(await readFile(new URL("../data/fr-01.json", import.meta.url), "utf8"));

test("Canvas renderer paints page and both projection-scoped sections", () => {
  const labels = [];
  const context = {
    setTransform() {},
    clearRect() {},
    setLineDash() {},
    beginPath() {},
    moveTo() {},
    lineTo() {},
    stroke() {},
    fillRect() {},
    strokeRect() {},
    arc() {},
    fill() {},
    save() {},
    restore() {},
    translate() {},
    rotate() {},
    fillText(value) { labels.push(value); }
  };
  const canvas = {
    width: 0,
    height: 0,
    getBoundingClientRect: () => ({ width: 840, height: 594 }),
    getContext: () => context
  };
  const hadWindow = "window" in globalThis;
  const previousWindow = globalThis.window;

  globalThis.window = { devicePixelRatio: 1 };
  try {
    renderGA(canvas, formGA(model, [], new Date("2026-12-18T12:00:00.000Z")));
  } finally {
    if (hadWindow) globalThis.window = previousWindow;
    else delete globalThis.window;
  }

  assert.equal(canvas.width, 840);
  assert.equal(canvas.height, 594);
  assert.ok(labels.includes("01  PLAN  /  LOOKING DOWN"));
  assert.ok(labels.includes("02  ELEVATION / GRID 1, LOOKING NORTH"));
});
