export function formSheet(page) {
  return {
    text: page.name,
    props: { x: page.titleBlock.x + 65, y: page.titleBlock.y + 22, height: 2 }
  };
}
