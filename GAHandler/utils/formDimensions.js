import { formatMm } from "../../Utils/format.js";

export function formDimensions(model, projection) {
  const xGrids = [...model.grids.x].sort((a, b) => a.at - b.at);
  const yGrids = [...model.grids.y].sort((a, b) => a.at - b.at);

  const { horizontal, vertical } = projection.gridBounds;
  
  const dimensions = [];
  
  const bottom = projection.y(vertical.min);
  
  const xChainY = bottom + 9;
  const xOverallY = bottom + 16;
  const xPositions = xGrids.map((grid) => projection.x(grid.at));

  for (let index = 0; index < xGrids.length - 1; index += 1) {
    const value = xGrids[index + 1].at - xGrids[index].at;
    
    dimensions.push({
      id: `${projection.id}:dim:x:${xGrids[index].name}-${xGrids[index + 1].name}`,
      viewId: projection.id,
      direction: "x",
      kind: "chain",
      start: { x: xPositions[index], y: xChainY },
      end: { x: xPositions[index + 1], y: xChainY },
      textPosition: { x: (xPositions[index] + xPositions[index + 1]) / 2, y: xChainY - 1.3 },
      value,
      label: `${xGrids[index].name}-${xGrids[index + 1].name}  ${formatMm(value)}`
    });
  }

  dimensions.push({
    id: `${projection.id}:dim:x:overall`,
    viewId: projection.id,
    direction: "x",
    kind: "overall",
    start: { x: xPositions[0], y: xOverallY },
    end: { x: xPositions.at(-1), y: xOverallY },
    textPosition: { x: (xPositions[0] + xPositions.at(-1)) / 2, y: xOverallY - 1.3 },
    value: xGrids.at(-1).at - xGrids[0].at,
    label: formatMm(xGrids.at(-1).at - xGrids[0].at)
  });

  const right = projection.x(horizontal.max) + 18;
  const yPositions = yGrids.map((grid) => projection.y(grid.at));
  for (let index = 0; index < yGrids.length - 1; index += 1) {
    const value = yGrids[index + 1].at - yGrids[index].at;
    
    dimensions.push({
      id: `${projection.id}:dim:y:${yGrids[index].name}-${yGrids[index + 1].name}`,
      viewId: projection.id,
      direction: "y",
      kind: "chain",
      start: { x: right, y: yPositions[index] },
      end: { x: right, y: yPositions[index + 1] },
      textPosition: { x: right + 4.5, y: (yPositions[index] + yPositions[index + 1]) / 2 },
      value,
      label: `${yGrids[index].name}-${yGrids[index + 1].name}  ${formatMm(value)}`
    });
  }

  const totalY = yGrids.at(-1).at - yGrids[0].at;
  const overallX = right + 25;
  
  dimensions.push({
    id: `${projection.id}:dim:y:overall`,
    viewId: projection.id,
    direction: "y",
    kind: "overall",
    start: { x: overallX, y: projection.y(yGrids.at(-1).at) },
    end: { x: overallX, y: projection.y(yGrids[0].at) },
    textPosition: { x: overallX + 4, y: (yPositions[0] + yPositions.at(-1)) / 2 },
    value: totalY,
    label: formatMm(totalY)
  });
  
  return dimensions;
}
