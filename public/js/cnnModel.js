/* ═══════════════════════════════════════════════════════════
   CNN MODEL — build, train, predict with TensorFlow.js
   ═══════════════════════════════════════════════════════════ */

import { SPECTRUM, MODEL, MINERALS } from "./config.js";

const MODEL_KEY = "mineral-cnn-v1";

export function buildModel() {
  const m = tf.sequential();

  m.add(tf.layers.conv1d({
    inputShape:[SPECTRUM.LENGTH,1], filters:MODEL.CONV_FILTERS[0],
    kernelSize:MODEL.CONV_KERNELS[0], padding:"same", activation:"relu"
  }));
  m.add(tf.layers.batchNormalization());
  m.add(tf.layers.maxPooling1d({ poolSize:2 }));

  m.add(tf.layers.conv1d({
    filters:MODEL.CONV_FILTERS[1], kernelSize:MODEL.CONV_KERNELS[1],
    padding:"same", activation:"relu"
  }));
  m.add(tf.layers.batchNormalization());
  m.add(tf.layers.maxPooling1d({ poolSize:2 }));

  m.add(tf.layers.conv1d({
    filters:MODEL.CONV_FILTERS[2], kernelSize:MODEL.CONV_KERNELS[2],
    padding:"same", activation:"relu"
  }));
  m.add(tf.layers.batchNormalization());
  m.add(tf.layers.globalAveragePooling1d());

  m.add(tf.layers.dense({ units:MODEL.DENSE_UNITS, activation:"relu" }));
  m.add(tf.layers.dropout({ rate:MODEL.DROPOUT }));
  m.add(tf.layers.dense({ units:MINERALS.length, activation:"softmax" }));

  m.compile({
    optimizer: tf.train.adam(MODEL.LEARNING_RATE),
    loss:"categoricalCrossentropy", metrics:["accuracy"]
  });
  m.summary();
  return m;
}

export function createTensors(tX, tY, vX, vY, nc) {
  return {
    xTr: tf.tidy(() => tf.tensor2d(tX).expandDims(2)),
    yTr: tf.tidy(() => tf.oneHot(tf.tensor1d(tY,"int32"), nc).cast("float32")),
    xVl: tf.tidy(() => tf.tensor2d(vX).expandDims(2)),
    yVl: tf.tidy(() => tf.oneHot(tf.tensor1d(vY,"int32"), nc).cast("float32"))
  };
}

export async function trainModel(model, t, onEpochEnd) {
  const h = { loss:[], accuracy:[], valLoss:[], valAccuracy:[] };
  await model.fit(t.xTr, t.yTr, {
    epochs:MODEL.EPOCHS, batchSize:MODEL.BATCH_SIZE,
    validationData:[t.xVl, t.yVl], shuffle:true,
    callbacks: {
      onEpochEnd:(e, l) => {
        h.loss.push(l.loss); h.accuracy.push(l.acc);
        h.valLoss.push(l.val_loss); h.valAccuracy.push(l.val_acc);
        if (onEpochEnd) onEpochEnd(e, l, h);
      }
    }
  });
  t.xTr.dispose(); t.yTr.dispose(); t.xVl.dispose(); t.yVl.dispose();
  return h;
}

export function predict(model, spectrum) {
  return tf.tidy(() => {
    const out = model.predict(tf.tensor2d([spectrum]).expandDims(2));
    const probs = Array.from(out.dataSync());
    return probs.map((c, i) => ({
      mineral:MINERALS[i].name, formula:MINERALS[i].formula,
      system:MINERALS[i].system, rruffId:MINERALS[i].rruffId,
      color:MINERALS[i].color, confidence:+(c*100).toFixed(2),
      peaks:MINERALS[i].peaks
    })).sort((a, b) => b.confidence - a.confidence);
  });
}

export async function saveModel(m) {
  await m.save(`indexeddb://${MODEL_KEY}`);
  console.log("💾 Model saved");
}

export async function loadModel() {
  try {
    const m = await tf.loadLayersModel(`indexeddb://${MODEL_KEY}`);
    m.compile({ optimizer:tf.train.adam(MODEL.LEARNING_RATE),
      loss:"categoricalCrossentropy", metrics:["accuracy"] });
    console.log("📂 Model loaded");
    return m;
  } catch { return null; }
}

export async function deleteModel() {
  try { await tf.io.removeModel(`indexeddb://${MODEL_KEY}`); } catch {}
}