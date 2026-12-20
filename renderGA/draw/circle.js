export function drawCircle(context, primitive) {
  context.save();
  
  context.lineWidth = primitive.widthMm ?? 0;
  context.strokeStyle = primitive.stroke ?? "#202b32";
  context.fillStyle = primitive.fill ?? "#202b32";

  context.setLineDash(primitive.dash ?? []);

  context.beginPath();
  context.arc(primitive.cx, primitive.cy, primitive.r, 0, Math.PI * 2);

  if (primitive.fill && primitive.fill !== "none") context.fill();
  if (primitive.stroke && primitive.stroke !== "none") context.stroke();

  context.restore();
}
