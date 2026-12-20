import { formHeading } from "./heading.js";
import { formId } from "./id.js";
import { formScale } from "./scale.js";
import { formModelData } from "./model.js";
import { formDate } from "./date.js";
import { formSheet } from "./sheet.js";

export function formPageData(model, page) {
  return {
    heading: formHeading(page),
    id: formId(model, page),
    scale: formScale(page),
    model: formModelData(model),
    date: formDate(page),
    sheet: formSheet(page),
    orientation: page.orientation,
    units: page.units,
    margins: { ...page.margins },
    frame: {
      x: page.margins.left,
      y: page.margins.top,
      width: page.width - page.margins.left - page.margins.right,
      height: page.height - page.margins.top - page.margins.bottom
    },
    titleBlock: {
      x: page.titleBlock.x,
      y: page.titleBlock.y,
      width: page.titleBlock.width,
      height: page.titleBlock.height,
      dividerX: page.titleBlock.x + 62,
      horizontalRules: [page.titleBlock.y + 8, page.titleBlock.y + 16]
    }
  };
}
