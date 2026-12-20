import { escapeXml, formatNumber } from "./utils.js";

export function renderLine(primitive) {
  const dash = primitive.dash?.length
    ? ` stroke-dasharray="${primitive.dash.map(formatNumber).join(" ")}"`
    : "";

  return `<line x1="${formatNumber(primitive.x1)}" y1="${formatNumber(primitive.y1)}" x2="${formatNumber(primitive.x2)}" y2="${formatNumber(primitive.y2)}" stroke="${escapeXml(primitive.stroke ?? "#202b32")}" stroke-width="${formatNumber(primitive.widthMm ?? 0)}"${dash}/>`;
}
