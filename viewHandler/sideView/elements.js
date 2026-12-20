import { COLORS } from "../../Utils/index.js";
import { getElementStyle } from "../utils/elementStyle.js";
import { isCoveredInElevation } from "../utils/visibility.js";

export function drawElevationElements(context, elements, projection) {
  const ordered = [...elements].sort((a, b) => b.min[1] - a.min[1]);
  for (const element of ordered) {
    drawElevationElement(context, element, projection, isCoveredInElevation(element, elements));
  }
}

function drawElevationElement({ rect }, element, { elevationX, elevationY }, hidden) {
  const appearance = getElementStyle(element.type);
  const x = elevationX(element.min[0]);
  const y = elevationY(element.max[2]);
  const width = (element.max[0] - element.min[0]) * 0.01;
  const height = (element.max[2] - element.min[2]) * 0.01;

  rect(x, y, width, height, {
    fill: appearance.fill,
    stroke: hidden ? COLORS.soft : COLORS.ink,
    strokeWidth: appearance.strokeWidth,
    dash: hidden ? [1.2, 0.9] : [],
  });
}
