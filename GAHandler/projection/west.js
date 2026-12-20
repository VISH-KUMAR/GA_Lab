import { createProjectionContext } from "./utils/createProjection.js";

export function createWestProjection(model, page) {
  return createProjectionContext("west", model, page, {
    horizontalAxis: 1,
    verticalAxis: 2,
    depthAxis: 0,
    nearSign: -1,
    reverseHorizontal: true,
    title: "Elevation / looking west"
  });
}
