import { COLORS } from "../Utils/index.js";
import { PAGE_SIZE } from "./size.js";
import { PAGE_MARGIN, TITLE_BLOCK, VIEW_LAYOUT } from "./margin.js";

export function drawPageFrame(context, model, date) {
  const { line, rect, text } = context;
  const { width, height } = PAGE_SIZE;
  const { left, right, top, bottom } = PAGE_MARGIN;

  rect(0, 0, width, height, { fill: COLORS.paper });
  rect(left, top, width - left - right, height - top - bottom, {
    stroke: COLORS.ink,
    strokeWidth: 0.25,
  });
  text(17, 18, "FIELD/FRAME", { fontSize: 2.5, fontWeight: "bold", letterSpacing: 0.35 });
  text(403, 18, "STRUCTURAL DESIGN  /  GENERAL ARRANGEMENT", {
    fontSize: 2.5,
    anchor: "end",
    fill: COLORS.soft,
    letterSpacing: 0.12,
  });
  line(17, 22, 403, 22, { stroke: COLORS.ink, strokeWidth: 0.25 });
  text(20, 32, "GENERAL ARRANGEMENT", { fontSize: 4.2, fontWeight: "bold", letterSpacing: 0.12 });
  text(20, 37, `${model.id}   /   PRECAST FRAME`, { fontSize: 2.5, fill: COLORS.soft });
  line(VIEW_LAYOUT.dividerX, 29, VIEW_LAYOUT.dividerX, 246, { stroke: COLORS.lightGrid, strokeWidth: 0.2 });
  text(20, 45, "01", { fontSize: 2.5, fill: COLORS.accent, fontWeight: "bold" });
  text(27, 45, "ROOF FRAMING PLAN", { fontSize: 2.5, fontWeight: "bold", letterSpacing: 0.16 });
  text(27, 49, "VIEW FROM ABOVE", { fontSize: 2.5, fill: COLORS.soft, letterSpacing: 0.06 });
  text(232, 45, "02", { fontSize: 2.5, fill: COLORS.accent, fontWeight: "bold" });
  text(239, 45, "ELEVATION ON GRID 1", { fontSize: 2.5, fontWeight: "bold", letterSpacing: 0.12 });
  text(239, 49, "LOOKING NORTH", { fontSize: 2.5, fill: COLORS.soft, letterSpacing: 0.06 });
  drawTitleBlock(context, model, date);
}

function drawTitleBlock({ rect, line, text }, model, date) {
  const { x, y, width, height } = TITLE_BLOCK;
  const dateLabel = date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).toUpperCase();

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
  text(17, 282, `${model.elements.length} MEMBERS  /  PLAN + GRID 1 ELEVATION`, {
    fontSize: 2.5,
    fill: COLORS.soft,
  });
}
