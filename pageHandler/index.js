import { getPageSize } from "./size.js";
import { createTitleBlock } from "./title.js";
import { getPageMargins } from "./margin.js";
import { orientSize, resolveOrientation } from "./orientation.js";

export function createPage(modelId, date = new Date()) {
  const orientation = resolveOrientation("landscape");
  const size = orientSize(getPageSize("A3"), orientation);
  const titleBlock = createTitleBlock(modelId, date);
  const margins = getPageMargins();

  return {
    ...size,
    units: "mm",
    orientation,
    scale: 100,
    margins,
    titleBlock,
    layout: {
      projections: {
        top: { x: 62, y: 49 },
        north: { x: 62, y: 178 }
      }
    }
  };
}
