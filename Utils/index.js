export const COLORS = Object.freeze({
  ink: "#203a3d",
  soft: "#668078",
  grid: "#a9b7ae",
  lightGrid: "#d4ddd6",
  accent: "#8da98c",
  paper: "#fffef9",
});

export function createDrawingContext() {
  const scene = [];
  const add = (kind, values, style = {}) => scene.push({ kind, ...values, style });

  return {
    scene,
    line: (x1, y1, x2, y2, style = {}) => add("line", { x1, y1, x2, y2 }, style),
    text: (x, y, value, style = {}) => add("text", { x, y, value: String(value) }, style),
    rect: (x, y, width, height, style = {}) => add("rect", { x, y, width, height }, style),
    circle: (cx, cy, r, style = {}) => add("circle", { cx, cy, r }, style),
  };
}
