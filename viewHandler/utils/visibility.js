export function isCoveredInPlan(element, elements) {
  return elements.some((other) => other !== element
    && other.max[2] >= element.max[2]
    && other.min[0] <= element.min[0] && other.max[0] >= element.max[0]
    && other.min[1] <= element.min[1] && other.max[1] >= element.max[1]);
}

export function isCoveredInElevation(element, elements) {
  return elements.some((other) => other !== element
    && other.min[1] < element.min[1]
    && other.min[0] <= element.min[0] && other.max[0] >= element.max[0]
    && other.min[2] <= element.min[2] && other.max[2] >= element.max[2]);
}
