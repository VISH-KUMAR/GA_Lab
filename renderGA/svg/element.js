import { renderLine } from "./line.js";
import { formatNumber } from "./utils.js";

export function renderElement(element) {
  const angle = element.rotation?.angle ?? 0;
  const pivot = element.rotation?.pivot ?? { x: 0, y: 0 };
  
  const transform = angle
    ? ` transform="rotate(${formatNumber(angle)} ${formatNumber(pivot.x)} ${formatNumber(pivot.y)})"`
    : "";

  const edges = element.edges.map((edge) => renderLine({
    kind: "line",
    x1: edge.start.x,
    y1: edge.start.y,
    x2: edge.end.x,
    y2: edge.end.y,
    stroke: edge.visibility === "hidden" ? "#7e8a90" : "#202b32",
    widthMm: edge.visibility === "hidden" ? 0.14 : 0.2,
    dash: edge.visibility === "hidden" ? [1.1, 0.7] : []
  })).join("");

  return `<g${transform}>${edges}</g>`;
}
