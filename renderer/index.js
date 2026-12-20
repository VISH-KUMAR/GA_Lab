import { createDrawingContext } from "../Utils/index.js";
import { PAGE_SIZE, drawPageFrame } from "../pageHandler/index.js";
import { drawViews } from "../viewHandler/index.js";

export function createDrawing(model, date = new Date()) {
  const context = createDrawingContext();
  drawPageFrame(context, model, date);
  drawViews(context, model);
  return { width: PAGE_SIZE.width, height: PAGE_SIZE.height, scene: context.scene };
}
