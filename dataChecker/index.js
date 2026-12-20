import { checkGrids, checkColumnGridAlignment } from "./gridsCheck.js";
import { checkElements } from "./elementsCheck.js";

export function checkModel(model) {
  if (!model || typeof model !== "object") {
    return { errors: ["Model must be a JSON object."], warnings: [] };
  }

  const errors = [];
  const warnings = [];
  if (typeof model.id !== "string" || !model.id.trim()) errors.push("Model id is required.");

  const gridResult = checkGrids(model.grids);
  errors.push(...gridResult.errors);
  
  const elementResult = checkElements(model.elements);

  errors.push(...elementResult.errors);
  warnings.push(...elementResult.warnings);

  if (Array.isArray(model.grids?.x) && Array.isArray(model.grids?.y)) {
    warnings.unshift(...checkColumnGridAlignment(model.elements, model.grids));
  }

  return { errors, warnings };
}
