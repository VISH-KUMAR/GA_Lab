export function drawElement(context, element) {
  context.save();
  const rotation = element.rotation ?? { pivot: { x: 0, y: 0 }, angle: 0 };

  if (rotation.angle) {
    context.translate(rotation.pivot.x, rotation.pivot.y);
    context.rotate(rotation.angle * Math.PI / 180);
    context.translate(-rotation.pivot.x, -rotation.pivot.y);
  }

  for (const edge of element.edges) {
    context.save();
    
    context.strokeStyle = edge.visibility === "hidden" ? "#7e8a90" : "#202b32";
    context.lineWidth = edge.visibility === "hidden" ? 0.14 : 0.2;
    context.setLineDash(edge.visibility === "hidden" ? [1.1, 0.7] : []);

    context.beginPath();
    context.moveTo(edge.start.x, edge.start.y);
    context.lineTo(edge.end.x, edge.end.y);
    context.stroke();

    context.restore();
  }

  context.restore();
}
