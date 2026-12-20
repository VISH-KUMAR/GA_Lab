import { circle, line, rect, text, textTag } from "../Utils/primitives.js";

export function commandsFromGAObj(gaObj) {
  if (gaObj?.kind !== "GAObj") {
    throw new TypeError("renderGA expects a GAObj.");
  }

  const commands = [];
  const projectionSections = getProjectionSections(gaObj);

  addPageCommands(commands, gaObj);

  for (const section of projectionSections) {
    for (const grid of section.grids) {
      commands.push(line(grid.start.x, grid.start.y, grid.end.x, grid.end.y, {
        stroke: "#81939b",
        widthMm: 0.13,
        dash: [1.2, 0.8]
      }));
    }
  }

  for (const section of projectionSections) {
    for (const element of section.elements) {
      commands.push({
        kind: "element",
        rotation: element.props.rotation,
        edges: element.props.edges
      });
    }
  }
  
  for (const section of projectionSections) {
    for (const annotation of section.annotations) {
      addAnnotationCommands(commands, annotation);
    }
  }

  return commands;
}

function getProjectionSections(gaObj) {
  return Object.values(gaObj).filter((value) =>
    value &&
    Array.isArray(value.grids) &&
    Array.isArray(value.annotations) &&
    Array.isArray(value.elements) &&
    Array.isArray(value.views)
  );
}

function addPageCommands(commands, gaObj) {
  const pageData = gaObj.pageData;
  const frame = pageData.frame;
  const titleBlock = pageData.titleBlock;

  commands.push(rect(frame.x, frame.y, frame.width, frame.height, { stroke: "#202b32", widthMm: 0.25 }));
  commands.push(rect(titleBlock.x, titleBlock.y, titleBlock.width, titleBlock.height, { stroke: "#202b32", widthMm: 0.22 }));
  commands.push(line(titleBlock.x, titleBlock.horizontalRules[0], titleBlock.x + titleBlock.width, titleBlock.horizontalRules[0], { widthMm: 0.18 }));
  commands.push(line(titleBlock.dividerX, titleBlock.horizontalRules[0], titleBlock.dividerX, titleBlock.y + titleBlock.height, { widthMm: 0.16 }));
  commands.push(line(titleBlock.x, titleBlock.horizontalRules[1], titleBlock.x + titleBlock.width, titleBlock.horizontalRules[1], { stroke: "#c9d1d4", widthMm: 0.14 }));

  commands.push(text(
    pageData.model.heading.props.x,
    pageData.model.heading.props.y,
    pageData.model.heading.text,
    pageData.model.heading.props
  ));

  commands.push(text(
    pageData.model.subtitle.props.x,
    pageData.model.subtitle.props.y,
    pageData.model.subtitle.text,
    pageData.model.subtitle.props
  ));

  for (const key of ["heading", "id", "scale", "date", "sheet"]) {
    const field = pageData[key];

    commands.push(text(field.props.x, field.props.y, field.text, {
      height: field.props.height,
      weight: field.props.weight,
      anchor: field.props.anchor
    }));
  }
}

function addAnnotationCommands(commands, annotation) {
  const props = annotation.props;

  if (annotation.kind === "gridBubble") {
    commands.push(circle(props.x, props.y, props.radius, { fill: "#ffffff", widthMm: 0.18 }));
    commands.push(text(props.x, props.y + 0.75, annotation.text, {
      height: props.textHeight,
      anchor: "middle",
      weight: "bold"
    }));

    return;
  }

  if (annotation.kind === "dimension") {
    commands.push(line(props.start.x, props.start.y, props.end.x, props.end.y, { widthMm: 0.16 }));
    
    for (const point of [props.start, props.end]) {
      commands.push(line(point.x - 1, point.y + 1, point.x + 1, point.y - 1, { widthMm: 0.16 }));
    }

    textTag(commands, props.x, props.y, annotation.text, props.height);
    return;
  }

  if (props.leader) {
    commands.push(line(
      props.leader.start.x,
      props.leader.start.y,
      props.leader.end.x,
      props.leader.end.y,
      { widthMm: 0.12 }
    ));
  }

  if (annotation.kind === "level") {
    commands.push(line(props.x - 2, props.y, props.x + 2, props.y, { widthMm: 0.16 }));
    commands.push(text(props.x - 2, props.y - 1, annotation.text, { height: props.height, anchor: "end" }));
    return;
  }

  if (props.background) textTag(commands, props.x, props.y, annotation.text, props.height);
  else commands.push(text(props.x, props.y, annotation.text, props));
}
