import { createPage } from "../pageHandler/index.js";
import { formGAObj } from "./formGAObj.js";
import { formGrids } from "./grids/formGrids.js";
import { formGridAnnotations } from "./annotations/gridAnnotations.js";
import { formElementsAnnotations } from "./annotations/elementsAnnotations.js";
import { formTopProjection } from "./topProjection/index.js";
import { formSideProjection } from "./sideProjection/index.js";
import { getProjectionSectionKey } from "./utils/projectionSectionKey.js";

export function formGA(model, warnings = [], date = new Date(), elevationSide = "north") {
  const page = createPage(model.id, date);
  const initial = formGAObj(model, warnings, date, page);
  
  const projections = [
    formTopProjection(model, page),
    formSideProjection(model, page, elevationSide)
  ];
  
  const projectionSections = Object.fromEntries(projections.map((result) => {
    const { projection, view, elements } = result;
    const grids = formGrids(model, projection);

    return [
      getProjectionSectionKey(view.id),
      {
        grids,
        annotations: [
          ...formGridAnnotations(grids),
          ...formElementsAnnotations([result])
        ],
        elements,
        views: [{
          ...view,
          gridIds: grids.map((grid) => grid.id)
        }]
      }
    ];
  }));

  return { ...initial, ...projectionSections };
}
