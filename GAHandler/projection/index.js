import { createTopProjection } from "./top.js";
import { createNorthProjection } from "./north.js";
import { createSouthProjection } from "./south.js";
import { createEastProjection } from "./east.js";
import { createWestProjection } from "./west.js";

const projectionFactory = {
  top: createTopProjection,
  north: createNorthProjection,
  south: createSouthProjection,
  east: createEastProjection,
  west: createWestProjection
};

export function createProjection(name, model, page) {
  const factory = projectionFactory[name];
  if (!factory) throw new Error(`Unsupported projection "${name}".`);
  
  return factory(model, page);
}
