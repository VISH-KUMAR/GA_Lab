import { createProjection } from "./utils/projection.js";
import { drawTopView } from "./topView/index.js";
import { drawSideView } from "./sideView/index.js";

export function drawViews(context, model) {
  const projection = createProjection(model);
  drawTopView(context, model, projection);
  drawSideView(context, model, projection);
}
