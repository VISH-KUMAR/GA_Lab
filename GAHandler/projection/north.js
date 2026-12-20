import { createProjectionContext } from "./utils/createProjection.js";

export function createNorthProjection(model, page) {
  return createProjectionContext("north", model, page, {
    horizontalAxis: 0,
    verticalAxis: 2,
    depthAxis: 1,
    nearSign: -1,
    reverseHorizontal: false,
    title: "Elevation / looking north"
  });
}
