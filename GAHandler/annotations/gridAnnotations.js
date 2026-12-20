export function formGridAnnotations(grids) {
  return grids.map((grid) => ({
    id: `${grid.id}:bubble`,
    viewId: grid.viewId,
    kind: "gridBubble",
    text: grid.name,
    props: {
      x: grid.bubble.x,
      y: grid.bubble.y,
      radius: 2.5,
      textHeight: 2.1
    }
  }));
}
