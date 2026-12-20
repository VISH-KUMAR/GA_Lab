import { boxKey } from "../../Utils/format.js";
import { createProjection } from "../projection/index.js";
import { classifyElements } from "./classifyElements.js";
import { formLevels } from "../utils/formLevels.js";
import { formProjectedElement } from "../utils/formProjectedElement.js";

const PIECE_MARK_HEIGHT_MM = 2.5;
const PIECE_MARK_GAP_MM = 1.5;

export function formSideProjection(model, page, direction = "north") {
  const projection = createProjection(direction, model, page);
  const { visibleElements, nonVisibleElements } = classifyElements(model.elements, projection);
  
  const boundsCounts = countBounds(model.elements);
  
  const projectedElements = visibleElements.map((element) => ({
    element,
    bounds: projection.projectBox(element)
  }));
  
  const gridAxis = direction === "north" || direction === "south" ? "y" : "x";
  const projectedGridAxis = projection.horizontalAxis === 0 ? "x" : "y";
  
  const gridXs = model.grids[projectedGridAxis].map((grid) => projection.x(grid.at));
  
  const elementBounds = projectedElements.map((item) => item.bounds);
  const occupiedLabels = [];
  
  const elements = projectedElements.map(({ element, bounds }) => {
    const duplicateCount = boundsCounts.get(boxKey(element)) ?? 1;
    const label = duplicateCount > 1 ? `${element.mark} x${duplicateCount}` : element.mark;
    
    const labelData = placePieceMark(
      label,
      bounds,
      elementBounds,
      gridXs,
      occupiedLabels
    );

    occupiedLabels.push(labelData.bounds);
    return formProjectedElement(element, model.elements, projection, direction, labelData);
  });

  const levels = formLevels(model, projection);
  const grids = [...model.grids[gridAxis]].sort((a, b) => a.at - b.at);
  const grid = direction === "north" || direction === "west" ? grids[0] : grids.at(-1);
  
  const view = {
    id: direction,
    number: 2,
    kind: "elevation",
    title: `Elevation / grid ${grid.name}, looking ${direction}`,
    projection: direction === "east" || direction === "west" ? "YZ" : "XZ",
    frame: projection.frame,
    visibleElementIds: visibleElements.map((element) => element.id),
    nonVisibleElementIds: nonVisibleElements.map((element) => element.id),
    dimensions: [],
    levels
  };

  return { view, projection, elements, dimensions: [], levels };
}

function placePieceMark(label, bounds, elementBounds, gridXs, occupiedLabels) {
  const textWidth = Math.max(
    PIECE_MARK_HEIGHT_MM * 1.8,
    label.length * PIECE_MARK_HEIGHT_MM * 0.58 + 1.4
  );

  const centerX = bounds.x + bounds.width / 2;
  const xOffsets = getLabelOffsets(bounds.width, textWidth);
  
  const candidates = xOffsets.map((offset) => ({
    position: {
      x: centerX + offset,
      y: bounds.y - PIECE_MARK_GAP_MM - PIECE_MARK_HEIGHT_MM * 0.39
    },
    leader: {
      start: { x: centerX + offset, y: bounds.y },
      end: { x: centerX + offset, y: bounds.y - PIECE_MARK_GAP_MM }
    }
  })).concat([
    {
      position: {
        x: bounds.x + bounds.width + PIECE_MARK_GAP_MM + textWidth / 2,
        y: bounds.y + bounds.height / 2 + PIECE_MARK_HEIGHT_MM * 0.185
      },
      leader: {
        start: { x: bounds.x + bounds.width, y: bounds.y + bounds.height / 2 },
        end: { x: bounds.x + bounds.width + PIECE_MARK_GAP_MM, y: bounds.y + bounds.height / 2 }
      }
    },
    {
      position: {
        x: bounds.x - PIECE_MARK_GAP_MM - textWidth / 2,
        y: bounds.y + bounds.height / 2 + PIECE_MARK_HEIGHT_MM * 0.185
      },
      leader: {
        start: { x: bounds.x, y: bounds.y + bounds.height / 2 },
        end: { x: bounds.x - PIECE_MARK_GAP_MM, y: bounds.y + bounds.height / 2 }
      }
    },
  ], xOffsets.map((offset) => ({
      position: {
        x: centerX + offset,
        y: bounds.y + bounds.height + PIECE_MARK_GAP_MM + PIECE_MARK_HEIGHT_MM * 0.76
      },
      leader: {
        start: { x: centerX + offset, y: bounds.y + bounds.height },
        end: { x: centerX + offset, y: bounds.y + bounds.height + PIECE_MARK_GAP_MM }
      }
    }))).map((candidate) => ({
    ...candidate,
    bounds: {
      left: candidate.position.x - textWidth / 2,
      right: candidate.position.x + textWidth / 2,
      top: candidate.position.y - PIECE_MARK_HEIGHT_MM * 0.76,
      bottom: candidate.position.y + PIECE_MARK_HEIGHT_MM * 0.39
    }
  }));

  const placement = candidates.find((candidate) =>
    !elementBounds.some((element) => overlaps(candidate.bounds, element)) &&
    !occupiedLabels.some((occupied) => overlaps(candidate.bounds, occupied)) &&
    !gridXs.some((x) => x > candidate.bounds.left - 0.08 && x < candidate.bounds.right + 0.08)
  ) ?? candidates[0];

  return {
    text: label,
    position: placement.position,
    leader: placement.leader,
    bounds: placement.bounds
  };
}

function getLabelOffsets(elementWidth, labelWidth) {
  const step = labelWidth + PIECE_MARK_GAP_MM;
  const offsets = [0];

  for (let offset = step; offset < elementWidth / 2; offset += step) {
    offsets.push(offset, -offset);
  }

  return offsets;
}

function overlaps(a, b) {
  const aLeft = a.left ?? a.x;
  const aRight = a.right ?? a.x + a.width;
  const aTop = a.top ?? a.y;
  const aBottom = a.bottom ?? a.y + a.height;
  const bLeft = b.left ?? b.x;
  const bRight = b.right ?? b.x + b.width;
  const bTop = b.top ?? b.y;
  const bBottom = b.bottom ?? b.y + b.height;

  return aLeft < bRight && aRight > bLeft && aTop < bBottom && aBottom > bTop;
}

function countBounds(elements) {
  const counts = new Map();

  for (const element of elements) {
    const key = boxKey(element);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }

  return counts;
}
