export function formScale(page) {
  return {
    text: page.titleBlock.scaleLabel,
    props: { x: page.titleBlock.x + 65, y: page.titleBlock.y + 13, height: 2 }
  };
}
