/* ═══════════════════════════════════════════════════════════
   SYNTHETIC DATA — realistic Raman spectra from RRUFF peaks
   ═══════════════════════════════════════════════════════════ */

import { MINERALS, SPECTRUM, MODEL, SYNTH } from "./config.js";

function gaussian(x, centre, amplitude, fwhm) {
  const sigma = fwhm / 2.355;
  return amplitude * Math.exp(-0.5 * ((x - centre) / sigma) ** 2);
}

function rand(a, b) { return a + Math.random() * (b - a); }

export function generateSpectrum(mineral) {
  const { MIN, MAX, LENGTH } = SPECTRUM;
  const step = (MAX - MIN) / (LENGTH - 1);
  const v = new Float32Array(LENGTH);

  const bOff   = Math.random() * 0.05;
  const bSlope = (Math.random() - 0.5) * 0.00015;
  const bCurve = (Math.random() - 0.5) * 1e-7;
  const noise  = rand(SYNTH.NOISE_MIN, SYNTH.NOISE_MAX);

  for (let i = 0; i < LENGTH; i++) {
    const w  = MIN + i * step;
    const dw = w - MIN;
    v[i] = bOff + bSlope * dw + bCurve * dw * dw;

    for (const [pos, amp] of mineral.peaks) {
      if (amp < SYNTH.MINOR_PEAK_THRESH && Math.random() < SYNTH.MINOR_PEAK_DROP) continue;
      v[i] += gaussian(
        w,
        pos + (Math.random() - 0.5) * 2 * SYNTH.PEAK_SHIFT_MAX,
        amp * rand(SYNTH.PEAK_AMP_MIN, SYNTH.PEAK_AMP_MAX),
        rand(SYNTH.FWHM_MIN, SYNTH.FWHM_MAX)
      );
    }

    v[i] += (Math.random() - 0.5) * noise * 2;
    v[i]  = Math.max(0, v[i]);
  }

  let mx = 0;
  for (let i = 0; i < LENGTH; i++) if (v[i] > mx) mx = v[i];
  if (mx > 0) for (let i = 0; i < LENGTH; i++) v[i] /= mx;
  return v;
}

export function generateDataset(onProgress) {
  const n = MINERALS.length;
  const spc = MODEL.SAMPLES_PER_MINERAL;
  const split = Math.floor(spc * MODEL.TRAIN_SPLIT);
  const trainX = [], trainY = [], valX = [], valY = [];

  for (let c = 0; c < n; c++) {
    for (let s = 0; s < spc; s++) {
      const sp = Array.from(generateSpectrum(MINERALS[c]));
      if (s < split) { trainX.push(sp); trainY.push(c); }
      else           { valX.push(sp);   valY.push(c); }
    }
    if (onProgress) onProgress({
      phase:"generating", mineral:MINERALS[c].name,
      current:c+1, total:n, percent:Math.round(((c+1)/n)*100)
    });
  }

  for (let i = trainX.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [trainX[i],trainX[j]] = [trainX[j],trainX[i]];
    [trainY[i],trainY[j]] = [trainY[j],trainY[i]];
  }

  console.log(`✅ Dataset: ${trainX.length} train + ${valX.length} val (${n} classes, ${SPECTRUM.LENGTH} features)`);
  return { trainX, trainY, valX, valY, numClasses: n };
}

export function generateReferenceSpectrum(mineral) {
  const { MIN, MAX, LENGTH } = SPECTRUM;
  const step = (MAX - MIN) / (LENGTH - 1);
  const w = new Array(LENGTH);
  const y = new Float32Array(LENGTH);

  for (let i = 0; i < LENGTH; i++) {
    w[i] = +(MIN + i * step).toFixed(1);
    for (const [pos, amp] of mineral.peaks) y[i] += gaussian(w[i], pos, amp, 10);
  }

  let mx = 0;
  for (let i = 0; i < LENGTH; i++) if (y[i] > mx) mx = y[i];
  if (mx > 0) for (let i = 0; i < LENGTH; i++) y[i] /= mx;

  return { wavenumbers: w, intensities: Array.from(y) };
}