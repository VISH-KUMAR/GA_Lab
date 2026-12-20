import { checkModel } from "./dataChecker/index.js";
import { formGA } from "./GAHandler/index.js";
import { renderGA, toSvg } from "./renderGA/index.js";

const canvas = document.querySelector("#sheet");
const status = document.querySelector("#status");
const issues = document.querySelector("#issues");
const input = document.querySelector("#model-file");
const sampleSelector = document.querySelector("#sample-model");
const sideCheckboxes = [...document.querySelectorAll('input[name="elevation-side"]')];
const download = document.querySelector("#download-svg");
let currentGAObj;
let currentModel;
let currentWarnings = [];
let currentDate;
let currentSide = "north";

async function loadSampleModel(filename) {
  try {
    const response = await fetch(`./data/${filename}`);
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

  currentModel = model;
  currentWarnings = result.warnings;
  currentDate = new Date();
  renderCurrentModel();
}

function renderCurrentModel() {
  currentGAObj = formGA(currentModel, currentWarnings, currentDate, currentSide);
  renderGA(canvas, currentGAObj);
  document.querySelector("#model-id").textContent = currentModel.id;
  document.querySelector("#page-scale").textContent = currentGAObj.pageData.scale.text;
  status.textContent = `${currentModel.id} · ${currentModel.elements.length} elements · ${currentSide} elevation · ${currentGAObj.pageData.sheet.text} at ${currentGAObj.pageData.scale.text}`;
  document.querySelector("#elevation-caption").textContent = `02 / ${currentSide.toUpperCase()} ELEVATION`;
  renderWarnings(currentWarnings);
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
  currentModel = undefined;
  status.textContent = "Model could not be drawn";
  renderWarnings([message]);
  download.disabled = true;
}

sampleSelector.addEventListener("change", () => {
  if (sampleSelector.value) loadSampleModel(sampleSelector.value);
});

input.addEventListener("change", async (event) => {
  const file = event.target.files?.[0];
  if (!file) return;
  try {
    loadModel(JSON.parse(await file.text()));
    if (currentModel) sampleSelector.value = "";
  } catch (error) {
    showError(`Invalid JSON: ${error.message}`);
  }
});

for (const checkbox of sideCheckboxes) {
  checkbox.addEventListener("change", () => {
    if (!checkbox.checked) {
      if (!sideCheckboxes.some((item) => item.checked)) checkbox.checked = true;
      return;
    }

    for (const item of sideCheckboxes) item.checked = item === checkbox;
    currentSide = checkbox.value;
    if (currentModel) renderCurrentModel();
  });
}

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

loadSampleModel(sampleSelector.value);
