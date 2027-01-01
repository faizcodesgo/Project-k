let offscreen = null;
let context = null;
let workSize = 1;
let artScale = 1;
let rows = [];

self.onmessage = event => {
  const message = event.data;
  try {
    if (message?.type === "init") initialize(message);
    else if (message?.type === "render") renderMask(message);
  } catch (error) {
    self.postMessage({ type: "error", requestId: message?.requestId ?? 0, message: String(error?.message || error) });
  }
};

function initialize(message) {
  for (const row of rows) row.bitmap?.close?.();
  workSize = message.workSize;
  artScale = message.artScale;
  rows = message.rows;
  offscreen = new OffscreenCanvas(workSize, workSize);
  context = offscreen.getContext("2d");
  if (!context) throw new Error("OffscreenCanvas 2D context is unavailable.");
  self.postMessage({ type: "ready", generation: message.generation });
}

function renderMask(message) {
  if (!context || !rows.length) throw new Error("The word-mask worker is not ready.");
  const started = performance.now();
  context.setTransform(1, 0, 0, 1, 0, 0);
  context.clearRect(0, 0, workSize, workSize);
  context.save();
  context.setTransform(artScale, 0, 0, artScale, 0, 0);
  for (let row = 0; row < rows.length; row += 1) {
    const data = rows[row];
    const offset = ((-(data.offset + data.speed * message.time) % 600) + 600) % 600 - 300;
    context.drawImage(data.bitmap, offset - 300, row * 18, 1800, 18);
  }
  context.restore();
  const bitmap = offscreen.transferToImageBitmap();
  self.postMessage({ type: "frame", requestId: message.requestId, time: message.time, renderMs: performance.now() - started, bitmap }, [bitmap]);
}
