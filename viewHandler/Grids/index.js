import { COLORS } from "../../Utils/index.js";

export function drawPlanGrids(context, { xGrid, yGrid, planX, planY, extent }) {
  const { line, circle, text } = context;
  const bubbleY = extent.top - 8;

  for (const grid of xGrid) {
    const x = planX(grid.at);
    line(x, extent.top, x, extent.bottom, { stroke: COLORS.grid, strokeWidth: 0.18 });
    circle(x, bubbleY, 3, { stroke: COLORS.soft, strokeWidth: 0.25, fill: COLORS.paper });
    text(x, bubbleY + 0.85, grid.name, { fontSize: 2.5, anchor: "middle", fontWeight: "bold" });
  }
  for (const grid of yGrid) {
    const y = planY(grid.at);
    line(extent.left, y, extent.right, y, { stroke: COLORS.grid, strokeWidth: 0.18 });
    circle(extent.left - 8, y, 3, { stroke: COLORS.soft, strokeWidth: 0.25, fill: COLORS.paper });
    text(extent.left - 8, y + 0.85, grid.name, { fontSize: 2.5, anchor: "middle", fontWeight: "bold" });
  }
}

export function drawElevationGrids(context, { xGrid, elevationX, elevationTop, elevationBottom }) {
  const { line, circle, text } = context;

  for (const grid of xGrid) {
    const x = elevationX(grid.at);
    line(x, elevationTop, x, elevationBottom, { stroke: COLORS.grid, strokeWidth: 0.18 });
    circle(x, elevationTop - 5, 3, { stroke: COLORS.soft, strokeWidth: 0.25, fill: COLORS.paper });
    text(x, elevationTop - 4.15, grid.name, { fontSize: 2.5, anchor: "middle", fontWeight: "bold" });
  }
}

export function drawElevationLevels(context, { levels, elevationY, lineEndX }) {
  const { line, text } = context;

  for (const level of levels) {
    const y = elevationY(level);
    line(246, y, Math.min(404, lineEndX), y, {
      stroke: COLORS.lightGrid,
      strokeWidth: 0.18,
      dash: level === levels[0] ? [] : [1.1, 1.1],
    });
    text(242, y + 0.85, `+${(level / 1000).toFixed(3)}`, {
      fontSize: 2.5,
      anchor: "end",
      fill: COLORS.soft,
      background: COLORS.paper,
    });
  }
}
