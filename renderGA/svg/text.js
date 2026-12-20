import { escapeXml, formatNumber } from "./utils.js";

export function renderText(primitive) {
  return `<text x="${formatNumber(primitive.x)}" y="${formatNumber(primitive.y)}" font-family="monospace" font-size="${formatNumber(primitive.height)}" font-weight="${escapeXml(primitive.weight ?? "normal")}" text-anchor="${escapeXml(primitive.anchor ?? "start")}" fill="${escapeXml(primitive.color ?? "#202b32")}">${escapeXml(primitive.text)}</text>`;
}
