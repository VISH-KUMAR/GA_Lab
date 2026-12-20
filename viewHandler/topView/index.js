import { drawPlanGrids } from "../Grids/index.js";
import { drawPlanDimensions } from "./dimensions.js";
import { drawPlanElements } from "./elements.js";

export function drawTopView(context, model, projection) {
  const { minX, maxX, minY, maxY, planX, planY } = projection;
  const extent = {
    left: planX(minX - 350),
    right: planX(maxX + 350),
    top: planY(maxY + 350),
    bottom: planY(minY - 350),
  };

  drawPlanGrids(context, {
    xGrid: model.grids.x,
    yGrid: model.grids.y,
    planX,
    planY,
    extent,
  });
  drawPlanDimensions(context, {
    xGrid: model.grids.x,
    yGrid: model.grids.y,
    planX,
    planY,
    left: extent.left,
    bottom: extent.bottom,
  });
  drawPlanElements(context, model.elements, projection);
}
