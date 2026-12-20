export function formatMm(value) {
  return String(Math.round(value));
}

export function formatLevelMm(value) {
  return `${value < 0 ? "-" : "+"}${(Math.abs(value) / 1000).toFixed(3)}`;
}

export function boxKey(element) {
  return JSON.stringify([element.min, element.max]);
}
