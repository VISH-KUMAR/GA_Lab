export function formId(model, page) {
  return {
    text: model.id,
    props: { x: page.titleBlock.x + 3, y: page.titleBlock.y + 13, height: 2.2 }
  };
}
