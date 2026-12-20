const escapeXml = (value) => String(value)
  .replaceAll("&", "&amp;")
  .replaceAll("<", "&lt;")
  .replaceAll(">", "&gt;")
  .replaceAll('"', "&quot;")
  .replaceAll("'", "&apos;");

export function drawingToSvg(drawing) {
  const elements = drawing.scene.map((item) => {
    const style = item.style;
    const stroke = style.stroke ? ` stroke="${style.stroke}" stroke-width="${style.strokeWidth || 0}"` : "";
    const fill = style.fill ? ` fill="${style.fill}"` : "";
    const dash = style.dash?.length ? ` stroke-dasharray="${style.dash.join(" ")}"` : "";
    if (item.kind === "line") {
      return `<line x1="${item.x1}" y1="${item.y1}" x2="${item.x2}" y2="${item.y2}"${stroke}${dash}/>`;
    }
    if (item.kind === "rect") {
      return `<rect x="${item.x}" y="${item.y}" width="${item.width}" height="${item.height}"${stroke}${fill}${dash}/>`;
    }
    if (item.kind === "circle") {
      return `<circle cx="${item.cx}" cy="${item.cy}" r="${item.r}"${stroke}${fill}/>`;
    }
    if (item.kind === "text") {
      const anchor = style.anchor === "middle" ? "middle" : style.anchor === "end" ? "end" : "start";
      const font = style.fontFamily || "Arial, sans-serif";
      const weight = style.fontWeight || "400";
      const spacing = style.letterSpacing ? ` letter-spacing="${style.letterSpacing}"` : "";
      const background = style.background
        ? ` paint-order="stroke" stroke="${style.background}" stroke-width="1.5" stroke-linejoin="round"`
        : "";
      return `<text x="${item.x}" y="${item.y}" text-anchor="${anchor}" font-family="${escapeXml(font)}" font-size="${style.fontSize || 2.5}" font-weight="${weight}" fill="${style.fill || "#203a3d"}"${spacing}${background}>${escapeXml(item.value)}</text>`;
    }
    return "";
  }).join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" width="${drawing.width}mm" height="${drawing.height}mm" viewBox="0 0 ${drawing.width} ${drawing.height}">\n<title>General arrangement drawing</title>\n<desc>A3 landscape structural drawing; all coordinates are real millimetres on paper.</desc>\n${elements}\n</svg>\n`;
}
