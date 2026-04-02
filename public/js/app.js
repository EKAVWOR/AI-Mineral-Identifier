/* ═══════════════════════════════════════════════════════════
   APP — main controller
   ═══════════════════════════════════════════════════════════ */

import { MINERALS, MODEL } from "./config.js";
import { generateDataset } from "./syntheticData.js";
import { processSpectrum, parseText, parseCSV, peaksToSpectrum, detectPeaks, getGrid }
  from "./spectrumProcessor.js";
import { buildModel, createTensors, trainModel, predict, saveModel, loadModel, deleteModel }
  from "./cnnModel.js";
import {
  renderTrainingChart, renderSpectrumChart, renderResults,
  renderDatabase, renderMineralDetail, updateProgress, show, hide
} from "./mineralRenderer.js";

let model = null, isTraining = false;
const $ = id => document.getElementById(id);

function switchTab(tab) {
  document.querySelectorAll(".tab-panel").forEach(p => p.classList.add("hidden"));
  document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
  $(tab)?.classList.remove("hidden");
  document.querySelector(`[data-tab="${tab}"]`)?.classList.add("active");
  hide("results-section");
}

function updateModelStatus() {
  const el = $("model-status");
  if (!el) return;
  if (model) {
    el.innerHTML = `<span class="status-dot online"></span>Model ready — ${MINERALS.length} minerals`;
    el.className = "model-status ready";
    $("btn-identify-peaks")?.removeAttribute("disabled");
    $("btn-identify-spectrum")?.removeAttribute("disabled");
  } else {
    el.innerHTML = `<span class="status-dot offline"></span>No model — train first`;
    el.className = "model-status not-ready";
    $("btn-identify-peaks")?.setAttribute("disabled","true");
    $("btn-identify-spectrum")?.setAttribute("disabled","true");
  }
}

/* ═══ TRAINING ═══ */
async function runTraining() {
  if (isTraining) return;
  isTraining = true;
  $("btn-train").disabled = true;
  $("btn-train").textContent = "Training…";
  show("training-progress"); hide("training-done");

  updateProgress("progress-area", 0, "Generating synthetic spectra…");
  await new Promise(r => setTimeout(r, 100));

  const ds = generateDataset(info => {
    updateProgress("progress-area", Math.round(info.percent*.3),
      `Generating ${info.mineral}… (${info.current}/${info.total})`);
  });

  updateProgress("progress-area", 30, "Building CNN model…");
  await new Promise(r => setTimeout(r, 100));

  model = buildModel();
  updateProgress("progress-area", 35, "Preparing tensors…");

  const tensors = createTensors(ds.trainX, ds.trainY, ds.valX, ds.valY, ds.numClasses);

  const history = await trainModel(model, tensors, (epoch, logs, h) => {
    const pct = 35 + Math.round(((epoch+1)/MODEL.EPOCHS)*60);
    updateProgress("progress-area", pct,
      `Epoch ${epoch+1}/${MODEL.EPOCHS} — acc: ${(logs.acc*100).toFixed(1)}% · val: ${(logs.val_acc*100).toFixed(1)}%`);
    renderTrainingChart("training-chart", h);
  });

  updateProgress("progress-area", 97, "Saving model…");
  await saveModel(model);

  updateProgress("progress-area", 100, "✅ Training complete!");
  show("training-done");
  $("training-summary").innerHTML = `
    <strong>${MODEL.EPOCHS} epochs</strong> ·
    <strong>${ds.trainX.length}</strong> train ·
    <strong>${ds.valX.length}</strong> val ·
    Final accuracy: <strong>${(history.valAccuracy.at(-1)*100).toFixed(1)}%</strong>`;

  $("btn-train").disabled = false;
  $("btn-train").textContent = "🔄 Retrain Model";
  isTraining = false;
  updateModelStatus();
}

/* ═══ PREDICT — PEAKS ═══ */
function identifyFromPeaks() {
  if (!model) return alert("Train the model first!");
  const raw = $("peak-input").value.trim();
  if (!raw) return;
  const peaks = raw.split(/[\s,;\n\t]+/).map(Number).filter(n => !isNaN(n) && n > 0);
  if (!peaks.length) return alert("Enter valid peak positions");

  const spectrum = peaksToSpectrum(peaks);
  const preds = predict(model, spectrum);
  show("results-section");
  renderResults("results-container", preds);
  renderSpectrumChart("result-chart", {
    wavenumbers:getGrid(), spectrum, peaks:peaks.map(p=>({position:p,intensity:.95})),
    refPeaks:preds[0].peaks
  },{ refLabel:preds[0].mineral });
}

/* ═══ PREDICT — SPECTRUM TEXT ═══ */
function identifyFromSpectrum() {
  if (!model) return alert("Train the model first!");
  const raw = $("spectrum-input").value.trim();
  if (!raw) return;
  try {
    const { wavenumbers, intensities } = parseText(raw);
    const processed = processSpectrum(wavenumbers, intensities);
    const preds = predict(model, processed);
    const grid = getGrid();
    show("results-section");
    renderResults("results-container", preds);
    renderSpectrumChart("result-chart", {
      wavenumbers:grid, spectrum:processed,
      peaks:detectPeaks(grid,processed), refPeaks:preds[0].peaks
    },{ refLabel:preds[0].mineral });
  } catch(e) { alert("Error: "+e.message); }
}

/* ═══ PREDICT — CSV ═══ */
function identifyFromCSV(file) {
  if (!model) return alert("Train the model first!");
  if (!file) return;
  $("file-label").textContent = file.name;
  const r = new FileReader();
  r.onload = e => {
    try {
      const { wavenumbers, intensities } = parseCSV(e.target.result);
      const processed = processSpectrum(wavenumbers, intensities);
      const preds = predict(model, processed);
      const grid = getGrid();
      show("results-section");
      renderResults("results-container", preds);
      renderSpectrumChart("result-chart", {
        wavenumbers:grid, spectrum:processed,
        peaks:detectPeaks(grid,processed), refPeaks:preds[0].peaks
      },{ refLabel:preds[0].mineral });
    } catch(err) { alert("Error: "+err.message); }
  };
  r.readAsText(file);
}

/* ═══ EXAMPLES ═══ */
const EX = {
  quartz:"128, 206, 265, 355, 464", calcite:"156, 282, 712, 1087",
  pyrite:"344, 379, 430", hematite:"225, 293, 411, 612",
  anatase:"144, 399, 513, 639", diamond:"1332",
  apatite:"430, 590, 962, 1050"
};
const SPEC_EX = {
  quartz:`100,0.02\n128,0.35\n150,0.05\n200,0.08\n206,0.55\n250,0.06\n265,0.30\n300,0.04\n355,0.20\n395,0.25\n430,0.04\n464,1.00\n500,0.03\n600,0.02\n800,0.01\n1000,0.01`,
  calcite:`100,0.01\n156,0.40\n200,0.03\n282,0.55\n350,0.02\n500,0.02\n650,0.02\n712,0.35\n800,0.01\n1000,0.03\n1087,1.00\n1150,0.02`
};

/* ═══ INIT ═══ */
async function init() {
  model = await loadModel();
  updateModelStatus();

  document.querySelectorAll(".tab-btn").forEach(b =>
    b.addEventListener("click", () => switchTab(b.dataset.tab)));

  $("btn-train")?.addEventListener("click", runTraining);
  $("btn-retrain")?.addEventListener("click", async () => {
    await deleteModel(); model = null; updateModelStatus();
    hide("training-done"); runTraining();
  });
  $("btn-identify-peaks")?.addEventListener("click", identifyFromPeaks);
  $("btn-identify-spectrum")?.addEventListener("click", identifyFromSpectrum);
  $("file-input")?.addEventListener("change", e => identifyFromCSV(e.target.files[0]));
  $("btn-browse")?.addEventListener("click", () => $("file-input")?.click());

  const dz = $("drop-zone");
  if (dz) {
    dz.addEventListener("dragover", e => { e.preventDefault(); dz.classList.add("drag-over"); });
    dz.addEventListener("dragleave", () => dz.classList.remove("drag-over"));
    dz.addEventListener("drop", e => { e.preventDefault(); dz.classList.remove("drag-over"); identifyFromCSV(e.dataTransfer.files[0]); });
  }

  document.querySelectorAll("[data-example]").forEach(b =>
    b.addEventListener("click", () => { if (EX[b.dataset.example]) $("peak-input").value = EX[b.dataset.example]; }));
  document.querySelectorAll("[data-spectrum-example]").forEach(b =>
    b.addEventListener("click", () => { if (SPEC_EX[b.dataset.spectrumExample]) $("spectrum-input").value = SPEC_EX[b.dataset.spectrumExample]; }));

  renderDatabase("mineral-grid", m => renderMineralDetail("mineral-detail", m));
  switchTab("tab-train");
}

document.addEventListener("DOMContentLoaded", init);