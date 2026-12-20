import { getPageSize } from "./size.js";
import { createTitleBlock } from "./title.js";
import { getPageMargins } from "./margin.js";
import { orientSize, resolveOrientation } from "./orientation.js";

export function createPage(modelId, date = new Date()) {
  const orientation = resolveOrientation("landscape");
  const size = orientSize(getPageSize("A3"), orientation);
  
  const scale = 100;
  const titleBlock = createTitleBlock(modelId, date, scale);
  const margins = getPageMargins();

  return {
    ...size,
    units: "mm",
    orientation,
    scale,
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
