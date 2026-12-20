import { createProjection } from "../projection/index.js";
import { classifyElements } from "./classifyElements.js";
import { formLevels } from "../utils/formLevels.js";
import { formProjectedElement } from "../utils/formProjectedElement.js";

export function formSideProjection(model, page, direction = "north") {
  const projection = createProjection(direction, model, page);
  const { visibleElements, nonVisibleElements } = classifyElements(model.elements, projection);
  const elements = visibleElements.map((element) =>
    formProjectedElement(element, model.elements, projection, direction)
  );
  const levels = formLevels(model, projection);
  const gridAxis = direction === "north" || direction === "south" ? "y" : "x";
  const grids = [...model.grids[gridAxis]].sort((a, b) => a.at - b.at);
  const grid = direction === "north" || direction === "west" ? grids[0] : grids.at(-1);
  const view = {
    id: direction,
    number: 2,
    kind: "elevation",
    title: `Elevation / grid ${grid.name}, looking ${direction}`,
    projection: direction === "east" || direction === "west" ? "YZ" : "XZ",
    frame: projection.frame,
    visibleElementIds: visibleElements.map((element) => element.id),
    nonVisibleElementIds: nonVisibleElements.map((element) => element.id),
    dimensions: [],
    levels
  };
  return { view, projection, elements, dimensions: [], levels };
}
