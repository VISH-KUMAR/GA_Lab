export function drawText(context, primitive) {
  context.save();
  context.fillStyle = primitive.color ?? "#202b32";
  context.font = `${primitive.weight ?? "normal"} ${primitive.height}px monospace`;
  context.textAlign = primitive.anchor ?? "left";
  context.textBaseline = "alphabetic";
  context.fillText(primitive.text, primitive.x, primitive.y);
  context.restore();
}
