/**
 * Projects a box's perimeter and marks segments hidden by nearer, overlapping boxes.
 * Visibility is an axis-aligned overlap approximation, not exact hidden-line removal.
 */
export function formElementEdges(element, allElements, projection) {
  const hAxis = projection.horizontalAxis;
  const vAxis = projection.verticalAxis;
  
  const minH = element.min[hAxis];
  const maxH = element.max[hAxis];
  const minV = element.min[vAxis];
  const maxV = element.max[vAxis];

  // Describe the box's four perimeter edges in model-axis coordinates.
  const definitions = [
    { axis: hAxis, fixedAxis: vAxis, fixed: maxV, start: minH, end: maxH, horizontal: true },
    { axis: hAxis, fixedAxis: vAxis, fixed: minV, start: minH, end: maxH, horizontal: true },
    { axis: vAxis, fixedAxis: hAxis, fixed: minH, start: minV, end: maxV, horizontal: false },
    { axis: vAxis, fixedAxis: hAxis, fixed: maxH, start: minV, end: maxV, horizontal: false }
  ];

  // Only nearer elements that overlap this element's projected bounds can occlude it.
  const occluders = allElements.filter((candidate) =>
    candidate !== element && projection.isInFront(candidate, element) &&
    overlapsProjection(element, candidate, projection)
  );

  const edges = [];

  for (const definition of definitions) {
    const cuts = [definition.start, definition.end];

    // Split an edge where an occluder begins or ends so each segment can be classified.
    for (const occluder of occluders) {
      const low = Math.max(definition.start, occluder.min[definition.axis]);
      const high = Math.min(definition.end, occluder.max[definition.axis]);

      if (high <= low || definition.fixed <= occluder.min[definition.fixedAxis] ||
        definition.fixed >= occluder.max[definition.fixedAxis]) continue;

      cuts.push(low, high);
    }

    cuts.sort((a, b) => a - b);
    
    // Discard nearly identical cuts to avoid generating tiny sliver segments.
    const uniqueCuts = cuts.filter((value, index) => index === 0 || value - cuts[index - 1] > 0.01);

    for (let index = 0; index < uniqueCuts.length - 1; index += 1) {
      const start = uniqueCuts[index];
      const end = uniqueCuts[index + 1];
      const middle = (start + end) / 2;
      
      // The midpoint represents the whole segment because its endpoints are occlusion boundaries.
      const hidden = occluders.some((occluder) =>
        middle > occluder.min[definition.axis] && middle < occluder.max[definition.axis] &&
        definition.fixed > occluder.min[definition.fixedAxis] &&
        definition.fixed < occluder.max[definition.fixedAxis]
      );

      const startPoint = definition.horizontal
        ? { x: projection.x(start), y: projection.y(definition.fixed) }
        : { x: projection.x(definition.fixed), y: projection.y(start) };

      const endPoint = definition.horizontal
        ? { x: projection.x(end), y: projection.y(definition.fixed) }
        : { x: projection.x(definition.fixed), y: projection.y(end) };
    
      edges.push({ start: startPoint, end: endPoint, visibility: hidden ? "hidden" : "visible" });
    }
  }

  return edges;
}

function overlapsProjection(a, b, projection) {
  const aBounds = projection.projectBox(a);
  const bBounds = projection.projectBox(b);
  
  // Require positive-area overlap in both projected directions.
  return aBounds.x < bBounds.x + bBounds.width &&
    aBounds.x + aBounds.width > bBounds.x &&
    aBounds.y < bBounds.y + bBounds.height &&
    aBounds.y + aBounds.height > bBounds.y;
}
