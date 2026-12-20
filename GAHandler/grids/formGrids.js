import { GRID_BUBBLE_OFFSET_MM, GRID_LINE_EXTENSION_MM } from "./constants.js";

export function formGrids(model, projection) {
  if (projection.id === "top") return formPlanGrids(model, projection);
  return formElevationGrids(model, projection);
}

function formPlanGrids(model, projection) {
  const xBounds = getProjectedRange(model, 0, projection.x);
  const yBounds = getProjectedRange(model, 1, projection.y);
  const grids = [];

  for (const grid of model.grids.x) {
    const x = projection.x(grid.at);
    grids.push({
      id: `${projection.id}:x:${grid.name}`,
      viewId: projection.id,
      axis: "x",
      name: grid.name,
      at: grid.at,
      start: { x, y: yBounds.min - GRID_LINE_EXTENSION_MM },
      end: { x, y: yBounds.max + GRID_LINE_EXTENSION_MM },
      bubble: { x, y: yBounds.min - GRID_LINE_EXTENSION_MM - GRID_BUBBLE_OFFSET_MM }
    });
  }

  for (const grid of model.grids.y) {
    const y = projection.y(grid.at);
    grids.push({
      id: `${projection.id}:y:${grid.name}`,
      viewId: projection.id,
      axis: "y",
      name: grid.name,
      at: grid.at,
      start: { x: xBounds.min - GRID_LINE_EXTENSION_MM, y },
      end: { x: xBounds.max + GRID_LINE_EXTENSION_MM, y },
      bubble: { x: xBounds.min - GRID_LINE_EXTENSION_MM - GRID_BUBBLE_OFFSET_MM, y }
    });
  }

  return grids;
}

function formElevationGrids(model, projection) {
  const axis = projection.horizontalAxis === 0 ? "x" : "y";
  const modelGrids = model.grids[axis];
  const verticalBounds = getProjectedRange(model, projection.verticalAxis, projection.y);

  return modelGrids.map((grid) => {
    const x = projection.x(grid.at);

    return {
      id: `${projection.id}:${axis}:${grid.name}`,
      viewId: projection.id,
      axis,
      name: grid.name,
      at: grid.at,
      start: { x, y: verticalBounds.min - GRID_LINE_EXTENSION_MM },
      end: { x, y: verticalBounds.max + GRID_LINE_EXTENSION_MM },
      bubble: { x, y: verticalBounds.max + GRID_LINE_EXTENSION_MM + GRID_BUBBLE_OFFSET_MM }
    };
  });
}

function getProjectedRange(model, modelAxis, project) {
  let min = Infinity;
  let max = -Infinity;

  for (const element of model.elements) {
    for (const coordinate of [element.min[modelAxis], element.max[modelAxis]]) {
      const projected = project(coordinate);
      min = Math.min(min, projected);
      max = Math.max(max, projected);
    }
  }

  return { min, max };
}
