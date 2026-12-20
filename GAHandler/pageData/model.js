export function formModelData(model) {
  return {
    id: model.id,
    name: model.name ?? model.id,
    heading: {
      text: "FRAMING PLAN + GRID ELEVATION",
      props: { x: 16, y: 20, height: 3.2, weight: "bold" }
    },
    subtitle: {
      text: "ORTHOGRAPHIC GENERAL ARRANGEMENT  /  PRECAST CONCRETE",
      props: { x: 16, y: 26, height: 2.1, color: "#68777f" }
    }
  };
}
