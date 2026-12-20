import { COLORS } from "../Utils/index.js";

export function renderCanvas(canvas, drawing) {
  const bounds = canvas.getBoundingClientRect();
  if (!bounds.width || !bounds.height) return;
  const pixelRatio = window.devicePixelRatio || 1;
  canvas.width = Math.round(bounds.width * pixelRatio);
  canvas.height = Math.round(bounds.height * pixelRatio);
  const context = canvas.getContext("2d");
  const scale = Math.min(canvas.width / drawing.width, canvas.height / drawing.height);
  const offsetX = (canvas.width - drawing.width * scale) / 2;
  const offsetY = (canvas.height - drawing.height * scale) / 2;

  context.setTransform(scale, 0, 0, scale, offsetX, offsetY);
  context.clearRect(-offsetX / scale, -offsetY / scale, canvas.width / scale, canvas.height / scale);
  context.lineCap = "round";
  context.lineJoin = "round";

  for (const item of drawing.scene) {
    const style = item.style;
    context.save();
    context.strokeStyle = style.stroke || "transparent";
    context.fillStyle = style.fill || "transparent";
    context.lineWidth = style.strokeWidth || 0;
    context.setLineDash(style.dash || []);
    if (item.kind === "line") {
      context.beginPath();
      context.moveTo(item.x1, item.y1);
      context.lineTo(item.x2, item.y2);
      context.stroke();
    } else if (item.kind === "rect") {
      if (style.fill) context.fillRect(item.x, item.y, item.width, item.height);
      if (style.stroke) context.strokeRect(item.x, item.y, item.width, item.height);
    } else if (item.kind === "circle") {
      context.beginPath();
      context.arc(item.cx, item.cy, item.r, 0, Math.PI * 2);
      if (style.fill) context.fill();
      if (style.stroke) context.stroke();
    } else if (item.kind === "text") {
      drawText(context, item);
    }
    context.restore();
  }
}

function drawText(context, item) {
  const style = item.style;
  const size = style.fontSize || 2.5;
  context.font = `${style.fontWeight || "400"} ${size}px ${style.fontFamily || "Arial, sans-serif"}`;
  context.textAlign = style.anchor === "middle" ? "center" : style.anchor === "end" ? "right" : "left";
  context.textBaseline = "alphabetic";
  if (style.letterSpacing && "letterSpacing" in context) context.letterSpacing = `${style.letterSpacing}px`;
  if (style.background) {
    const metrics = context.measureText(item.value);
    const textWidth = metrics.width + (style.anchor === "middle" ? 0 : 0.4);
    const x = style.anchor === "middle" ? item.x - textWidth / 2 : style.anchor === "end" ? item.x - textWidth : item.x;
    context.fillStyle = style.background;
    context.fillRect(x - 0.4, item.y - size * 0.9, textWidth + 0.8, size * 1.25);
  }
  context.fillStyle = style.fill || COLORS.ink;
  context.fillText(item.value, item.x, item.y);
  if (style.letterSpacing && "letterSpacing" in context) context.letterSpacing = "0px";
}
