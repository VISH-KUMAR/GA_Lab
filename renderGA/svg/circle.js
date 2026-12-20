import { escapeXml, formatNumber } from "./utils.js";

export function renderCircle(primitive) {
  return `<circle cx="${formatNumber(primitive.cx)}" cy="${formatNumber(primitive.cy)}" r="${formatNumber(primitive.r)}" fill="${escapeXml(primitive.fill ?? "none")}" stroke="${escapeXml(primitive.stroke ?? "none")}" stroke-width="${formatNumber(primitive.widthMm ?? 0)}"/>`;
}
