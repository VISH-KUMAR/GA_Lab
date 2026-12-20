import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { validateModel } from "../dataChecker/index.js";
import { createDrawing } from "../renderer/index.js";
import { drawingToSvg } from "../renderer/svg.js";

const sample = JSON.parse(await readFile(new URL("../data/fr-01.json", import.meta.url), "utf8"));

test("accepts the supplied model and reports its duplicated tee bounds as a warning", () => {
  const result = validateModel(sample);
  assert.deepEqual(result.errors, []);
  assert.equal(result.warnings.length, 1);
});

test("rejects duplicate ids and invalid element bounds", () => {
  const model = structuredClone(sample);
  model.elements[1].id = model.elements[0].id;
  model.elements[1].max[2] = model.elements[1].min[2];

  const result = validateModel(model);
  assert.ok(result.errors.some((message) => message.includes("id \"COL-01\" is duplicated")));
  assert.ok(result.errors.some((message) => message.includes("smaller than max")));
});

test("exports the plotted drawing in physical A3 millimetres", () => {
  const drawing = createDrawing(sample, new Date("2026-12-20T00:00:00Z"));
  const svg = drawingToSvg(drawing);

  assert.match(svg, /width="420mm" height="297mm" viewBox="0 0 420 297"/);
  assert.match(svg, /FR-01/);
  assert.match(svg, /\+4\.500/);
  assert.match(svg, /<rect/);
  assert.match(svg, /stroke-dasharray=/);
});
