import { COLORS } from "../../Utils/index.js";
import { getElementStyle } from "../utils/elementStyle.js";
import { isCoveredInPlan } from "../utils/visibility.js";

export function drawPlanElements(context, elements, projection) {
  const ordered = [...elements].sort((a, b) => a.min[2] - b.min[2]);
  for (const element of ordered) {
    drawPlanElement(context, element, projection, isCoveredInPlan(element, elements));
  }
}

function drawPlanElement({ rect, text }, element, { planX, planY }, hidden) {
  const appearance = getElementStyle(element.type);
  const x = planX(element.min[0]);
  const y = planY(element.max[1]);
  const width = (element.max[0] - element.min[0]) * 0.01;
  const height = (element.max[1] - element.min[1]) * 0.01;

  rect(x, y, width, height, {
    fill: appearance.fill,
    stroke: hidden ? COLORS.soft : COLORS.ink,
    strokeWidth: appearance.strokeWidth,
    dash: hidden ? [1.2, 0.9] : [],
  });
  text(x + width / 2, y + height / 2 + 0.85, element.mark, {
    fontSize: 2.5,
    anchor: "middle",
    fill: COLORS.ink,
    fontWeight: "bold",
    background: appearance.fill,
  });
}
