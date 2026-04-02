/* ═══════════════════════════════════════════════════════════
   MINERAL RENDERER — charts, results, UI rendering
   ═══════════════════════════════════════════════════════════ */

import { MINERALS, SPECTRUM } from "./config.js";
import { generateReferenceSpectrum } from "./syntheticData.js";
import { getGrid } from "./spectrumProcessor.js";

const charts = {};
function destroyChart(id) { if (charts[id]) { charts[id].destroy(); delete charts[id]; } }

/* ── training progress chart ───────────────────────── */
export function renderTrainingChart(canvasId, history) {
  destroyChart(canvasId);
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;

  charts[canvasId] = new Chart(canvas, {
    type:"line",
    data:{
      labels: history.loss.map((_, i) => i + 1),
      datasets:[
        { label:"Train Loss",  data:history.loss,        borderColor:"#dc2626", backgroundColor:"rgba(220,38,38,.08)",  borderWidth:2, fill:true,  pointRadius:0, tension:.3 },
        { label:"Val Loss",    data:history.valLoss,      borderColor:"#f97316", borderWidth:2, borderDash:[5,3], pointRadius:0, tension:.3 },
        { label:"Train Acc",   data:history.accuracy,     borderColor:"#16a34a", backgroundColor:"rgba(22,163,74,.08)", borderWidth:2, fill:true,  pointRadius:0, tension:.3, yAxisID:"y1" },
        { label:"Val Acc",     data:history.valAccuracy,  borderColor:"#0ea5e9", borderWidth:2, borderDash:[5,3], pointRadius:0, tension:.3, yAxisID:"y1" }
      ]
    },
    options:{
      responsive:true, maintainAspectRatio:false,
      interaction:{ mode:"index", intersect:false },
      scales:{
        x:{ title:{ display:true, text:"Epoch", color:"#64748b" }, ticks:{ color:"#94a3b8" }, grid:{ color:"#e2e8f0" } },
        y:{ title:{ display:true, text:"Loss", color:"#64748b" }, min:0, position:"left", ticks:{ color:"#94a3b8" }, grid:{ color:"#e2e8f0" } },
        y1:{ title:{ display:true, text:"Accuracy", color:"#64748b" }, min:0, max:1, position:"right", grid:{ drawOnChartArea:false }, ticks:{ color:"#94a3b8" } }
      },
      plugins:{ legend:{ position:"top", labels:{ usePointStyle:true, pointStyle:"line", color:"#334155" } } }
    }
  });
}

/* ── spectrum chart ────────────────────────────────── */
export function renderSpectrumChart(canvasId, data, options = {}) {
  destroyChart(canvasId);
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  const ds = [];

  if (data.spectrum) {
    ds.push({
      label: options.spectrumLabel || "Input Spectrum",
      data: data.wavenumbers.map((w, i) => ({ x:w, y:data.spectrum[i] })),
      borderColor:"#475569", backgroundColor:"rgba(71,85,105,.06)",
      borderWidth:2, fill:true, pointRadius:0, tension:.3, showLine:true
    });
  }
  if (data.peaks?.length) {
    ds.push({
      label:"Detected Peaks",
      data: data.peaks.map(p => ({ x:p.position||p, y:typeof p==="number"?.95:p.intensity||.95 })),
      backgroundColor:"#dc2626", borderColor:"#dc2626",
      pointRadius:7, pointStyle:"triangle", pointRotation:180, showLine:false
    });
  }
  if (data.refPeaks) {
    ds.push({
      label:(options.refLabel||"Reference")+" peaks",
      data: data.refPeaks.map(([pos])=>({ x:pos, y:1.02 })),
      backgroundColor:"#2563eb", borderColor:"#2563eb",
      pointRadius:6, pointStyle:"rectRot", showLine:false
    });
  }

  charts[canvasId] = new Chart(canvas, {
    type:"scatter", data:{ datasets:ds },
    options:{
      responsive:true, maintainAspectRatio:false,
      interaction:{ mode:"nearest" },
      scales:{
        x:{ title:{ display:true, text:"Wavenumber (cm⁻¹)", font:{ weight:"bold" }, color:"#334155" },
            min:SPECTRUM.MIN-20, max:SPECTRUM.MAX+20, ticks:{ color:"#64748b" }, grid:{ color:"#e2e8f0" } },
        y:{ title:{ display:true, text:"Normalised Intensity", font:{ weight:"bold" }, color:"#334155" },
            min:-.05, max:1.15, ticks:{ color:"#64748b" }, grid:{ color:"#e2e8f0" } }
      },
      plugins:{
        legend:{ labels:{ color:"#334155" } },
        tooltip:{ callbacks:{ label:c=>`${c.dataset.label}: ${c.parsed.x.toFixed(0)} cm⁻¹ (${c.parsed.y.toFixed(3)})` } }
      }
    }
  });
}

/* ── prediction results ────────────────────────────── */
export function renderResults(id, preds) {
  const el = document.getElementById(id);
  if (!el) return;
  const top = preds[0];
  const medals = ["🥇","🥈","🥉","4️⃣","5️⃣"];
  const cc = top.confidence>=70?"#16a34a":top.confidence>=40?"#d97706":"#dc2626";

  let h = `
  <div class="card hero-card">
    <div class="hero-top">
      <div>
        <span class="hero-label">Predicted Mineral</span>
        <h2 class="hero-name">${top.mineral}</h2>
        <span class="hero-formula">${top.formula}</span>
        <span class="hero-meta">${top.system} · RRUFF ${top.rruffId}</span>
      </div>
      <div class="hero-conf">
        <span class="hero-conf-num" style="color:${cc}">${top.confidence}%</span>
        <span class="hero-conf-label">confidence</span>
      </div>
    </div>
    <div class="conf-bar-bg"><div class="conf-bar-fill" style="width:${top.confidence}%;background:${cc}"></div></div>
    <div class="hero-peaks">Known peaks: ${top.peaks.map(([p])=>`<span class="peak-tag">${p}</span>`).join(" ")} cm⁻¹</div>
  </div>
  <div class="card"><h3 class="card-title">Top 5 Candidates</h3><div class="ranking">`;

  preds.slice(0,5).forEach((p,i)=>{
    h += `<div class="rank-row${i===0?" rank-best":""}">
      <span class="rank-medal">${medals[i]}</span>
      <div class="rank-info">
        <div class="rank-header"><span class="rank-name">${p.mineral}</span><span class="rank-conf">${p.confidence}%</span></div>
        <div class="rank-bar-bg"><div class="rank-bar-fill" style="width:${p.confidence}%"></div></div>
      </div>
      <span class="rank-formula">${p.formula}</span>
    </div>`;
  });

  el.innerHTML = h + `</div></div>`;
}

/* ── mineral database grid ─────────────────────────── */
export function renderDatabase(id, onClick) {
  const el = document.getElementById(id);
  if (!el) return;
  el.innerHTML = MINERALS.map((m, i) => `
    <button class="mineral-card" data-idx="${i}" style="border-left:4px solid ${m.color}">
      <strong>${m.name}</strong>
      <span class="mineral-formula">${m.formula}</span>
      <span class="mineral-meta">${m.system} · ${m.peaks.length} peaks</span>
    </button>`).join("");
  el.addEventListener("click", e => {
    const b = e.target.closest(".mineral-card");
    if (b && onClick) onClick(MINERALS[+b.dataset.idx], +b.dataset.idx);
  });
}

/* ── mineral detail view ───────────────────────────── */
export function renderMineralDetail(id, mineral) {
  const el = document.getElementById(id);
  if (!el) return;
  const ref = generateReferenceSpectrum(mineral);
  el.innerHTML = `
    <div class="card fade-in">
      <div class="detail-header">
        <div>
          <h3 class="detail-name">${mineral.name}</h3>
          <span class="detail-formula">${mineral.formula}</span>
          <span class="detail-meta">${mineral.system} · RRUFF ${mineral.rruffId}</span>
        </div>
        <button onclick="document.getElementById('${id}').innerHTML=''" class="btn-close">✕</button>
      </div>
      <div class="detail-peaks">${mineral.peaks.map(([p,a])=>`<span class="peak-tag">${p} cm⁻¹ <small>(${(a*100).toFixed(0)}%)</small></span>`).join(" ")}</div>
      <div class="chart-box"><canvas id="refSpecChart"></canvas></div>
    </div>`;
  setTimeout(() => renderSpectrumChart("refSpecChart", {
    wavenumbers:ref.wavenumbers, spectrum:ref.intensities, refPeaks:mineral.peaks
  },{ spectrumLabel:mineral.name+" Reference", refLabel:mineral.name }), 50);
}

/* ── helpers ───────────────────────────────────────── */
export function updateProgress(id, pct, text) {
  const el = document.getElementById(id);
  if (!el) return;
  el.innerHTML = `<div class="progress-text">${text}</div>
    <div class="progress-bar-bg"><div class="progress-bar-fill" style="width:${pct}%"></div></div>
    <div class="progress-percent">${pct}%</div>`;
}
export function show(id) { document.getElementById(id)?.classList.remove("hidden"); }
export function hide(id) { document.getElementById(id)?.classList.add("hidden"); }