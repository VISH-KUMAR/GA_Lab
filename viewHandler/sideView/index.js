import { drawElevationGrids, drawElevationLevels } from "../Grids/index.js";
import { drawElevationElements } from "./elements.js";

export function drawSideView(context, model, projection) {
  const { minZ, maxZ, maxX, elevationX, elevationY } = projection;
  const elevationTop = elevationY(maxZ + 500);
  const elevationBottom = elevationY(minZ - 500);
  const levels = [...new Set([minZ, 4500, maxZ])].sort((a, b) => a - b);

  drawElevationGrids(context, {
    xGrid: model.grids.x,
    elevationX,
    elevationTop,
    elevationBottom,
  });
  drawElevationLevels(context, {
    levels,
    elevationY,
    lineEndX: elevationX(maxX + 500),
  });
  drawElevationElements(context, model.elements, projection);
}
