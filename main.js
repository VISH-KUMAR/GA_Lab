import { checkModel } from "./dataChecker/index.js";
import { formGA } from "./GAHandler/index.js";
import { renderGA, toSvg } from "./renderGA/index.js";

const canvas = document.querySelector("#sheet");
const status = document.querySelector("#status");
const issues = document.querySelector("#issues");
const input = document.querySelector("#model-file");
const download = document.querySelector("#download-svg");
let currentGAObj;

async function loadDefaultModel() {
  try {
    const response = await fetch("./data/fr-01.json");
    if (!response.ok) throw new Error(`Could not load example model (${response.status}).`);
    loadModel(await response.json());
  } catch (error) {
    showError(error.message);
  }
}

function loadModel(model) {
  const result = checkModel(model);
  if (result.errors.length) {
    showError(result.errors.join(" "));
    return;
  }

  currentGAObj = formGA(model, result.warnings);
  renderGA(canvas, currentGAObj);
  document.querySelector("#model-id").textContent = model.id;
  document.querySelector("#page-scale").textContent = currentGAObj.pageData.scale.text;
  status.textContent = `${model.id} · ${model.elements.length} elements · ${currentGAObj.pageData.sheet.text} at ${currentGAObj.pageData.scale.text}`;
  renderWarnings(result.warnings);
  download.disabled = false;
}

function renderWarnings(warnings) {
  issues.replaceChildren();
  for (const warning of warnings) {
    const item = document.createElement("li");
    item.textContent = warning;
    issues.append(item);
  }
  document.querySelector("#warning-panel").hidden = warnings.length === 0;
}

function showError(message) {
  currentGAObj = undefined;
  status.textContent = "Model could not be drawn";
  renderWarnings([message]);
  download.disabled = true;
}

input.addEventListener("change", async (event) => {
  const file = event.target.files?.[0];
  if (!file) return;
  try {
    loadModel(JSON.parse(await file.text()));
  } catch (error) {
    showError(`Invalid JSON: ${error.message}`);
  }
});

download.addEventListener("click", () => {
  if (!currentGAObj) return;
  const blob = new Blob([toSvg(currentGAObj)], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `${currentGAObj.modelId}-general-arrangement.svg`;
  anchor.click();
  URL.revokeObjectURL(url);
});

new ResizeObserver(() => {
  if (currentGAObj) renderGA(canvas, currentGAObj);
}).observe(canvas);

loadDefaultModel();
