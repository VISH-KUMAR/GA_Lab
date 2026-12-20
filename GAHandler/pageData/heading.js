export function formHeading(page) {
  return {
    text: page.titleBlock.title.toUpperCase(),
    props: { x: page.titleBlock.x + 3, y: page.titleBlock.y + 5.5, height: 2.5, weight: "bold" }
  };
}
