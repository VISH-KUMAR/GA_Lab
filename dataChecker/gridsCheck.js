import { hasValidBounds } from "./util.js";

const GRID_AXES = ["x", "y"];

export function checkGrids(grids) {
  if (!grids || !Array.isArray(grids.x) || !Array.isArray(grids.y)) {
    return { errors: ["Grids must contain x and y arrays."] };
  }

  const errors = [];
  for (const axis of GRID_AXES) {
    const names = new Set();
    const positions = new Set();

    for (const grid of grids[axis]) {
      if (!grid || typeof grid.name !== "string" || !Number.isFinite(grid.at)) {
        errors.push(`Every ${axis}-grid needs a name and finite coordinate.`);
        continue;
      }

      if (names.has(grid.name)) errors.push(`Duplicate ${axis}-grid name: ${grid.name}.`);
      if (positions.has(grid.at)) errors.push(`Duplicate ${axis}-grid coordinate: ${grid.at}.`);
      
      names.add(grid.name);
      positions.add(grid.at);
    }

    if (grids[axis].length < 2) errors.push(`At least two ${axis}-grids are required.`);
  }

  return { errors };
}

export function checkColumnGridAlignment(elements, grids, tolerance = 1) {
  if (!Array.isArray(elements) || !Array.isArray(grids?.x) || !Array.isArray(grids?.y)) return [];

  const warnings = [];
  const columns = elements.filter((element) => element?.type === "column" && hasValidBounds(element));

  for (const column of columns) {
    const centre = [
      (column.min[0] + column.max[0]) / 2,
      (column.min[1] + column.max[1]) / 2
    ];

    for (const [axisIndex, axis] of GRID_AXES.entries()) {
      const nearest = findNearestGrid(grids[axis], centre[axisIndex]);
      
      if (nearest && nearest.offset > tolerance) {
        warnings.push(`${column.id} centre is ${nearest.offset} mm from ${axis}-grid ${nearest.grid.name}; expected within ${tolerance} mm.`);
      }
    }
  }
  return warnings;
}

export function findNearestGrid(grids, coordinate) {
  if (!Array.isArray(grids)) return undefined;
  
  return grids
    .filter((grid) => grid && Number.isFinite(grid.at) && typeof grid.name === "string")
    .map((grid) => ({ grid, offset: Math.abs(coordinate - grid.at) }))
    .sort((a, b) => a.offset - b.offset)[0];
}
