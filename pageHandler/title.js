export function createTitleBlock(modelId, date = new Date(), scale = 100) {
  return {
    title: "General arrangement",
    modelId,
    scaleLabel: `1:${scale}`,
    sheetLabel: "A3",
    date: date.toISOString().slice(0, 10),
    x: 297,
    y: 253,
    width: 103,
    height: 25
  };
}
