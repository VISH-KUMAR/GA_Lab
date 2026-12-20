import { COLORS } from "../../Utils/index.js";

export function drawPlanDimensions(context, { xGrid, yGrid, planX, planY, left, bottom }) {
  const { line, text } = context;
  const firstY = bottom + 8;
  const overallY = bottom + 17;
  const xPositions = xGrid.map((grid) => planX(grid.at));
  for (const x of xPositions) line(x, bottom - 2, x, overallY + 2, { stroke: COLORS.grid, strokeWidth: 0.16 });
  for (let index = 0; index < xGrid.length - 1; index += 1) {
    const start = xPositions[index];
    const end = xPositions[index + 1];
    drawDimensionLine(line, start, firstY, end, firstY);
    text((start + end) / 2, firstY - 1.2, String(xGrid[index + 1].at - xGrid[index].at), {
      fontSize: 2.5, anchor: "middle", fill: COLORS.soft, background: COLORS.paper,
    });
  }
  drawDimensionLine(line, xPositions[0], overallY, xPositions.at(-1), overallY);
  text((xPositions[0] + xPositions.at(-1)) / 2, overallY - 1.2,
    String(xGrid.at(-1).at - xGrid[0].at), {
      fontSize: 2.5, anchor: "middle", fill: COLORS.ink, background: COLORS.paper,
    });

  const firstX = left - 17;
  const overallX = left - 26;
  const yPositions = yGrid.map((grid) => planY(grid.at));
  for (const y of yPositions) line(left - 2, y, overallX - 2, y, { stroke: COLORS.grid, strokeWidth: 0.16 });
  for (let index = 0; index < yGrid.length - 1; index += 1) {
    const upper = yPositions[index + 1];
    const lower = yPositions[index];
    drawDimensionLine(line, firstX, upper, firstX, lower);
    text(firstX - 1, (upper + lower) / 2 + 0.85, String(yGrid[index + 1].at - yGrid[index].at), {
      fontSize: 2.5, anchor: "end", fill: COLORS.soft, background: COLORS.paper,
    });
  }
  drawDimensionLine(line, overallX, yPositions.at(-1), overallX, yPositions[0]);
  text(overallX - 1, (yPositions.at(-1) + yPositions[0]) / 2 + 0.85,
    String(yGrid.at(-1).at - yGrid[0].at), {
      fontSize: 2.5, anchor: "end", fill: COLORS.ink, background: COLORS.paper,
    });
}

function drawDimensionLine(line, x1, y1, x2, y2) {
  line(x1, y1, x2, y2, { stroke: COLORS.soft, strokeWidth: 0.18 });
  const size = 1.1;
  if (Math.abs(y2 - y1) < 0.001) {
    line(x1, y1, x1 + size, y1 - size * 0.45, { stroke: COLORS.soft, strokeWidth: 0.18 });
    line(x1, y1, x1 + size, y1 + size * 0.45, { stroke: COLORS.soft, strokeWidth: 0.18 });
    line(x2, y2, x2 - size, y2 - size * 0.45, { stroke: COLORS.soft, strokeWidth: 0.18 });
    line(x2, y2, x2 - size, y2 + size * 0.45, { stroke: COLORS.soft, strokeWidth: 0.18 });
  } else {
    line(x1, y1, x1 - size * 0.45, y1 + size, { stroke: COLORS.soft, strokeWidth: 0.18 });
    line(x1, y1, x1 + size * 0.45, y1 + size, { stroke: COLORS.soft, strokeWidth: 0.18 });
    line(x2, y2, x2 - size * 0.45, y2 - size, { stroke: COLORS.soft, strokeWidth: 0.18 });
    line(x2, y2, x2 + size * 0.45, y2 - size, { stroke: COLORS.soft, strokeWidth: 0.18 });
  }
}
