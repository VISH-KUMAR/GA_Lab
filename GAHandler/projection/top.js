import { createProjectionContext } from "./utils/createProjection.js";

export function createTopProjection(model, page) {
  return createProjectionContext("top", model, page, {
    horizontalAxis: 0,
    verticalAxis: 1,
    depthAxis: 2,
    nearSign: 1,
    reverseHorizontal: false,
    title: "Plan / looking down"
  });
}
