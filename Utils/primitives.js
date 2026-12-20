export const line = (x1, y1, x2, y2, options = {}) => ({
  kind: "line", x1, y1, x2, y2,
  stroke: options.stroke ?? "#202b32",
  widthMm: options.widthMm ?? 0.18,
  dash: options.dash ?? []
});

export const rect = (x, y, width, height, options = {}) => ({
  kind: "rect", x, y, width, height,
  stroke: options.stroke ?? "none",
  fill: options.fill ?? "none",
  widthMm: options.widthMm ?? 0
});

export const circle = (cx, cy, r, options = {}) => ({
  kind: "circle", cx, cy, r,
  stroke: options.stroke ?? "#202b32",
  fill: options.fill ?? "none",
  widthMm: options.widthMm ?? 0.18
});

export const text = (x, y, value, options = {}) => ({
  kind: "text", x, y, text: String(value),
  height: options.height ?? 2.5,
  anchor: options.anchor ?? "start",
  weight: options.weight ?? "normal",
  color: options.color ?? "#202b32"
});

export function textTag(items, x, y, value, height = 2.5) {
  const label = String(value);
  const width = Math.max(height * 1.8, label.length * height * 0.58 + 1.4);
  items.push(rect(x - width / 2, y - height * 0.76, width, height * 1.15, { fill: "#ffffff" }));
  items.push(text(x, y, label, { height, anchor: "middle", weight: "bold" }));
}

export function bubble(items, x, y, value) {
  items.push(circle(x, y, 2.5, { fill: "#ffffff", widthMm: 0.18 }));
  items.push(text(x, y + 0.75, value, { height: 2.1, anchor: "middle", weight: "bold" }));
}
