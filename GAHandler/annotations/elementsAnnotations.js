export function formElementsAnnotations(projectionResults) {
  const annotations = [];
  for (const result of projectionResults) {
    annotations.push(formViewTitle(result.view));
    annotations.push(...formPieceMarks(result.elements));
    if (result.view.id === "top") {
      annotations.push(...result.dimensions.map(formDimensionAnnotation));
      annotations.push({
        id: "top:dimensions-unit-note",
        viewId: "top",
        kind: "note",
        text: "DIMENSIONS IN mm",
        props: { x: result.view.frame.x, y: result.view.frame.y + result.view.frame.height + 24, height: 1.8 }
      });
    }
    if (result.view.kind === "elevation") {
      annotations.push(...result.levels.map(formLevelAnnotation(result.projection)));
    }
  }
  return annotations;
}

function formViewTitle(view) {
  const isPlan = view.id === "top";
  return {
    id: `${view.id}:title`,
    viewId: view.id,
    kind: "viewTitle",
    text: `${String(view.number ?? 1).padStart(2, "0")}  ${isPlan ? "PLAN  /  LOOKING DOWN" : view.title.toUpperCase()}`,
    props: {
      x: view.frame.x,
      y: view.frame.y - (isPlan ? 13 : 11),
      height: 2.5,
      weight: "bold"
    }
  };
}

function formPieceMarks(elements) {
  return elements.map((element) => ({
    id: `${element.viewId}:${element.id}:piece-mark`,
    viewId: element.viewId,
    kind: "pieceMark",
    text: element.props.label,
    props: {
      ...element.props.labelPosition,
      height: 2.5,
      anchor: "middle",
      weight: "bold",
      background: true,
      ...(element.props.labelLeader ? { leader: element.props.labelLeader } : {})
    }
  }));
}

function formDimensionAnnotation(dimension) {
  return {
    id: dimension.id,
    viewId: dimension.viewId,
    kind: "dimension",
    text: dimension.label,
    props: {
      start: dimension.start,
      end: dimension.end,
      ...dimension.textPosition,
      height: 2,
      direction: dimension.direction,
      dimensionKind: dimension.kind,
      background: true
    }
  };
}

function formLevelAnnotation(projection) {
  return (level) => ({
    id: level.id,
    viewId: projection.id,
    kind: "level",
    text: level.label,
    props: {
      x: projection.frame.x - 9,
      y: level.y,
      height: 2,
      anchor: "end"
    }
  });
}
