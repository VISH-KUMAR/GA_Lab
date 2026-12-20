import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { checkModel } from "../dataChecker/index.js";
import { formGA } from "../GAHandler/index.js";
import { toSvg } from "../renderGA/index.js";

const model = JSON.parse(await readFile(new URL("../data/fr-01.json", import.meta.url), "utf8"));

test("FR-01 is drawable and reports its known data-quality warnings", () => {
  const result = checkModel(model);
  assert.deepEqual(result.errors, []);
  assert.ok(result.warnings.some((warning) => warning.includes("DT-07") && warning.includes("DT-02")));
  assert.ok(result.warnings.some((warning) => warning.includes("DT-05") && warning.includes("80 mm")));
  assert.ok(result.warnings.some((warning) => warning.includes("COL-06") && warning.includes("50 mm")));
});

test("validation rejects malformed boxes and duplicate ids", () => {
  const invalid = structuredClone(model);
  invalid.elements[0].max = [200, 200, 0];
  invalid.elements[1].id = invalid.elements[0].id;
  const { errors } = checkModel(invalid);
  assert.ok(errors.some((error) => error.includes("min must be less than max")));
  assert.ok(errors.some((error) => error.includes("Duplicate element id")));
});

test("GAObj contains page data, grids, annotations, and projected elements", () => {
  const result = checkModel(model);
  const gaObj = formGA(model, result.warnings, new Date("2026-12-18T12:00:00.000Z"));
  assert.equal(gaObj.kind, "GAObj");
  assert.deepEqual([gaObj.dimension.width, gaObj.dimension.height], [420, 297]);
  assert.equal(gaObj.pageData.scale.text, "1:100");
  const plan = gaObj.topProjection;
  const elevation = gaObj.northSideProjection;
  assert.deepEqual(plan.views.map((view) => view.kind), ["plan"]);
  assert.deepEqual(elevation.views.map((view) => view.kind), ["elevation"]);
  assert.ok(plan.views[0].nonVisibleElementIds.includes("DT-07"));
  assert.ok(elevation.views[0].nonVisibleElementIds.length > 0);
  assert.ok(plan.elements.length < model.elements.length);
  assert.ok([...plan.elements, ...elevation.elements].every((element) =>
    Number.isFinite(element.props.x) && Number.isFinite(element.props.y) &&
    element.props.width > 0 && element.props.height > 0 &&
    element.props.modelBounds.min.length === 3 &&
    element.props.rotation.pivot.x >= 0
  ));
  assert.ok(plan.grids.length > 0);
  assert.ok(elevation.grids.length > 0);
  assert.ok(plan.annotations.some((annotation) => annotation.text === "DT1 x2"));
  assert.ok([...plan.annotations, ...elevation.annotations].every((annotation) =>
    Object.values(annotation.props).filter((value) => typeof value === "number").every(Number.isFinite)
  ));
  assert.ok(elevation.views[0].levels.some((level) => level.label === "+4.500  TOP OF COLUMN"));
  assert.equal("grids" in gaObj, false);
  assert.equal("annotations" in gaObj, false);
  assert.equal("elements" in gaObj, false);
  assert.equal("views" in gaObj, false);
  assert.equal(gaObj.pageData.date.text, "2026-12-18");
});

test("elevation levels follow supplied column and double-tee bounds", () => {
  const adjusted = structuredClone(model);
  for (const element of adjusted.elements) {
    if (element.type === "column") element.max[2] = 4200;
    if (element.type === "double_tee") element.max[2] = 5200;
  }
  const gaObj = formGA(adjusted);
  const levels = gaObj.northSideProjection.views[0].levels;
  assert.ok(levels.some((level) => level.label === "+4.200  TOP OF COLUMN"));
  assert.ok(levels.some((level) => level.label === "+5.200  TOP OF DOUBLE TEE"));
});

for (const side of ["north", "south", "east", "west"]) {
  test(`GAObj includes the ${side} elevation and excludes other side views`, () => {
    const gaObj = formGA(model, [], new Date("2026-12-18T12:00:00.000Z"), side);
    const selectedSection = gaObj[`${side}SideProjection`];

    assert.equal(selectedSection.views.length, 1);
    assert.equal(selectedSection.views[0].id, side);
    assert.ok(selectedSection.grids.length > 0);
    assert.ok(selectedSection.elements.length > 0);
    for (const otherSide of ["north", "south", "east", "west"].filter((item) => item !== side)) {
      assert.equal(gaObj[`${otherSide}SideProjection`].views.length, 0);
      assert.equal(gaObj[`${otherSide}SideProjection`].elements.length, 0);
    }
  });
}

for (const sampleName of ["fr-02.json", "fr-03.json"]) {
  test(`${sampleName} validates and builds separate projection sections`, async () => {
    const sample = JSON.parse(await readFile(new URL(`../data/${sampleName}`, import.meta.url), "utf8"));
    const result = checkModel(sample);
    assert.deepEqual(result.errors, []);
    assert.deepEqual(result.warnings, []);

    const gaObj = formGA(sample, result.warnings);
    assert.equal(gaObj.modelId, sample.id);
    assert.ok(gaObj.topProjection.grids.length > 0);
    assert.ok(gaObj.topProjection.elements.length > 0);
    assert.ok(gaObj.northSideProjection.grids.length > 0);
    assert.ok(gaObj.northSideProjection.elements.length > 0);
  });
}

test("SVG declares physical A3 dimensions and preserves dashed hidden lines", () => {
  const result = checkModel(model);
  const svg = toSvg(formGA(model, result.warnings, new Date("2026-12-18T12:00:00.000Z")));
  assert.match(svg, /width="420mm" height="297mm" viewBox="0 0 420 297"/);
  assert.match(svg, /stroke-dasharray="/);
  assert.match(svg, /GENERAL ARRANGEMENT/);
});
