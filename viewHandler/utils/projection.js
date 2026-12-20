import { PAPER_SCALE } from "../../pageHandler/size.js";
import { VIEW_LAYOUT } from "../../pageHandler/margin.js";

export function getModelExtents(model) {
  const points = model.elements.flatMap((element) => [element.min, element.max]);
  const xGrid = model.grids.x;
  const yGrid = model.grids.y;

  return {
    minX: Math.min(...points.map(([x]) => x), xGrid[0].at),
    maxX: Math.max(...points.map(([x]) => x), xGrid.at(-1).at),
    minY: Math.min(...points.map(([, y]) => y), yGrid[0].at),
    maxY: Math.max(...points.map(([, y]) => y), yGrid.at(-1).at),
    minZ: Math.min(0, ...points.map(([, , z]) => z)),
    maxZ: Math.max(...points.map(([, , z]) => z)),
  };
}

export function createProjection(model) {
  const extents = getModelExtents(model);
  const xOrigin = model.grids.x[0].at;
  const yOrigin = model.grids.y[0].at;

  return {
    ...extents,
    planX: (x) => VIEW_LAYOUT.planOriginX + (x - xOrigin) * PAPER_SCALE,
    planY: (y) => VIEW_LAYOUT.planOriginY - (y - yOrigin) * PAPER_SCALE,
    elevationX: (x) => VIEW_LAYOUT.elevationOriginX + (x - xOrigin) * PAPER_SCALE,
    elevationY: (z) => VIEW_LAYOUT.elevationOriginY - z * PAPER_SCALE,
  };
}
