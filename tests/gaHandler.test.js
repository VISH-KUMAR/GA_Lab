import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createPage } from "../pageHandler/index.js";
import { formGAObj } from "../GAHandler/formGAObj.js";
import { createProjection } from "../GAHandler/projection/index.js";
import { formSideProjection } from "../GAHandler/sideProjection/index.js";

const model = JSON.parse(await readFile(new URL("../data/fr-01.json", import.meta.url), "utf8"));
const page = createPage(model.id, new Date("2026-12-18T12:00:00.000Z"));

test("formGAObj creates the page-first empty GA object", () => {
  const gaObj = formGAObj(model, [], new Date("2026-12-18T12:00:00.000Z"));
  assert.equal(gaObj.kind, "GAObj");
  assert.deepEqual(gaObj.dimension, { width: 420, height: 297 });
  assert.equal(gaObj.pageData.heading.text, "GENERAL ARRANGEMENT");
  assert.equal(gaObj.pageData.model.heading.props.x, 16);
  for (const key of [
    "topProjection",
    "northSideProjection",
    "southSideProjection",
    "eastSideProjection",
    "westSideProjection"
  ]) {
    assert.deepEqual(gaObj[key], { grids: [], annotations: [], elements: [], views: [] });
  }
  assert.equal("grids" in gaObj, false);
});

test("all five projection modules use shared orthographic transforms", () => {
  const top = createProjection("top", model, page);
  const north = createProjection("north", model, page);
  const south = createProjection("south", model, page);
  const east = createProjection("east", model, page);
  const west = createProjection("west", model, page);

  assert.deepEqual([top.x(0), top.y(7200)], [62, 49]);
  assert.deepEqual([north.x(0), north.y(5000)], [62, 178]);
  assert.deepEqual([south.x(12000), south.x(0)], [62, 182]);
  assert.deepEqual([east.x(0), east.x(7200)], [62, 134]);
  assert.deepEqual([west.x(7200), west.x(0)], [62, 134]);
  assert.deepEqual(
    [top.horizontalAxis, top.verticalAxis, top.depthAxis],
    [0, 1, 2]
  );
  assert.deepEqual(
    [north.horizontalAxis, north.verticalAxis, north.depthAxis],
    [0, 2, 1]
  );
});

test("side projection forms visible and non-visible element lists for a selected direction", () => {
  const result = formSideProjection(model, page, "east");
  assert.equal(result.view.id, "east");
  assert.equal(result.view.projection, "YZ");
  assert.equal(
    result.view.visibleElementIds.length + result.view.nonVisibleElementIds.length,
    model.elements.length
  );
  assert.ok(result.elements.every((element) => element.viewId === "east"));
  assert.ok(result.elements.every((element) => element.props.rotation.angle === 0));
});
