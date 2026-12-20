export function resolveOrientation(orientation = "landscape") {
  if (orientation !== "landscape" && orientation !== "portrait") {
    throw new Error(`Unsupported page orientation: ${orientation}.`);
  }

  return orientation;
}

export function orientSize(size, orientation) {
  const landscape = size.width >= size.height;
  const shouldSwap = (orientation === "landscape") !== landscape;
  
  return shouldSwap
    ? { ...size, width: size.height, height: size.width }
    : { ...size };
}
