export function classifyByProjection(elements, projection) {
  const visibleElements = [];
  const nonVisibleElements = [];

  for (const element of elements) {
    const bounds = projection.projectBox(element);

    const fullyOccluded = elements.some((candidate) => {
      if (candidate === element || !projection.isInFront(candidate, element)) return false;
      
      const cover = projection.projectBox(candidate);
      
      return cover.x <= bounds.x && cover.y <= bounds.y &&
        cover.x + cover.width >= bounds.x + bounds.width &&
        cover.y + cover.height >= bounds.y + bounds.height;
    });

    (fullyOccluded ? nonVisibleElements : visibleElements).push(element);
  }

  return { visibleElements, nonVisibleElements };
}
