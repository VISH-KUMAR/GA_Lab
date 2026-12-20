const SHEET = { width: 420, height: 297 };
const COLORS = {
  ink: "#203a3d",
  soft: "#668078",
  grid: "#a9b7ae",
  lightGrid: "#d4ddd6",
  accent: "#8da98c",
  paper: "#fffef9",
};

export function createDrawing(model, date = new Date()) {
  const scene = [];
  const add = (kind, values, style = {}) => scene.push({ kind, ...values, style });
  const line = (x1, y1, x2, y2, style = {}) => add("line", { x1, y1, x2, y2 }, style);
  const text = (x, y, value, style = {}) => add("text", { x, y, value: String(value) }, style);
  const rect = (x, y, width, height, style = {}) => add("rect", { x, y, width, height }, style);
  const circle = (cx, cy, r, style = {}) => add("circle", { cx, cy, r }, style);

  const allPoints = model.elements.flatMap((element) => [element.min, element.max]);
  const xGrid = model.grids.x;
  const yGrid = model.grids.y;
  const minX = Math.min(...allPoints.map((point) => point[0]), xGrid[0].at);
  const maxX = Math.max(...allPoints.map((point) => point[0]), xGrid.at(-1).at);
  const minY = Math.min(...allPoints.map((point) => point[1]), yGrid[0].at);
  const maxY = Math.max(...allPoints.map((point) => point[1]), yGrid.at(-1).at);
  const minZ = Math.min(0, ...allPoints.map((point) => point[2]));
  const maxZ = Math.max(...allPoints.map((point) => point[2]));
  const paperScale = 0.01;
  const planX = (x) => 63 + (x - xGrid[0].at) * paperScale;
  const planY = (y) => 138 - (y - yGrid[0].at) * paperScale;
  const elevationX = (x) => 255 + (x - xGrid[0].at) * paperScale;
  const elevationY = (z) => 198 - z * paperScale;
  const dateLabel = date.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }).toUpperCase();

  rect(0, 0, SHEET.width, SHEET.height, { fill: COLORS.paper });
  rect(10, 10, 400, 277, { stroke: COLORS.ink, strokeWidth: 0.25 });
  text(17, 18, "FIELD/FRAME", { fontSize: 2.5, fontWeight: "bold", letterSpacing: 0.35 });
  text(403, 18, "STRUCTURAL DESIGN  /  GENERAL ARRANGEMENT", { fontSize: 2.5, anchor: "end", fill: COLORS.soft, letterSpacing: 0.12 });
  line(17, 22, 403, 22, { stroke: COLORS.ink, strokeWidth: 0.25 });
  text(20, 32, "GENERAL ARRANGEMENT", { fontSize: 4.2, fontWeight: "bold", letterSpacing: 0.12 });
  text(20, 37, `${model.id}   /   PRECAST FRAME`, { fontSize: 2.5, fill: COLORS.soft });

  line(222, 29, 222, 246, { stroke: COLORS.lightGrid, strokeWidth: 0.2 });
  text(20, 45, "01", { fontSize: 2.5, fill: COLORS.accent, fontWeight: "bold" });
  text(27, 45, "ROOF FRAMING PLAN", { fontSize: 2.5, fontWeight: "bold", letterSpacing: 0.16 });
  text(27, 49, "VIEW FROM ABOVE", { fontSize: 2.5, fill: COLORS.soft, letterSpacing: 0.06 });
  text(232, 45, "02", { fontSize: 2.5, fill: COLORS.accent, fontWeight: "bold" });
  text(239, 45, "ELEVATION ON GRID 1", { fontSize: 2.5, fontWeight: "bold", letterSpacing: 0.12 });
  text(239, 49, "LOOKING NORTH", { fontSize: 2.5, fill: COLORS.soft, letterSpacing: 0.06 });

  const planExtent = {
    left: planX(minX - 350),
    right: planX(maxX + 350),
    top: planY(maxY + 350),
    bottom: planY(minY - 350),
  };
  const gridTop = planExtent.top;
  const gridBottom = planExtent.bottom;
  const bubbleY = gridTop - 8;

  for (const grid of xGrid) {
    const x = planX(grid.at);
    line(x, gridTop, x, gridBottom, { stroke: COLORS.grid, strokeWidth: 0.18 });
    circle(x, bubbleY, 3, { stroke: COLORS.soft, strokeWidth: 0.25, fill: COLORS.paper });
    text(x, bubbleY + 0.85, grid.name, { fontSize: 2.5, anchor: "middle", fontWeight: "bold" });
  }
  for (const grid of yGrid) {
    const y = planY(grid.at);
    line(planExtent.left, y, planExtent.right, y, { stroke: COLORS.grid, strokeWidth: 0.18 });
    circle(planExtent.left - 8, y, 3, { stroke: COLORS.soft, strokeWidth: 0.25, fill: COLORS.paper });
    text(planExtent.left - 8, y + 0.85, grid.name, { fontSize: 2.5, anchor: "middle", fontWeight: "bold" });
  }

  drawPlanDimensions({ line, text, xGrid, yGrid, planX, planY, left: planExtent.left, bottom: planExtent.bottom });
  const planOrder = [...model.elements].sort((a, b) => a.min[2] - b.min[2]);
  for (const element of planOrder) {
    const isCovered = planOrder.some((other) => other !== element
      && other.max[2] >= element.max[2]
      && other.min[0] <= element.min[0] && other.max[0] >= element.max[0]
      && other.min[1] <= element.min[1] && other.max[1] >= element.max[1]);
    drawPlanElement(element, { rect, text, planX, planY, hidden: isCovered });
  }

  const elevationTop = elevationY(maxZ + 500);
  const elevationBottom = elevationY(minZ - 500);
  for (const grid of xGrid) {
    const x = elevationX(grid.at);
    line(x, elevationTop, x, elevationBottom, { stroke: COLORS.grid, strokeWidth: 0.18 });
    circle(x, elevationTop - 5, 3, { stroke: COLORS.soft, strokeWidth: 0.25, fill: COLORS.paper });
    text(x, elevationTop - 4.15, grid.name, { fontSize: 2.5, anchor: "middle", fontWeight: "bold" });
  }
  for (const level of [minZ, 4500, maxZ].filter((value, index, values) => values.indexOf(value) === index).sort((a, b) => a - b)) {
    const y = elevationY(level);
    const major = level === minZ || level === maxZ || level === 4500;
    line(246, y, Math.min(404, elevationX(maxX + 500)), y, {
      stroke: major ? COLORS.lightGrid : COLORS.grid,
      strokeWidth: 0.18,
      dash: level === minZ ? [] : [1.1, 1.1],
    });
    text(242, y + 0.85, `+${(level / 1000).toFixed(3)}`, {
      fontSize: 2.5,
      anchor: "end",
      fill: COLORS.soft,
      background: COLORS.paper,
    });
  }

  const elevationOrder = [...model.elements].sort((a, b) => b.min[1] - a.min[1]);
  for (const element of elevationOrder) {
    const isCovered = elevationOrder.some((other) => other !== element
      && other.min[1] < element.min[1]
      && other.min[0] <= element.min[0] && other.max[0] >= element.max[0]
      && other.min[2] <= element.min[2] && other.max[2] >= element.max[2]);
    drawElevationElement(element, { rect, elevationX, elevationY, hidden: isCovered });
  }

  drawTitleBlock({ rect, line, text, model, dateLabel, elementCount: model.elements.length });
  return { width: SHEET.width, height: SHEET.height, scene };
}

function drawPlanDimensions({ line, text, xGrid, yGrid, planX, planY, left, bottom }) {
  const firstY = bottom + 8;
  const overallY = bottom + 17;
  const xPositions = xGrid.map((grid) => planX(grid.at));
  for (const x of xPositions) line(x, bottom - 2, x, overallY + 2, { stroke: COLORS.grid, strokeWidth: 0.16 });
  for (let index = 0; index < xGrid.length - 1; index += 1) {
    const start = xPositions[index];
    const end = xPositions[index + 1];
    dimensionLine(line, start, firstY, end, firstY);
    text((start + end) / 2, firstY - 1.2, String(xGrid[index + 1].at - xGrid[index].at), {
      fontSize: 2.5, anchor: "middle", fill: COLORS.soft, background: "#fffef9",
    });
  }
  dimensionLine(line, xPositions[0], overallY, xPositions.at(-1), overallY);
  text((xPositions[0] + xPositions.at(-1)) / 2, overallY - 1.2, String(xGrid.at(-1).at - xGrid[0].at), {
    fontSize: 2.5, anchor: "middle", fill: COLORS.ink, background: "#fffef9",
  });

  const firstX = left - 17;
  const overallX = left - 26;
  const yPositions = yGrid.map((grid) => planY(grid.at));
  for (const y of yPositions) line(left - 2, y, overallX - 2, y, { stroke: COLORS.grid, strokeWidth: 0.16 });
  for (let index = 0; index < yGrid.length - 1; index += 1) {
    const upper = yPositions[index + 1];
    const lower = yPositions[index];
    dimensionLine(line, firstX, upper, firstX, lower);
    text(firstX - 1, (upper + lower) / 2 + 0.85, String(yGrid[index + 1].at - yGrid[index].at), {
      fontSize: 2.5, anchor: "end", fill: COLORS.soft, background: "#fffef9",
    });
  }
  dimensionLine(line, overallX, yPositions.at(-1), overallX, yPositions[0]);
  text(overallX - 1, (yPositions.at(-1) + yPositions[0]) / 2 + 0.85, String(yGrid.at(-1).at - yGrid[0].at), {
    fontSize: 2.5, anchor: "end", fill: COLORS.ink, background: "#fffef9",
  });
}

function dimensionLine(line, x1, y1, x2, y2) {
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

function drawPlanElement(element, { rect, text, planX, planY, hidden }) {
  const x = planX(element.min[0]);
  const y = planY(element.max[1]);
  const width = (element.max[0] - element.min[0]) * 0.01;
  const height = (element.max[1] - element.min[1]) * 0.01;
  const type = element.type.toLowerCase();
  const fill = type.includes("column") ? "#e7ede7" : type.includes("tee") ? "#f3f0df" : "#edf1ed";
  rect(x, y, width, height, {
    fill,
    stroke: hidden ? COLORS.soft : COLORS.ink,
    strokeWidth: type.includes("column") ? 0.28 : 0.24,
    dash: hidden ? [1.2, 0.9] : [],
  });
  const labelX = x + width / 2;
  const labelY = y + height / 2 + 0.85;
  text(labelX, labelY, element.mark, {
    fontSize: 2.5,
    anchor: "middle",
    fill: COLORS.ink,
    fontWeight: "bold",
    background: fill,
  });
}

function drawElevationElement(element, { rect, elevationX, elevationY, hidden }) {
  const x = elevationX(element.min[0]);
  const y = elevationY(element.max[2]);
  const width = (element.max[0] - element.min[0]) * 0.01;
  const height = (element.max[2] - element.min[2]) * 0.01;
  const type = element.type.toLowerCase();
  const fill = type.includes("column") ? "#e7ede7" : type.includes("tee") ? "#f3f0df" : "#edf1ed";
  rect(x, y, width, height, {
    fill,
    stroke: hidden ? COLORS.soft : COLORS.ink,
    strokeWidth: type.includes("column") ? 0.28 : 0.24,
    dash: hidden ? [1.2, 0.9] : [],
  });
}

function drawTitleBlock({ rect, line, text, model, dateLabel, elementCount }) {
  const x = 272;
  const y = 258;
  const width = 132;
  const height = 25;
  rect(x, y, width, height, { stroke: COLORS.ink, strokeWidth: 0.25 });
  line(x, y + 9, x + width, y + 9, { stroke: COLORS.ink, strokeWidth: 0.2 });
  line(x + 73, y + 9, x + 73, y + height, { stroke: COLORS.ink, strokeWidth: 0.2 });
  line(x + 103, y + 9, x + 103, y + height, { stroke: COLORS.ink, strokeWidth: 0.2 });
  text(x + 3, y + 6, "GENERAL ARRANGEMENT", { fontSize: 3.2, fontWeight: "bold", letterSpacing: 0.12 });
  text(x + 3, y + 14, "MODEL", { fontSize: 2.5, fill: COLORS.soft });
  text(x + 3, y + 20, model.id, { fontSize: 2.5, fontWeight: "bold" });
  text(x + 76, y + 14, "SCALE", { fontSize: 2.5, fill: COLORS.soft });
  text(x + 76, y + 20, "1 : 100", { fontSize: 2.5, fontWeight: "bold" });
  text(x + 106, y + 14, "DATE", { fontSize: 2.5, fill: COLORS.soft });
  text(x + 106, y + 20, dateLabel, { fontSize: 2.5, fontWeight: "bold" });
  text(17, 270, "DRAWING BASIS", { fontSize: 2.5, fontWeight: "bold", fill: COLORS.soft, letterSpacing: 0.12 });
  text(17, 276, "ALL DIMENSIONS IN MILLIMETRES", { fontSize: 2.5, fill: COLORS.ink });
  text(17, 282, `${elementCount} MEMBERS  /  PLAN + GRID 1 ELEVATION`, { fontSize: 2.5, fill: COLORS.soft });
}

export function renderCanvas(canvas, drawing) {
  const bounds = canvas.getBoundingClientRect();
  if (!bounds.width || !bounds.height) return;
  const pixelRatio = window.devicePixelRatio || 1;
  canvas.width = Math.round(bounds.width * pixelRatio);
  canvas.height = Math.round(bounds.height * pixelRatio);
  const context = canvas.getContext("2d");
  const scale = Math.min(canvas.width / drawing.width, canvas.height / drawing.height);
  const offsetX = (canvas.width - drawing.width * scale) / 2;
  const offsetY = (canvas.height - drawing.height * scale) / 2;

  context.setTransform(scale, 0, 0, scale, offsetX, offsetY);
  context.clearRect(-offsetX / scale, -offsetY / scale, canvas.width / scale, canvas.height / scale);
  context.lineCap = "round";
  context.lineJoin = "round";

  for (const item of drawing.scene) {
    const style = item.style;
    context.save();
    context.strokeStyle = style.stroke || "transparent";
    context.fillStyle = style.fill || "transparent";
    context.lineWidth = style.strokeWidth || 0;
    context.setLineDash(style.dash || []);
    if (item.kind === "line") {
      context.beginPath();
      context.moveTo(item.x1, item.y1);
      context.lineTo(item.x2, item.y2);
      context.stroke();
    } else if (item.kind === "rect") {
      if (style.fill) context.fillRect(item.x, item.y, item.width, item.height);
      if (style.stroke) context.strokeRect(item.x, item.y, item.width, item.height);
    } else if (item.kind === "circle") {
      context.beginPath();
      context.arc(item.cx, item.cy, item.r, 0, Math.PI * 2);
      if (style.fill) context.fill();
      if (style.stroke) context.stroke();
    } else if (item.kind === "text") {
      drawCanvasText(context, item);
    }
    context.restore();
  }
}

function drawCanvasText(context, item) {
  const style = item.style;
  const size = style.fontSize || 2.5;
  const weight = style.fontWeight || "400";
  context.font = `${weight} ${size}px ${style.fontFamily || "Arial, sans-serif"}`;
  context.textAlign = style.anchor === "middle" ? "center" : style.anchor === "end" ? "right" : "left";
  context.textBaseline = "alphabetic";
  if (style.letterSpacing && "letterSpacing" in context) context.letterSpacing = `${style.letterSpacing}px`;
  if (style.background) {
    const metrics = context.measureText(item.value);
    const textWidth = metrics.width + (style.anchor === "middle" ? 0 : 0.4);
    const x = style.anchor === "middle" ? item.x - textWidth / 2 : style.anchor === "end" ? item.x - textWidth : item.x;
    context.fillStyle = style.background;
    context.fillRect(x - 0.4, item.y - size * 0.9, textWidth + 0.8, size * 1.25);
  }
  context.fillStyle = style.fill || COLORS.ink;
  context.fillText(item.value, item.x, item.y);
  if (style.letterSpacing && "letterSpacing" in context) context.letterSpacing = "0px";
}
