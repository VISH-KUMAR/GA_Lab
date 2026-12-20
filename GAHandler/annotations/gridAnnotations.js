import {
  GRID_BUBBLE_RADIUS_MM,
  GRID_BUBBLE_TEXT_HEIGHT_MM
} from "../grids/constants.js";

export function formGridAnnotations(grids) {
  return grids.map((grid) => ({
    id: `${grid.id}:bubble`,
    viewId: grid.viewId,
    kind: "gridBubble",
    text: grid.name,
    props: {
      x: grid.bubble.x,
      y: grid.bubble.y,
      radius: GRID_BUBBLE_RADIUS_MM,
      textHeight: GRID_BUBBLE_TEXT_HEIGHT_MM
    }
  }));
}
