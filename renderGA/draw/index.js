import { commandsFromGAObj } from "../commands.js";
import { drawCircle } from "./circle.js";
import { drawElement } from "./element.js";
import { drawLine } from "./line.js";
import { drawRect } from "./rect.js";
import { drawText } from "./text.js";

const DRAWERS = {
  circle: drawCircle,
  element: drawElement,
  line: drawLine,
  rect: drawRect,
  text: drawText
};

export function renderGA(canvas, gaObj) {
  const commands = commandsFromGAObj(gaObj);
  const bounds = canvas.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;

  canvas.width = Math.round(bounds.width * dpr);
  canvas.height = Math.round(bounds.height * dpr);

  const context = canvas.getContext("2d");
  context.setTransform(1, 0, 0, 1, 0, 0);
  context.clearRect(0, 0, canvas.width, canvas.height);

  const scale = Math.min(canvas.width / gaObj.dimension.width, canvas.height / gaObj.dimension.height);
  const offsetX = (canvas.width - gaObj.dimension.width * scale) / 2;
  const offsetY = (canvas.height - gaObj.dimension.height * scale) / 2;

  context.setTransform(scale, 0, 0, scale, offsetX, offsetY);
  context.lineCap = "square";
  context.lineJoin = "miter";

  for (const command of commands) drawPrimitive(context, command);
}

function drawPrimitive(context, command) {
  const draw = DRAWERS[command.kind];
  if (!draw) throw new Error(`Unknown GAObj paint command: ${command.kind}`);

  draw(context, command);
}
