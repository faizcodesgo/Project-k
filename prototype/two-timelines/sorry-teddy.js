// Browser Canvas port of the source creator's sorry-teddy.py.
// Design coordinates, 9x18 text rows, colour mask, ASCII edge cells, and
// row-by-row envelope/teddy transitions stay in the original 900x900 space.
const SORRY = Object.freeze([
  "I'm sorry", "maaf kar do", "Sorry yaar", "lo siento", "je suis désolé", "es tut mir leid",
  "mi dispiace", "desculpa", "прости меня", "przepraszam", "özür dilerim", "maafkan aku",
  "patawad", "xin lỗi", "kshama karo", "mannichidu", "kshamisu", "amake khoma koro",
  "mala maaf kar", "mane maaf karje", "mainu maaf kar de", "aroha mai", "anteeksi", "förlåt",
  "undskyld", "signome", "slicha", "ana asif", "pardon", "het spijt me", "please forgive me",
]);

const DESIGN_SIZE = 900;
const CELL_WIDTH = 9;
const CELL_HEIGHT = 18;
const COLUMNS = DESIGN_SIZE / CELL_WIDTH;
const ROWS = DESIGN_SIZE / CELL_HEIGHT;
const DURATION = 14.5;
const COLORS = Object.freeze({
  purple: "#7a4cc2",
  lavender: "#d9c4ff",
  cream: "#fff2e2",
  fur: "#a86f45",
  furLight: "#e0ad7c",
  furDark: "#5a3520",
  muzzle: "#f2d6b3",
  nose: "#2a160c",
  pink: "#f696dc",
  gold: "#ffd68c",
  background: "rgba(3, 4, 9, .92)",
});

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const ease = value => {
  const t = clamp(value, 0, 1);
  return t * t * (3 - 2 * t);
};

function makeRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

function heartPath(context, cx, cy, size) {
  context.beginPath();
  for (let index = 0; index < 80; index += 1) {
    const angle = index / 80 * Math.PI * 2;
    const x = 16 * Math.sin(angle) ** 3;
    const y = 13 * Math.cos(angle) - 5 * Math.cos(2 * angle) - 2 * Math.cos(3 * angle) - Math.cos(4 * angle);
    const pointX = cx + x * size;
    const pointY = cy - y * size;
    if (index === 0) context.moveTo(pointX, pointY);
    else context.lineTo(pointX, pointY);
  }
  context.closePath();
}

function drawEnvelope(context, now) {
  const x = 120;
  const y = 230;
  const width = 660;
  const height = 430;
  context.save();
  context.fillStyle = COLORS.purple;
  context.fillRect(x, y, width, height);
  context.strokeStyle = COLORS.lavender;
  context.lineWidth = 14;
  context.strokeRect(x, y, width, height);
  context.lineWidth = 12;
  context.beginPath();
  context.moveTo(x, y);
  context.lineTo(x + width / 2, y + height * 0.55);
  context.lineTo(x + width, y);
  context.moveTo(x, y + height);
  context.lineTo(x + width / 2, y + height * 0.45);
  context.lineTo(x + width, y + height);
  context.stroke();

  const pulse = 1 + 0.15 * Math.max(
    Math.exp(-(((now - 2.8) / 0.12) ** 2)),
    Math.exp(-(((now - 3.25) / 0.12) ** 2)),
  );
  heartPath(context, x + width / 2, y + height * 0.55, 2.4 * pulse);
  context.fillStyle = "#e1a8ff";
  context.fill();

  context.font = "bold 110px Arial, Helvetica, sans-serif";
  context.textAlign = "center";
  context.textBaseline = "middle";
  const labelY = y + height - 85;
  context.fillStyle = "#0a0414";
  for (const offsetX of [-6, 0, 6]) {
    for (const offsetY of [-6, 0, 6]) context.fillText("I'M SORRY", x + width / 2 + offsetX, labelY + offsetY);
  }
  context.fillStyle = COLORS.cream;
  context.fillText("I'M SORRY", x + width / 2, labelY);
  context.restore();
}

function drawTeddy(context, now) {
  const centerX = 450;
  const centerY = 300;
  const beat = 1
    + 0.06 * Math.exp(-(((now % 1.15) / 0.07) ** 2))
    + 0.04 * Math.exp(-((((now % 1.15) - 0.22) / 0.07) ** 2));
  context.save();
  for (const side of [-1, 1]) {
    context.fillStyle = COLORS.fur;
    context.beginPath();
    context.ellipse(centerX + side * 80, centerY + 372.5, 65, 42.5, 0, 0, Math.PI * 2);
    context.fill();

    context.beginPath();
    context.arc(centerX + side * 105, centerY - 100, 58, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = COLORS.muzzle;
    context.beginPath();
    context.arc(centerX + side * 105, centerY - 97, 32, 0, Math.PI * 2);
    context.fill();
  }

  context.fillStyle = COLORS.fur;
  context.beginPath();
  context.ellipse(centerX, centerY + 235, 150, 155, 0, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = COLORS.furLight;
  context.beginPath();
  context.ellipse(centerX, centerY, 155, 140, 0, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = COLORS.fur;
  context.beginPath();
  context.ellipse(centerX, centerY + 5, 150, 135, 0, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = COLORS.muzzle;
  context.beginPath();
  context.ellipse(centerX, centerY + 47.5, 75, 57.5, 0, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = COLORS.nose;
  context.beginPath();
  context.ellipse(centerX, centerY + 25, 26, 20, 0, 0, Math.PI * 2);
  context.fill();

  for (const side of [-1, 1]) {
    const eyeX = centerX + side * 58;
    const eyeY = centerY - 24;
    context.fillStyle = COLORS.nose;
    context.beginPath();
    context.ellipse(eyeX, eyeY, 26, 32, 0, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "#fff";
    context.beginPath();
    context.arc(eyeX - 8, centerY - 40, 10, 0, Math.PI * 2);
    context.fill();
  }

  heartPath(context, centerX, centerY + 250, 11.5 * beat);
  context.fillStyle = COLORS.pink;
  context.fill();
  for (const side of [-1, 1]) {
    context.fillStyle = COLORS.fur;
    context.beginPath();
    context.arc(centerX + side * 185, centerY + 250, 44, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = COLORS.muzzle;
    context.beginPath();
    context.arc(centerX + side * 185, centerY + 253, 22, 0, Math.PI * 2);
    context.fill();
  }
  context.restore();
}

// The uploaded clip ends with a small illustrated teddy beside the text-built
// teddy. Keep the companion upright beside it and let only its heart pulse.
function drawCompanionTeddy(context, now) {
  const reveal = ease((now - 12.7) / 1.35);
  if (reveal <= 0) return;
  const scale = 0.47;
  const targetX = 700;
  const targetY = 390 + (1 - reveal) * 24;
  context.save();
  context.globalAlpha = 0.94 * reveal;
  context.translate(targetX - 450 * scale, targetY - 300 * scale);
  context.scale(scale, scale);
  context.shadowColor = "rgba(231, 187, 126, .34)";
  context.shadowBlur = 22;
  drawTeddy(context, now);
  context.restore();
}

function drawOutline(scene, size, artScale) {
  const outline = document.createElement("canvas");
  outline.width = size;
  outline.height = size;
  const context = outline.getContext("2d");
  const pixels = scene.getContext("2d").getImageData(0, 0, size, size).data;
  const cells = new Float32Array(COLUMNS * ROWS);
  const sample = (column, row) => column < 0 || column >= COLUMNS || row < 0 || row >= ROWS
    ? 0 : cells[row * COLUMNS + column];

  for (let row = 0; row < ROWS; row += 1) {
    const top = Math.floor(row * CELL_HEIGHT * artScale);
    const bottom = Math.max(top + 1, Math.ceil((row + 1) * CELL_HEIGHT * artScale));
    for (let column = 0; column < COLUMNS; column += 1) {
      const left = Math.floor(column * CELL_WIDTH * artScale);
      const right = Math.max(left + 1, Math.ceil((column + 1) * CELL_WIDTH * artScale));
      let occupied = 0;
      let count = 0;
      for (let y = top; y < Math.min(size, bottom); y += 1) {
        for (let x = left; x < Math.min(size, right); x += 1) {
          const offset = (y * size + x) * 4;
          if (pixels[offset] + pixels[offset + 1] + pixels[offset + 2] > 30) occupied += 1;
          count += 1;
        }
      }
      cells[row * COLUMNS + column] = count ? occupied / count : 0;
    }
  }

  context.setTransform(artScale, 0, 0, artScale, 0, 0);
  context.font = "bold 17px ui-monospace, Cascadia Code, Consolas, monospace";
  context.textAlign = "left";
  context.textBaseline = "top";
  context.fillStyle = COLORS.lavender;
  for (let row = 0; row < ROWS; row += 1) {
    for (let column = 0; column < COLUMNS; column += 1) {
      const up = row === 0 ? sample(column, row) : sample(column, row - 1);
      const down = row === ROWS - 1 ? sample(column, row) : sample(column, row + 1);
      const left = column === 0 ? sample(column, row) : sample(column - 1, row);
      const right = column === COLUMNS - 1 ? sample(column, row) : sample(column + 1, row);
      const gx = column === 0 ? right - left : column === COLUMNS - 1 ? right - left : (right - left) * 0.5;
      const gy = row === 0 ? down - up : row === ROWS - 1 ? down - up : (down - up) * 0.5;
      if (Math.hypot(gx, gy) <= 0.3) continue;
      const angle = ((Math.atan2(-gy, gx * 2) * 180 / Math.PI + 180) % 180 + 180) % 180;
      const glyph = angle > 70 && angle < 110 ? "|" : angle < 20 || angle > 160 ? "-" : angle > 90 ? "/" : "\\";
      context.fillStyle = COLORS.background;
      context.fillRect(column * CELL_WIDTH, row * CELL_HEIGHT, CELL_WIDTH, CELL_HEIGHT);
      context.fillStyle = COLORS.lavender;
      context.fillText(glyph, column * CELL_WIDTH, row * CELL_HEIGHT - 1);
    }
  }
  return outline;
}

function roundedRect(context, x, y, width, height, radius) {
  const r = Math.min(radius, width * 0.5, height * 0.5);
  context.beginPath();
  context.moveTo(x + r, y);
  context.arcTo(x + width, y, x + width, y + height, r);
  context.arcTo(x + width, y + height, x, y + height, r);
  context.arcTo(x, y + height, x, y, r);
  context.arcTo(x, y, x + width, y, r);
  context.closePath();
}

export function createSorryTeddy(canvas, { onPhase = () => {} } = {}) {
  const display = canvas.getContext("2d", { alpha: true, desynchronized: true });
  const shapeCanvas = document.createElement("canvas");
  const patternCanvas = document.createElement("canvas");
  const compositeCanvas = document.createElement("canvas");
  const listeners = new AbortController();
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const textContext = patternCanvas.getContext("2d", { willReadFrequently: true });
  const compositeContext = compositeCanvas.getContext("2d");
  let shapeContext = shapeCanvas.getContext("2d", { willReadFrequently: true });
  let width = 1;
  let height = 1;
  let pixelRatio = 1;
  let workSize = 360;
  let artScale = workSize / DESIGN_SIZE;
  let displaySize = 1;
  let offsetX = 0;
  let offsetY = 0;
  let time = 0;
  let frameId = 0;
  let playing = false;
  let destroyed = false;
  let phaseId = "";
  let envelopeOutline = null;
  let teddyOutline = null;
  let rowData = [];
  let glowEvents = [];
  let sourceShapeKey = "";
  let renderInterval = 1000 / 30;
  let lastRenderedAt = 0;
  let renderFailureCount = 0;
  let renderWorker = null;
  let workerReady = false;
  let workerPending = false;
  let workerQueuedTime = null;
  let workerMaskBitmap = null;
  let workerGeneration = 0;
  let workerRequestId = 0;
  let qualityLevel = 0;
  let slowFrameCount = 0;
  let fastFrameCount = 0;
  let lastQualityChangeAt = 0;
  let lastMainRenderMs = 0;
  let lastWorkerRenderMs = 0;
  let qualityProfile = "desktop";
  let nextGlowTime = 8.51;
  let glowRandom = makeRandom(0x73a19d4b);

  const phaseFor = value => {
    if (value < 2.4) return { id: "writing-envelope", label: "The apology letter is being written." };
    if (value < 4) return { id: "letter-hold", label: "The finished letter is holding still." };
    if (value < 6.2) return { id: "unravelling", label: "The letter is unravelling into words." };
    if (value < 8.45) return { id: "forming-teddy", label: "The words are forming a teddy bear." };
    if (value < DURATION) return { id: "heart-light", label: "The apology teddy is lighting its heart." };
    return { id: "complete", label: "The apology teddy and its companion are holding their hearts." };
  };

  function reportPhase(value) {
    const phase = phaseFor(value);
    if (phase.id === phaseId) return;
    phaseId = phase.id;
    canvas.dataset.phase = phase.id;
    onPhase(phase);
  }

  function paintShape(draw) {
    shapeContext.setTransform(1, 0, 0, 1, 0, 0);
    shapeContext.clearRect(0, 0, workSize, workSize);
    shapeContext.setTransform(artScale, 0, 0, artScale, 0, 0);
    draw(shapeContext);
  }

  function makeRows() {
    const random = makeRandom(0x5eed7edd);
    const firstEnvelopeRow = Math.floor(230 / CELL_HEIGHT) - 1;
    const finalEnglishRow = Math.ceil((230 + 130) / CELL_HEIGHT);
    return Array.from({ length: ROWS }, (_, row) => {
      let line = "";
      const phrase = row >= firstEnvelopeRow && row < finalEnglishRow
        ? SORRY[0]
        : SORRY[1 + Math.floor(random() * (SORRY.length - 1))];
      while (line.length < 400) line += `${phrase} · `;
      const direction = random() < 0.5 ? -1 : 1;
      const rowCanvas = document.createElement("canvas");
      rowCanvas.width = Math.ceil(1800 * artScale);
      rowCanvas.height = Math.max(1, Math.ceil(CELL_HEIGHT * artScale));
      const rowContext = rowCanvas.getContext("2d");
      rowContext.setTransform(artScale, 0, 0, artScale, 0, 0);
      rowContext.font = "bold 14px ui-monospace, Cascadia Code, Consolas, monospace";
      rowContext.textBaseline = "middle";
      rowContext.fillStyle = "#fff";
      rowContext.fillText(line, 300, CELL_HEIGHT * 0.5);
      return { canvas: rowCanvas, offset: random() * 600, speed: direction * (8 + random() * 10) };
    });
  }

  function makeWordMask(now) {
    textContext.clearRect(0, 0, workSize, workSize);
    textContext.save();
    textContext.setTransform(artScale, 0, 0, artScale, 0, 0);
    for (let row = 0; row < ROWS; row += 1) {
      const data = rowData[row];
      const offset = ((-(data.offset + data.speed * now) % 600) + 600) % 600 - 300;
      textContext.drawImage(data.canvas, offset - 300, row * CELL_HEIGHT, 1800, CELL_HEIGHT);
    }
    textContext.restore();
  }

  function stopMaskWorker() {
    workerGeneration += 1;
    renderWorker?.terminate();
    renderWorker = null;
    workerReady = false;
    workerPending = false;
    workerQueuedTime = null;
    workerMaskBitmap?.close?.();
    workerMaskBitmap = null;
  }

  function useMainThreadMask() {
    renderWorker?.terminate();
    renderWorker = null;
    workerReady = false;
    workerPending = false;
    workerQueuedTime = null;
    workerMaskBitmap?.close?.();
    workerMaskBitmap = null;
    canvas.dataset.renderMode = "main-thread-fallback";
  }

  function requestWordMask(now) {
    if (!workerReady || !renderWorker || destroyed) return;
    if (workerPending) {
      workerQueuedTime = now;
      return;
    }
    workerPending = true;
    workerRequestId += 1;
    try {
      renderWorker.postMessage({ type: "render", requestId: workerRequestId, time: now });
    } catch (error) {
      console.warn("Sorry Teddy worker mask unavailable; using the main-thread fallback.", error);
      useMainThreadMask();
    }
  }

  async function startMaskWorker() {
    stopMaskWorker();
    canvas.dataset.renderMode = "main-thread-fallback";
    if (typeof Worker !== "function" || typeof OffscreenCanvas !== "function" || typeof createImageBitmap !== "function") return;

    const generation = workerGeneration;
    let worker;
    try {
      const workerUrl = new URL("./sorry-render-worker.js", import.meta.url);
      workerUrl.searchParams.set("v", "two-timelines-audio-4");
      worker = new Worker(workerUrl, { type: "module" });
      renderWorker = worker;
      worker.onmessage = event => {
        const message = event.data;
        if (generation !== workerGeneration || worker !== renderWorker || destroyed) {
          message?.bitmap?.close?.();
          return;
        }
        if (message?.type === "ready") {
          workerReady = true;
          canvas.dataset.renderMode = "offscreen-worker";
          requestWordMask(time);
          return;
        }
        if (message?.type === "error") {
          console.warn("Sorry Teddy worker mask failed; using the main-thread fallback.", message.message);
          useMainThreadMask();
          return;
        }
        if (message?.type !== "frame" || message.requestId !== workerRequestId) {
          message?.bitmap?.close?.();
          return;
        }
        workerPending = false;
        workerMaskBitmap?.close?.();
        workerMaskBitmap = message.bitmap;
        lastWorkerRenderMs = Number(message.renderMs) || 0;
        canvas.dataset.workerRenderMs = lastWorkerRenderMs.toFixed(1);
        if (!playing) renderSafely(time);
        if (workerQueuedTime !== null) {
          const queuedTime = workerQueuedTime;
          workerQueuedTime = null;
          requestWordMask(queuedTime);
        }
      };
      worker.onerror = event => {
        console.warn("Sorry Teddy worker could not start; using the main-thread fallback.", event.message || event.type);
        if (generation === workerGeneration && worker === renderWorker) useMainThreadMask();
      };
      const bitmaps = await Promise.all(rowData.map(row => createImageBitmap(row.canvas)));
      if (generation !== workerGeneration || worker !== renderWorker || destroyed) {
        for (const bitmap of bitmaps) bitmap.close?.();
        worker?.terminate();
        return;
      }
      const workerRows = rowData.map((row, index) => ({ bitmap: bitmaps[index], offset: row.offset, speed: row.speed }));
      worker.postMessage({ type: "init", generation, workSize, artScale, rows: workerRows }, bitmaps);
    } catch (error) {
      console.warn("Sorry Teddy worker mask unavailable; using the main-thread fallback.", error);
      if (generation === workerGeneration && worker === renderWorker) useMainThreadMask();
    }
  }

  function composeSourceColour() {
    // Canvas performs the text/shape color intersection natively. The former
    // JavaScript getImageData loop processed up to 230,400 pixels on every frame.
    compositeContext.setTransform(1, 0, 0, 1, 0, 0);
    compositeContext.globalCompositeOperation = "source-over";
    compositeContext.clearRect(0, 0, workSize, workSize);
    compositeContext.drawImage(patternCanvas, 0, 0);
    compositeContext.globalCompositeOperation = "source-in";
    compositeContext.drawImage(shapeCanvas, 0, 0);
    compositeContext.globalCompositeOperation = "source-over";
  }

  function makeScene(outline, now) {
    if (workerMaskBitmap) {
      textContext.setTransform(1, 0, 0, 1, 0, 0);
      textContext.clearRect(0, 0, workSize, workSize);
      textContext.drawImage(workerMaskBitmap, 0, 0, workSize, workSize);
    } else {
      makeWordMask(now);
    }
    composeSourceColour();
    compositeContext.drawImage(outline, 0, 0);
    return compositeCanvas;
  }

  function drawRows(context, art, start, goingOut, now) {
    const sourceRowHeight = workSize / ROWS;
    for (let row = 0; row < ROWS; row += 1) {
      const order = goingOut ? row : ROWS - 1 - row;
      const amount = ease((now - start - order / ROWS * 1.6) / 0.8);
      const side = row % 2 ? 1 : -1;
      const distance = side * (goingOut ? amount ** 2 : (1 - amount) ** 2) * 1170;
      context.drawImage(
        art,
        0, row * sourceRowHeight, workSize, sourceRowHeight + 0.25,
        distance, row * CELL_HEIGHT, DESIGN_SIZE, CELL_HEIGHT + 0.25,
      );
    }
  }

  function revealTop(context, art, amount) {
    context.save();
    context.beginPath();
    context.rect(0, 0, DESIGN_SIZE, DESIGN_SIZE * amount);
    context.clip();
    context.drawImage(art, 0, 0, DESIGN_SIZE, DESIGN_SIZE);
    context.restore();
  }

  function addGlowEvents(now) {
    glowEvents = glowEvents.filter(item => now - item.born <= 0.9);
    while (nextGlowTime <= now) {
      const angle = glowRandom() * Math.PI * 2;
      const radius = glowRandom() * 70;
      glowEvents.push({
        phrase: SORRY[Math.floor(glowRandom() * (SORRY.length - 1))],
        x: 450 + Math.cos(angle) * radius * 1.6,
        y: 520 + Math.sin(angle) * radius,
        born: nextGlowTime,
      });
      nextGlowTime += 1.01;
    }
  }

  function drawHeartGlow(context, now) {
    if (now <= 8.5) return;
    addGlowEvents(now);
    context.save();
    // The teddy mask preserves the text pattern and silhouette, so the pink
    // heart drawn into the source shape cannot retain its fill color. Draw the
    // heart explicitly in the final stage to keep it visible on every device.
    const bloom = ease((now - 8.45) / 0.42);
    const beat = 1 + 0.06 * Math.exp(-(((now % 1.15) / 0.07) ** 2))
      + 0.04 * Math.exp(-((((now % 1.15) - 0.22) / 0.07) ** 2));
    heartPath(context, 450, 550, 5.6 * bloom * beat);
    context.shadowColor = `rgba(246,150,220,${0.72 * bloom})`;
    context.shadowBlur = 22 * beat * bloom;
    context.fillStyle = `rgba(246,150,220,${0.82 * bloom})`;
    context.fill();
    context.shadowBlur = 0;
    context.strokeStyle = `rgba(255,214,140,${0.92 * bloom})`;
    context.lineWidth = 6 * bloom;
    context.stroke();
    for (const item of glowEvents.slice(-4)) {
      const age = now - item.born;
      if (age > 0.9) continue;
      const visible = age > 0.1 && age < 0.2 ? 0 : 1;
      if (!visible) continue;
      context.font = "bold 26px ui-monospace, Cascadia Code, Consolas, monospace";
      context.textAlign = "center";
      context.textBaseline = "middle";
      const box = { width: context.measureText(item.phrase).width + 24, height: 40 };
      const x = item.x;
      const y = item.y - 20 * ease(age / 0.3);
      context.globalAlpha = 1;
      context.fillStyle = COLORS.background;
      roundedRect(context, x - box.width / 2, y - box.height / 2, box.width, box.height, 12);
      context.fill();
      context.shadowColor = "rgba(255,214,140,0.28)";
      context.shadowBlur = 4 * beat;
      context.fillStyle = COLORS.gold;
      context.fillText(item.phrase, x, y);
      context.shadowBlur = 0;
    }
    context.restore();
  }

  function observeFrameCost(cost, source) {
    if (!Number.isFinite(cost) || cost <= 0 || destroyed) return;
    if (source === "main") lastMainRenderMs = cost;
    else lastWorkerRenderMs = cost;
    canvas.dataset.mainRenderMs = lastMainRenderMs.toFixed(1);
    canvas.dataset.workerRenderMs = lastWorkerRenderMs.toFixed(1);
    const totalCost = Math.max(lastMainRenderMs, lastWorkerRenderMs);
    const budget = renderInterval;
    const now = performance.now();
    if (now - lastQualityChangeAt < 2200) return;
    if (totalCost > budget * 0.72) {
      slowFrameCount += 1;
      fastFrameCount = 0;
    } else if (totalCost < budget * 0.38) {
      fastFrameCount += 1;
      slowFrameCount = 0;
    } else {
      slowFrameCount = 0;
      fastFrameCount = 0;
    }

    if (slowFrameCount >= 5 && qualityLevel < 2) {
      qualityLevel += 1;
      lastQualityChangeAt = now;
      slowFrameCount = 0;
      fastFrameCount = 0;
      canvas.dataset.quality = `${qualityProfile}-level-${qualityLevel}`;
      resize();
      return;
    }
    if (fastFrameCount >= 90 && qualityLevel > 0) {
      qualityLevel -= 1;
      lastQualityChangeAt = now;
      slowFrameCount = 0;
      fastFrameCount = 0;
      canvas.dataset.quality = `${qualityProfile}-level-${qualityLevel}`;
      resize();
    }
  }

  function drawAt(now) {
    if (destroyed || !rowData.length) return;
    time = Math.max(0, now);
    canvas.dataset.time = time.toFixed(2);
    reportPhase(time);
    const isEnvelope = time < 6.2;
    const shapeKey = `${isEnvelope ? "envelope" : "teddy"}:${Math.floor(time * 15)}`;
    if (shapeKey !== sourceShapeKey) {
      paintShape(context => {
        if (isEnvelope) drawEnvelope(context, time);
        else drawTeddy(context, time);
      });
      sourceShapeKey = shapeKey;
    }
    const art = makeScene(isEnvelope ? envelopeOutline : teddyOutline, time);

    display.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    display.clearRect(0, 0, width, height);
    display.save();
    display.translate(offsetX, offsetY);
    display.scale(displaySize / DESIGN_SIZE, displaySize / DESIGN_SIZE);
    if (time < 2.4) revealTop(display, art, ease(time / 2.4));
    else if (time < 4) display.drawImage(art, 0, 0, DESIGN_SIZE, DESIGN_SIZE);
    else if (time < 6.2) drawRows(display, art, 4, true, time);
    else if (time < 8.45) drawRows(display, art, 6.2, false, time);
    else {
      const companionReveal = ease((time - 12.7) / 1.35);
      const primaryScale = 1 - 0.25 * companionReveal;
      display.save();
      display.translate((1 - primaryScale) * DESIGN_SIZE / 2 - 72 * companionReveal, (1 - primaryScale) * DESIGN_SIZE / 2);
      display.scale(primaryScale, primaryScale);
      display.drawImage(art, 0, 0, DESIGN_SIZE, DESIGN_SIZE);
      drawHeartGlow(display, time);
      display.restore();
      drawCompanionTeddy(display, time);
    }
    if (time < 4) {
      const sorryReveal = ease((time - 0.22) / 0.7);
      if (sorryReveal > 0) {
        display.save();
        display.globalAlpha = sorryReveal;
        display.font = "bold 76px Georgia, 'Times New Roman', serif";
        display.textAlign = "center";
        display.textBaseline = "middle";
        display.lineWidth = 8;
        display.strokeStyle = "rgba(5, 3, 10, .78)";
        display.strokeText("SORRY", DESIGN_SIZE / 2, 330);
        display.shadowColor = "rgba(226, 196, 255, .55)";
        display.shadowBlur = 18;
        display.fillStyle = COLORS.cream;
        display.fillText("SORRY", DESIGN_SIZE / 2, 330);
        display.restore();
      }
    }
    display.restore();
  }

  function phaseState() {
    return { ...phaseFor(time), playing, time, duration: DURATION };
  }

  function renderSafely(nextTime) {
    const previousTime = time;
    const started = performance.now();
    try {
      drawAt(nextTime);
      observeFrameCost(performance.now() - started, "main");
      renderFailureCount = 0;
      delete canvas.dataset.renderError;
      return true;
    } catch (error) {
      time = previousTime;
      phaseId = "";
      renderFailureCount += 1;
      canvas.dataset.renderError = "retrying";
      if (renderFailureCount === 1) {
        console.error("Sorry Teddy render failed; the animation will retry the same frame.", error);
      }
      if (renderFailureCount >= 3) {
        playing = false;
        stopFrame();
        canvas.dataset.renderError = "failed";
        onPhase({ id: "error", label: "The Sorry animation hit a render error. Return to the rose and try again." });
      }
      return false;
    }
  }

  function render() {
    renderSafely(time);
  }

  function resize() {
    width = Math.max(1, canvas.clientWidth || window.innerWidth);
    height = Math.max(1, canvas.clientHeight || window.innerHeight);
    const mobile = window.matchMedia("(max-width: 700px), (pointer: coarse)").matches;
    const nextProfile = mobile ? "mobile" : "desktop";
    if (nextProfile !== qualityProfile) {
      qualityProfile = nextProfile;
      qualityLevel = 0;
      slowFrameCount = 0;
      fastFrameCount = 0;
    }
    lastMainRenderMs = 0;
    lastWorkerRenderMs = 0;
    slowFrameCount = 0;
    fastFrameCount = 0;
    const workSizes = mobile ? [300, 250, 210] : [360, 300, 240];
    const cadenceFactors = [1, 1.28, 1.58];
    const pixelFactors = [1, 0.88, 0.76];
    const baseRatio = Math.min(window.devicePixelRatio || 1, mobile ? 1.25 : 1.35);
    pixelRatio = baseRatio * pixelFactors[qualityLevel];
    renderInterval = 1000 / (mobile ? 24 : 30) * cadenceFactors[qualityLevel];
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    display.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    workSize = Math.max(180, Math.min(workSizes[qualityLevel], Math.round(Math.min(width, height) * 0.7)));
    artScale = workSize / DESIGN_SIZE;
    shapeCanvas.width = workSize;
    shapeCanvas.height = workSize;
    patternCanvas.width = workSize;
    patternCanvas.height = workSize;
    compositeCanvas.width = workSize;
    compositeCanvas.height = workSize;
    sourceShapeKey = "";
    lastRenderedAt = 0;
    shapeContext = shapeCanvas.getContext("2d", { willReadFrequently: true });
    shapeContext.setTransform(artScale, 0, 0, artScale, 0, 0);
    rowData = makeRows();
    canvas.dataset.quality = `${qualityProfile}-level-${qualityLevel}`;

    paintShape(context => drawEnvelope(context, 0));
    envelopeOutline = drawOutline(shapeCanvas, workSize, artScale);
    paintShape(context => drawTeddy(context, 0));
    teddyOutline = drawOutline(shapeCanvas, workSize, artScale);
    displaySize = Math.min(width * 0.94, height * 0.82);
    offsetX = (width - displaySize) * 0.5;
    offsetY = (height - displaySize) * 0.5 + Math.min(16, height * 0.022);
    startMaskWorker();
    render();
  }

  function stopFrame() {
    if (frameId) cancelAnimationFrame(frameId);
    frameId = 0;
  }

  function tick(now) {
    frameId = 0;
    if (!playing || destroyed || document.hidden || reducedMotion.matches) return;
    if (lastRenderedAt && now - lastRenderedAt < renderInterval) {
      frameId = requestAnimationFrame(tick);
      return;
    }
    // Advance from visible elapsed time. The old 50ms cap made a 5fps device
    // progress only 250ms per second and left the teddy sequence appearing stuck.
    // lastRenderedAt is reset on tab hide/show, so hidden time stays paused.
    const delta = lastRenderedAt ? Math.max(0, (now - lastRenderedAt) / 1000) : 1 / 60;
    const nextTime = time + delta;
    requestWordMask(nextTime);
    const rendered = renderSafely(nextTime);
    if (rendered) lastRenderedAt = now;
    if (playing) frameId = requestAnimationFrame(tick);
  }

  function play() {
    if (destroyed) return;
    stopFrame();
    time = 0;
    workerMaskBitmap?.close?.();
    workerMaskBitmap = null;
    lastRenderedAt = 0;
    phaseId = "";
    glowEvents = [];
    nextGlowTime = 8.51;
    glowRandom = makeRandom(0x73a19d4b);
    requestWordMask(0);
    playing = true;
    renderSafely(0);
    lastRenderedAt = performance.now();
    if (reducedMotion.matches) {
      playing = false;
      requestWordMask(DURATION);
      renderSafely(DURATION);
      return;
    }
    frameId = requestAnimationFrame(tick);
  }

  function stop() {
    playing = false;
    stopFrame();
  }

  function destroy() {
    if (destroyed) return;
    stop();
    destroyed = true;
    stopMaskWorker();
    listeners.abort();
    canvas.width = 1;
    canvas.height = 1;
    shapeCanvas.width = 1;
    patternCanvas.width = 1;
    compositeCanvas.width = 1;
    envelopeOutline = null;
    teddyOutline = null;
    rowData = [];
    glowEvents = [];
  }

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      stopFrame();
      lastRenderedAt = 0;
    }
    else if (playing && !reducedMotion.matches) {
      lastRenderedAt = 0;
      frameId = requestAnimationFrame(tick);
    }
  }, { signal: listeners.signal });
  window.addEventListener("resize", resize, { signal: listeners.signal });
  reducedMotion.addEventListener("change", event => {
    if (!event.matches || destroyed) return;
    playing = false;
    stopFrame();
    requestWordMask(DURATION);
    renderSafely(DURATION);
  }, { signal: listeners.signal });

  resize();
  return { play, stop, destroy, resize, getState: phaseState };
}
