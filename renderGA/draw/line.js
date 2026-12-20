export function drawLine(context, primitive) {
  context.save();
  context.lineWidth = primitive.widthMm ?? 0;
  context.strokeStyle = primitive.stroke ?? "#202b32";
  context.setLineDash(primitive.dash ?? []);

  context.beginPath();
  context.moveTo(primitive.x1, primitive.y1);
  context.lineTo(primitive.x2, primitive.y2);
  context.stroke();

  context.restore();
}
