import { boxKey } from "../../Utils/format.js";
import { createProjection } from "../projection/index.js";
import { classifyElements } from "./classifyElements.js";
import { formDimensions } from "../utils/formDimensions.js";
import { formProjectedElement } from "../utils/formProjectedElement.js";

// View 3d model from top
export function formTopProjection(model, page) {
  const projection = createProjection("top", model, page);
  
  const { visibleElements, nonVisibleElements } = classifyElements(model.elements, projection);
  
  const counts = countBounds(model.elements);
  const midpointY = (Math.min(...model.grids.y.map((grid) => grid.at)) +
    Math.max(...model.grids.y.map((grid) => grid.at))) / 2;
  
  const occurrences = new Map();
  
  const elements = visibleElements.map((element) => {
    const key = boxKey(element);
    
    const occurrence = occurrences.get(key) ?? 0;
    occurrences.set(key, occurrence + 1);
    
    const bounds = projection.projectBox(element);
    const duplicateCount = counts.get(key) ?? 1;

    const rowOffset = element.type === "column" ? ((element.min[1] + element.max[1]) / 2 >= midpointY ? 3 : -3) : 0;
    
    const position = {
      x: bounds.x + bounds.width / 2 + (element.type === "column" || element.type === "beam" ? 6 : 0),
      y: bounds.y + bounds.height / 2 + rowOffset + (duplicateCount > 1 ? (occurrence ? 2 : -2) : 0)
    };

    const label = duplicateCount > 1 ? `${element.mark} x${duplicateCount}` : element.mark;
    
    return formProjectedElement(element, model.elements, projection, "top", { text: label, position });
  });

  const dimensions = formDimensions(model, projection);
  
  const view = {
    id: "top",
    kind: "plan",
    title: "Plan / looking down",
    projection: "XY",
    frame: projection.frame,
    visibleElementIds: visibleElements.map((element) => element.id),
    nonVisibleElementIds: nonVisibleElements.map((element) => element.id),
    dimensions,
    levels: []
  };

  return { view, projection, elements, dimensions, levels: [] };
}

function countBounds(elements) {
  const counts = new Map();
  
  for (const element of elements) {
    const key = boxKey(element);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return counts;
}
