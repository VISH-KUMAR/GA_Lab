const PROJECTION_SECTION_KEYS = {
  top: "topProjection",
  north: "northSideProjection",
  south: "southSideProjection",
  east: "eastSideProjection",
  west: "westSideProjection"
};

export function getProjectionSectionKey(projectionId) {
  const sectionKey = PROJECTION_SECTION_KEYS[projectionId];
  if (!sectionKey) throw new Error(`Unsupported GAObj projection section "${projectionId}".`);
  
  return sectionKey;
}
