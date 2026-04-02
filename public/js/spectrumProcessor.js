/* ═══════════════════════════════════════════════════════════
   SPECTRUM PROCESSOR — parse, interpolate, preprocess input
   ═══════════════════════════════════════════════════════════ */

import { SPECTRUM } from "./config.js";

export function getGrid() {
  const { MIN, MAX, LENGTH } = SPECTRUM;
  const step = (MAX - MIN) / (LENGTH - 1);
  return Array.from({ length: LENGTH }, (_, i) => +(MIN + i * step).toFixed(2));
}

export function parseText(text) {
  const w = [], y = [];
  for (const line of text.split("\n")) {
    const t = line.trim();
    if (!t || t.startsWith("#") || t.startsWith("w")) continue;
    const p = t.split(/[\s,:;\t]+/).map(Number);
    if (p.length >= 2 && !isNaN(p[0]) && !isNaN(p[1])) { w.push(p[0]); y.push(p[1]); }
  }
  if (w.length < 3) throw new Error("Need at least 3 data points");
  return { wavenumbers: w, intensities: y };
}

export function parseCSV(text) { return parseText(text); }

export function peaksToSpectrum(peaks) {
  const { MIN, MAX, LENGTH } = SPECTRUM;
  const step = (MAX - MIN) / (LENGTH - 1);
  const v = new Float32Array(LENGTH);
  for (let i = 0; i < LENGTH; i++) {
    const w = MIN + i * step;
    for (const p of peaks) {
      const s = 10 / 2.355;
      v[i] += Math.exp(-0.5 * ((w - p) / s) ** 2);
    }
  }
  let mx = 0;
  for (let i = 0; i < LENGTH; i++) if (v[i] > mx) mx = v[i];
  if (mx > 0) for (let i = 0; i < LENGTH; i++) v[i] /= mx;
  return Array.from(v);
}

function interpolateToGrid(w, y) {
  const grid = getGrid();
  return grid.map(target => {
    if (target <= w[0]) return y[0];
    if (target >= w[w.length - 1]) return y[y.length - 1];
    let lo = 0;
    for (let i = 0; i < w.length - 1; i++) {
      if (w[i] <= target && w[i + 1] >= target) { lo = i; break; }
    }
    const f = (target - w[lo]) / (w[lo + 1] - w[lo] || 1);
    return y[lo] + f * (y[lo + 1] - y[lo]);
  });
}

function smooth(v, passes = 2) {
  let a = [...v];
  for (let p = 0; p < passes; p++) {
    const n = new Array(a.length);
    n[0] = a[0]; n[a.length - 1] = a[a.length - 1];
    for (let i = 1; i < a.length - 1; i++) n[i] = (a[i-1]+a[i]+a[i+1]) / 3;
    a = n;
  }
  return a;
}

function subtractBaseline(v) {
  const h = 30;
  const bl = v.map((_, i, a) => {
    let mn = Infinity;
    for (let j = Math.max(0, i-h); j <= Math.min(a.length-1, i+h); j++) if (a[j] < mn) mn = a[j];
    return mn;
  });
  return v.map((x, i) => Math.max(0, x - bl[i]));
}

function normalise(v) {
  let mn = Infinity, mx = -Infinity;
  for (const x of v) { if (x < mn) mn = x; if (x > mx) mx = x; }
  const r = mx - mn || 1;
  return v.map(x => (x - mn) / r);
}

export function processSpectrum(w, y) {
  return normalise(subtractBaseline(smooth(interpolateToGrid(w, y), 2)));
}

export function detectPeaks(w, y) {
  const mx = Math.max(...y);
  const n = y.map(v => v / (mx || 1));
  const s = smooth(n, 1);
  const cands = [];
  for (let i = 1; i < s.length - 1; i++)
    if (s[i] > s[i-1] && s[i] >= s[i+1] && s[i] >= 0.08)
      cands.push({ position: w[i], intensity: s[i] });
  cands.sort((a, b) => b.intensity - a.intensity);
  const out = [];
  for (const c of cands)
    if (!out.some(f => Math.abs(f.position - c.position) < 15)) out.push(c);
  return out.sort((a, b) => a.position - b.position);
}