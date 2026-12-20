const AXIS_NAMES = ["x", "y", "z"];

export function createProjectionContext(name, model, page, config) {
  const ranges = AXIS_NAMES.map((_, axis) => ({
    min: Math.min(...model.elements.map((element) => element.min[axis])),
    max: Math.max(...model.elements.map((element) => element.max[axis]))
  }));

  const gridRange = (axis) => {
    const gridAxis = axis === 0 ? model.grids.x : axis === 1 ? model.grids.y : undefined;
    
    if (!gridAxis?.length) return undefined;
    
    return {
      min: Math.min(...gridAxis.map((grid) => grid.at)),
      max: Math.max(...gridAxis.map((grid) => grid.at))
    };
  };

  const horizontalGridRange = gridRange(config.horizontalAxis);
  const verticalGridRange = gridRange(config.verticalAxis);

  const horizontal = horizontalGridRange ?? ranges[config.horizontalAxis];
  const vertical = verticalGridRange ?? ranges[config.verticalAxis];

  const origin = page.layout.projections[name] ?? page.layout.projections.north;
  const horizontalAnchor = config.reverseHorizontal ? horizontal.max : horizontal.min;

  const x = (value) => origin.x +
    (config.reverseHorizontal ? horizontalAnchor - value : value - horizontalAnchor) / page.scale;
  const y = (value) => origin.y + (vertical.max - value) / page.scale;

  // current data is giving box of the elements only 
  // will changes if we are getting something else
  function projectBox(element) {
    const hMin = element.min[config.horizontalAxis];
    const hMax = element.max[config.horizontalAxis];
    const vMin = element.min[config.verticalAxis];
    const vMax = element.max[config.verticalAxis];

    return {
      x: Math.min(x(hMin), x(hMax)),
      y: Math.min(y(vMin), y(vMax)),
      width: Math.abs(x(hMax) - x(hMin)),
      height: Math.abs(y(vMax) - y(vMin)),
      depth: { min: element.min[config.depthAxis], max: element.max[config.depthAxis] }
    };
  }

  function isInFront(candidate, target) {
    if (sameBounds(candidate, target)) return candidate.id.localeCompare(target.id) < 0;
    
    return config.nearSign > 0
      ? candidate.min[config.depthAxis] >= target.max[config.depthAxis]
      : candidate.max[config.depthAxis] <= target.min[config.depthAxis];
  }

  return {
    id: name,
    title: config.title,
    horizontalAxis: config.horizontalAxis,
    verticalAxis: config.verticalAxis,
    depthAxis: config.depthAxis,
    nearSign: config.nearSign,
    reverseHorizontal: config.reverseHorizontal,
    scale: page.scale,
    gridBounds: { horizontal, vertical },
    x,
    y,
    projectBox,
    isInFront,
    frame: {
      x: Math.min(x(horizontal.min), x(horizontal.max)),
      y: y(vertical.max),
      width: (horizontal.max - horizontal.min) / page.scale,
      height: (vertical.max - vertical.min) / page.scale
    }
  };
}

function sameBounds(a, b) {
  return a.min.every((value, index) => value === b.min[index]) &&
    a.max.every((value, index) => value === b.max[index]);
}
