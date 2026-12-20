import { createPage } from "../pageHandler/index.js";
import { formPageData } from "./pageData/index.js";

/**
 * @typedef {Object} GAProjectionData
 * @property {Array<Object>} grids
 * @property {Array<Object>} annotations
 * @property {Array<Object>} elements
 * @property {Array<Object>} views
 *
 * @typedef {Object} GAObj
 * @property {"GAObj"} kind
 * @property {string} modelId
 * @property {{width:number, height:number}} dimension Paper size in millimetres.
 * @property {Object} pageData Positioned page and title-block fields.
 * @property {GAProjectionData} topProjection Plan data.
 * @property {GAProjectionData} northSideProjection North elevation data.
 * @property {GAProjectionData} southSideProjection South elevation data.
 * @property {GAProjectionData} eastSideProjection East elevation data.
 * @property {GAProjectionData} westSideProjection West elevation data.
 * @property {string[]} warnings Non-fatal model diagnostics.
 */

/** Create the page-first GAObj before its views and annotations are formed. */
export function formGAObj(model, warnings = [], date = new Date(), page = createPage(model.id, date)) {
  const emptyProjection = () => ({
    grids: [],
    annotations: [],
    elements: [],
    views: []
  });

  return {
    kind: "GAObj",
    version: 1,
    modelId: model.id,
    dimension: { width: page.width, height: page.height },
    pageData: formPageData(model, page),
    topProjection: emptyProjection(),
    northSideProjection: emptyProjection(),
    southSideProjection: emptyProjection(),
    eastSideProjection: emptyProjection(),
    westSideProjection: emptyProjection(),
    warnings: [...warnings]
  };
}
