export function validateModel(model) {
  const errors = [];
  const warnings = [];

  if (!model || typeof model !== "object" || Array.isArray(model)) {
    return { errors: ["The file must contain a JSON object."], warnings };
  }
  if (typeof model.id !== "string" || !model.id.trim()) {
    errors.push("Add a non-empty model id.");
  }

  const grids = model.grids;
  if (!grids || typeof grids !== "object") {
    errors.push("The model must include x and y grid arrays.");
  } else {
    for (const axis of ["x", "y"]) {
      const lines = grids[axis];
      if (!Array.isArray(lines) || lines.length < 2) {
        errors.push(`Add at least two gridlines on the ${axis.toUpperCase()} axis.`);
        continue;
      }
      const names = new Set();
      for (const [index, grid] of lines.entries()) {
        if (!grid || typeof grid.name !== "string" || !grid.name.trim()) {
          errors.push(`${axis.toUpperCase()} grid ${index + 1} needs a name.`);
        } else if (names.has(grid.name)) {
          errors.push(`${axis.toUpperCase()} grid name "${grid.name}" is duplicated.`);
        } else {
          names.add(grid.name);
        }
        if (!Number.isFinite(grid?.at)) {
          errors.push(`${axis.toUpperCase()} grid ${grid?.name || index + 1} needs a numeric position.`);
        }
      }
      const positions = lines.map((grid) => grid?.at);
      if (positions.every(Number.isFinite) && positions.some((value, index) => index > 0 && value <= positions[index - 1])) {
        errors.push(`${axis.toUpperCase()} grid positions must increase in coordinate order.`);
      }
    }
  }

  if (!Array.isArray(model.elements) || model.elements.length === 0) {
    errors.push("Add at least one structural element.");
  } else {
    const ids = new Set();
    const geometry = new Set();
    for (const [index, element] of model.elements.entries()) {
      const label = element?.id || `element ${index + 1}`;
      if (!element || typeof element !== "object") {
        errors.push(`Element ${index + 1} must be an object.`);
        continue;
      }
      if (typeof element.id !== "string" || !element.id.trim()) {
        errors.push(`Element ${index + 1} needs an id.`);
      } else if (ids.has(element.id)) {
        errors.push(`Element id "${element.id}" is duplicated.`);
      } else {
        ids.add(element.id);
      }
      if (typeof element.type !== "string" || !element.type.trim()) {
        errors.push(`${label} needs an element type.`);
      }
      if (typeof element.mark !== "string" || !element.mark.trim()) {
        errors.push(`${label} needs a piece mark.`);
      }
      if (!validBounds(element.min) || !validBounds(element.max)) {
        errors.push(`${label} needs min and max as three numeric coordinates.`);
        continue;
      }
      if (element.min.some((value, axis) => value >= element.max[axis])) {
        errors.push(`${label} must have a min coordinate smaller than max on every axis.`);
        continue;
      }
      const key = `${element.type}:${element.min.join(",")}:${element.max.join(",")}`;
      if (geometry.has(key)) {
        warnings.push(`${label} has the same type and bounds as another element.`);
      } else {
        geometry.add(key);
      }
    }
  }

  return { errors, warnings };
}

function validBounds(value) {
  return Array.isArray(value) && value.length === 3 && value.every(Number.isFinite);
}
