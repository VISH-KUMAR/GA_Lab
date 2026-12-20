import test from "node:test";
import assert from "node:assert/strict";
import { checkGrids, checkColumnGridAlignment, findNearestGrid } from "../dataChecker/gridsCheck.js";
import {
  checkElements,
  checkDoubleTeeBearing,
  findDuplicateBoundsWarnings
} from "../dataChecker/elementsCheck.js";
import { hasValidBounds, haveSameBounds } from "../dataChecker/util.js";
import { checkModel } from "../dataChecker/index.js";

test("grid checks report invalid axes without modifying the grids", () => {
  const grids = {
    x: [{ name: "A", at: 0 }, { name: "A", at: 0 }],
    y: [{ name: "1", at: 0 }]
  };
  const original = structuredClone(grids);
  const result = checkGrids(grids);
  assert.ok(result.errors.some((error) => error.includes("Duplicate x-grid name")));
  assert.ok(result.errors.some((error) => error.includes("Duplicate x-grid coordinate")));
  assert.ok(result.errors.some((error) => error.includes("At least two y-grids")));
  assert.deepEqual(grids, original);
});

test("grid alignment and nearest-grid helpers are pure", () => {
  const elements = [{ id: "COL-01", type: "column", min: [0, -200, 0], max: [400, 200, 4500] }];
  const grids = {
    x: [{ name: "A", at: 0 }, { name: "B", at: 6000 }],
    y: [{ name: "1", at: 0 }, { name: "2", at: 7200 }]
  };
  const before = structuredClone({ elements, grids });
  assert.equal(findNearestGrid(grids.x, 200).grid.name, "A");
  assert.ok(checkColumnGridAlignment(elements, grids).some((warning) => warning.includes("COL-01 centre is 200 mm")));
  assert.deepEqual({ elements, grids }, before);
});

test("element checks expose pure bounds, duplicate, and bearing helpers", () => {
  const box = { id: "DT-01", type: "double_tee", mark: "DT1", min: [0, 0, 4500], max: [6000, 2400, 5000] };
  const duplicate = { ...box, id: "DT-02", min: [...box.min], max: [...box.max] };
  const beamA = { id: "BM-01", type: "beam", mark: "B1", min: [-100, 0, 3900], max: [100, 2400, 4500] };
  const beamB = { id: "BM-02", type: "beam", mark: "B1", min: [5900, 0, 3900], max: [6100, 2400, 4500] };
  const elements = [box, duplicate, beamA, beamB];
  const before = structuredClone(elements);

  assert.equal(hasValidBounds(box), true);
  assert.equal(haveSameBounds(box, duplicate), true);
  assert.equal(findDuplicateBoundsWarnings(elements).length, 1);
  assert.deepEqual(checkDoubleTeeBearing(elements), []);
  assert.deepEqual(checkElements(elements).errors, []);
  assert.deepEqual(elements, before);
});

test("coordinator combines checker modules and handles non-object input", () => {
  assert.deepEqual(checkModel(null), { errors: ["Model must be a JSON object."], warnings: [] });
  const result = checkModel({ id: "x", grids: {}, elements: [] });
  assert.ok(result.errors.some((error) => error.includes("Grids must contain x and y arrays")));
  assert.ok(result.errors.some((error) => error.includes("at least one element")));
});
