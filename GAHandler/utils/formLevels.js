import { formatLevelMm } from "../../Utils/format.js";

export function formLevels(model, projection) {
  const columns = model.elements.filter((element) => element.type === "column");
  const tees = model.elements.filter((element) => element.type === "double_tee");
  
  const topOfColumns = columns.length ? Math.max(...columns.map((element) => element.max[2])) : null;
  const topOfTees = tees.length ? Math.max(...tees.map((element) => element.max[2])) : null;

  return [
    { id: `${projection.id}:level:ground`, value: 0, label: "±0.000  GROUND FLOOR" },
    ...(topOfColumns === null ? [] : [{
      id: `${projection.id}:level:columns`,
      value: topOfColumns,
      label: `${formatLevelMm(topOfColumns)}  TOP OF COLUMN`
    }]),
    ...(topOfTees === null ? [] : [{
      id: `${projection.id}:level:double-tees`,
      value: topOfTees,
      label: `${formatLevelMm(topOfTees)}  TOP OF DOUBLE TEE`
    }])
  ].map((level) => ({ ...level, y: projection.y(level.value) }));
}
