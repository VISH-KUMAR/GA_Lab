export function hasValidBounds(element) {
  return Boolean(element) && ["min", "max"].every((key) =>
    Array.isArray(element[key]) && element[key].length === 3 && element[key].every(Number.isFinite)
  );
}

export function haveSameBounds(a, b) {
  return hasValidBounds(a) && hasValidBounds(b) &&
    a.min.every((value, index) => value === b.min[index]) &&
    a.max.every((value, index) => value === b.max[index]);
}
