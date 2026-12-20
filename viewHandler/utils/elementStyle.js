const styles = new Map([
  ["column", { fill: "#e7ede7", strokeWidth: 0.28 }],
  ["beam", { fill: "#edf1ed", strokeWidth: 0.24 }],
  ["double_tee", { fill: "#f3f0df", strokeWidth: 0.24 }],
]);

export function registerElementStyle(type, style) {
  styles.set(type.toLowerCase(), { ...style });
}

export function getElementStyle(type) {
  return styles.get(type.toLowerCase()) || { fill: "#edf1ed", strokeWidth: 0.24 };
}
