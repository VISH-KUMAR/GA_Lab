import { createProjectionContext } from "./utils/createProjection.js";

export function createSouthProjection(model, page) {
  return createProjectionContext("south", model, page, {
    horizontalAxis: 0,
    verticalAxis: 2,
    depthAxis: 1,
    nearSign: 1,
    reverseHorizontal: true,
    title: "Elevation / looking south"
  });
}
