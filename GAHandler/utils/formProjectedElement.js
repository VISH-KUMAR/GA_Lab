import { formElementEdges } from "./elementEdges.js";

export function formProjectedElement(element, allElements, projection, viewId, labelData) {
  const bounds = projection.projectBox(element);

  const props = {
    x: bounds.x,
    y: bounds.y,
    width: bounds.width,
    height: bounds.height,

    rotation: {
      pivot: { x: bounds.x + bounds.width / 2, y: bounds.y + bounds.height / 2 },
      angle: 0
    },

    modelBounds: { min: [...element.min], max: [...element.max] },
    depth: bounds.depth,
    edges: formElementEdges(element, allElements, projection)
  };

  if (labelData) {
    props.labelPosition = labelData.position;
    props.label = labelData.text;
    if (labelData.leader) props.labelLeader = labelData.leader;
  }
  
  return {
    id: element.id,
    name: element.type,
    mark: element.mark,
    viewId,
    props
  };
}
