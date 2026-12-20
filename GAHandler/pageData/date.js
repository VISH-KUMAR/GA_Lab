export function formDate(page) {
  return {
    text: page.titleBlock.date,
    props: { x: page.titleBlock.x + 3, y: page.titleBlock.y + 22, height: 2 }
  };
}
