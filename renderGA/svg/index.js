import { commandsFromGAObj } from "../commands.js";
import { renderCircle } from "./circle.js";
import { renderElement } from "./element.js";
import { renderLine } from "./line.js";
import { renderRect } from "./rect.js";
import { renderText } from "./text.js";
import { escapeXml } from "./utils.js";

const RENDERERS = {
  circle: renderCircle,
  element: renderElement,
  line: renderLine,
  rect: renderRect,
  text: renderText
};

export function toSvg(gaObj) {
  const commands = commandsFromGAObj(gaObj);
  const body = commands.map(renderCommand).join("\n  ");
  const { width, height } = gaObj.dimension;
  const scale = gaObj.pageData.scale.text.replace("1:", "");

  return `<?xml version="1.0" encoding="UTF-8"?>
  <svg xmlns="http://www.w3.org/2000/svg" width="${width}mm" height="${height}mm" viewBox="0 0 ${width} ${height}">
    <title>${escapeXml(gaObj.pageData.heading.text)} — ${escapeXml(gaObj.modelId)}</title>
    <desc>Orthographic general arrangement; dimensions are millimetres on paper at 1:${scale}.</desc>
    <rect width="${width}" height="${height}" fill="#ffffff"/>
    ${body}
  </svg>
  `;
}

function renderCommand(command) {
  const render = RENDERERS[command.kind];
  if (!render) throw new Error(`Unknown GAObj paint command: ${command.kind}`);

  return render(command);
}
