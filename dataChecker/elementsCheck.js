import { hasValidBounds, haveSameBounds } from "./util.js";

const SUPPORTED_TYPES = new Set(["column", "beam", "double_tee"]);
const AXES = ["x", "y", "z"];

export function checkElements(elements) {
  if (!Array.isArray(elements) || elements.length === 0) {
    return { errors: ["Model must contain at least one element."], warnings: [] };
  }

  const errors = [];
  const ids = new Set();
  for (const element of elements) {
    if (!element || typeof element.id !== "string" || !element.id.trim()) {
      errors.push("Every element needs an id.");
      continue;
    }

    if (ids.has(element.id)) errors.push(`Duplicate element id: ${element.id}.`);
    ids.add(element.id);
    
    if (!SUPPORTED_TYPES.has(element.type)) errors.push(`${element.id}: unsupported type "${element.type}".`);
    
    if (typeof element.mark !== "string" || !element.mark.trim()) errors.push(`${element.id}: piece mark is required.`);
    
    for (const pointName of ["min", "max"]) {
      const point = element[pointName];
      
      if (!Array.isArray(point) || point.length !== 3 || point.some((value) => !Number.isFinite(value))) {
        errors.push(`${element.id}: ${pointName} must be three finite millimetre coordinates.`);
      }
    }

    if (hasValidBounds(element)) {
      for (let axis = 0; axis < 3; axis += 1) {
        if (element.min[axis] >= element.max[axis]) {
          errors.push(`${element.id}: min must be less than max on ${AXES[axis]}.`);
        }
      }
    }
  }

  return {
    errors,
    warnings: [
      ...findDuplicateBoundsWarnings(elements),
      ...checkDoubleTeeBearing(elements)
    ]
  };
}

export function findDuplicateBoundsWarnings(elements) {
  if (!Array.isArray(elements)) return [];
  
  const warnings = [];
  
  for (let i = 0; i < elements.length; i += 1) {
    const current = elements[i];
    if (!hasValidBounds(current)) continue;
    
    for (let j = 0; j < i; j += 1) {
      const previous = elements[j];

      if (haveSameBounds(current, previous)) {
        warnings.push(`${current.id} has exactly the same box as ${previous.id}; both are retained.`);
      }
    }
  }
  return warnings;
}

export function checkDoubleTeeBearing(elements, minimumBearing = 100) {
  if (!Array.isArray(elements)) return [];
  
  const warnings = [];
  const beams = elements.filter((element) => element?.type === "beam" && hasValidBounds(element));
  const tees = elements.filter((element) => element?.type === "double_tee" && hasValidBounds(element));

  for (const tee of tees) {
    const spanAxis = (tee.max[0] - tee.min[0]) >= (tee.max[1] - tee.min[1]) ? 0 : 1;
    
    const supports = beams.flatMap((beam) => {
      
      if (Math.abs(beam.max[2] - tee.min[2]) > 1) return [];
      
      const overlap = [0, 1].map((axis) =>
        Math.max(0, Math.min(tee.max[axis], beam.max[axis]) - Math.max(tee.min[axis], beam.min[axis]))
      );

      if (overlap.some((amount) => amount === 0)) return [];
      
      const centre = (beam.min[spanAxis] + beam.max[spanAxis]) / 2;
      
      return [{ centre, bearing: overlap[spanAxis] }];
    }).sort((a, b) => a.centre - b.centre);

    const ends = [supports[0], supports.at(-1)];

    if (supports.length < 2 || ends.some((support) => !support || support.bearing < minimumBearing)) {
      const minimum = ends.length ? Math.min(...ends.filter(Boolean).map((support) => support.bearing)) : 0;

      warnings.push(`${tee.id} may have less than ${minimumBearing} mm bearing at an end (minimum detected overlap: ${minimum} mm).`);
    }
  }
  return warnings;
}
