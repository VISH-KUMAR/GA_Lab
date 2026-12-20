import { escapeXml, formatNumber } from "./utils.js";

export function renderRect(primitive) {
  return `<rect x="${formatNumber(primitive.x)}" y="${formatNumber(primitive.y)}" width="${formatNumber(primitive.width)}" height="${formatNumber(primitive.height)}" fill="${escapeXml(primitive.fill ?? "none")}" stroke="${escapeXml(primitive.stroke ?? "none")}" stroke-width="${formatNumber(primitive.widthMm ?? 0)}"/>`;
}
