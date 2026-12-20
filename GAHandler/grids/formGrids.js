export function formGrids(model, projection) {
  if (projection.id === "top") return formPlanGrids(model, projection);
  return formElevationGrids(model, projection);
}

function formPlanGrids(model, projection) {
  const { horizontal, vertical } = projection.gridBounds;
  const grids = [];

  for (const grid of model.grids.x) {
    const x = projection.x(grid.at);
    grids.push({
      id: `${projection.id}:x:${grid.name}`,
      viewId: projection.id,
      axis: "x",
      name: grid.name,
      at: grid.at,
      start: { x, y: projection.y(vertical.max) - 1 },
      end: { x, y: projection.y(vertical.min) + 2 },
      bubble: { x, y: projection.y(vertical.max) - 4.5 }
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
      start: { x: projection.x(horizontal.min) - 2, y },
      end: { x: projection.x(horizontal.max) + 2, y },
      bubble: { x: projection.x(horizontal.min) - 8, y }
    });
  }

  return grids;
}

function formElevationGrids(model, projection) {
  const { frame } = projection;
  const axis = projection.horizontalAxis === 0 ? "x" : "y";
  const modelGrids = model.grids[axis];

  return modelGrids.map((grid) => {
    const x = projection.x(grid.at);

    return {
      id: `${projection.id}:${axis}:${grid.name}`,
      viewId: projection.id,
      axis,
      name: grid.name,
      at: grid.at,
      start: { x, y: frame.y - 1 },
      end: { x, y: frame.y + frame.height + 5 },
      bubble: { x, y: frame.y + frame.height + 8 }
    };
  });
}
