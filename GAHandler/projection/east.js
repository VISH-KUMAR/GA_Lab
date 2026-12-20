import { createProjectionContext } from "./utils/createProjection.js";

export function createEastProjection(model, page) {
  return createProjectionContext("east", model, page, {
    horizontalAxis: 1,
    verticalAxis: 2,
    depthAxis: 0,
    nearSign: 1,
    reverseHorizontal: false,
    title: "Elevation / looking east"
  });
}
