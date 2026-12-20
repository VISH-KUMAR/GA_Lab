export function drawRect(context, primitive) {
  context.save();
  context.lineWidth = primitive.widthMm ?? 0;
  context.strokeStyle = primitive.stroke ?? "#202b32";
  context.fillStyle = primitive.fill ?? "#202b32";
  context.setLineDash(primitive.dash ?? []);

  if (primitive.fill && primitive.fill !== "none") {
    context.fillRect(primitive.x, primitive.y, primitive.width, primitive.height);
  }

  if (primitive.stroke && primitive.stroke !== "none") {
    context.strokeRect(primitive.x, primitive.y, primitive.width, primitive.height);
  }

  context.restore();
}
