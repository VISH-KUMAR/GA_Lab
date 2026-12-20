import { validateModel } from "./dataChecker/index.js";
import { createDrawing } from "./renderer/index.js";
import { renderCanvas } from "./renderer/draw.js";
import { drawingToSvg } from "./renderer/svg.js";

const canvas = document.querySelector("#drawing-canvas");
const fileInput = document.querySelector("#file-input");
const sampleButton = document.querySelector("#sample-button");
const exportButton = document.querySelector("#export-button");
const modelName = document.querySelector("#model-name");
const validation = document.querySelector("#validation");
const emptyState = document.querySelector("#empty-state");
let activeDrawing;
let activeModel;

async function loadSample() {
  setMessage("Loading sample data…");
  try {
    const response = await fetch("/data/fr-01.json");
    if (!response.ok) throw new Error("The sample model could not be loaded.");
    loadModel(await response.json());
  } catch (error) {
    showError(error.message);
  }
}

function loadModel(model) {
  const result = validateModel(model);
  if (result.errors.length) {
    showError(result.errors[0], result.errors.length > 1 ? ` (+${result.errors.length - 1} more)` : "");
    return;
  }

  activeModel = model;
  activeDrawing = createDrawing(model);
  modelName.textContent = model.id;
  document.querySelector("#member-count").textContent = model.elements.length;
  document.querySelector("#grid-count").textContent = model.grids.x.length + model.grids.y.length;
  document.querySelector("#type-count").textContent = new Set(model.elements.map((element) => element.type)).size;
  exportButton.disabled = false;
  emptyState.hidden = true;
  resizeCanvas();

  if (result.warnings.length) {
    setMessage(result.warnings[0], "warning");
  } else {
    setMessage("Model checked · ready to export");
  }
}

function showError(message, extra = "") {
  activeDrawing = null;
  activeModel = null;
  exportButton.disabled = true;
  modelName.textContent = "No valid model";
  document.querySelector("#member-count").textContent = "—";
  document.querySelector("#grid-count").textContent = "—";
  document.querySelector("#type-count").textContent = "—";
  emptyState.hidden = false;
  setMessage(`${message}${extra}`, "error");
}

function setMessage(message, state = "") {
  validation.className = `validation${state ? ` ${state}` : ""}`;
  validation.lastElementChild.textContent = message;
}

function resizeCanvas() {
  if (activeDrawing) renderCanvas(canvas, activeDrawing);
}

fileInput.addEventListener("change", async (event) => {
  const [file] = event.target.files || [];
  if (!file) return;
  try {
    loadModel(JSON.parse(await file.text()));
  } catch (error) {
    showError(error instanceof SyntaxError ? "The selected file is not valid JSON." : error.message);
  }
  fileInput.value = "";
});

sampleButton.addEventListener("click", loadSample);
exportButton.addEventListener("click", () => {
  if (!activeDrawing || !activeModel) return;
  const svg = drawingToSvg(activeDrawing);
  const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `${activeModel.id}-GA.svg`;
  link.click();
  URL.revokeObjectURL(url);
});

if ("ResizeObserver" in window) {
  new ResizeObserver(resizeCanvas).observe(canvas);
} else {
  window.addEventListener("resize", resizeCanvas);
}

loadSample();
