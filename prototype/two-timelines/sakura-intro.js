import { createSakuraScene } from "./sakura-scene.js?v=two-timelines-audio-2";

const GROW_SECONDS = 16;
const HOLD_MS = 1700;
const FADE_SECONDS = 2.25;
const FADE_FALLBACK_MS = 2500;

/** Mount the one-time Sakura intro and dispose its WebGL scene before handoff. */
export function startSakuraIntro({ root, onComplete } = {}) {
  if (!root) throw new Error("startSakuraIntro requires a root element.");

  const canvas = root.querySelector("#gl");
  const stageIndicators = [...root.querySelectorAll("#stages li")];
  const status = root.querySelector("#stage-status");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isMobile = window.matchMedia("(max-width: 700px), (pointer: coarse)").matches;
  const minimumFrameInterval = isMobile ? 1000 / 30 : 0;
  const listeners = new AbortController();
  const scene = createSakuraScene({ canvas, stageIndicators });

  let phase = "growing";
  let elapsed = 0;
  let lastFrame = 0;
  let lastRenderedAt = 0;
  let holdStartedAt = 0;
  let fadeStartedAt = 0;
  let frameId = 0;
  let holdTimer = 0;
  let fadeTimer = 0;
  let disposed = false;

  function cancelFrame() {
    if (frameId) {
      cancelAnimationFrame(frameId);
      frameId = 0;
    }
  }

  function scheduleFrame() {
    if (!disposed && phase !== "complete" && !document.hidden && !frameId) {
      frameId = requestAnimationFrame(tick);
    }
  }

  function tick(now) {
    frameId = 0;
    if (disposed || phase === "complete") return;

    const dt = lastFrame ? Math.min(0.05, (now - lastFrame) / 1000) : 0;
    lastFrame = now;
    if (phase === "growing") elapsed = Math.min(GROW_SECONDS, elapsed + dt);

    if (minimumFrameInterval && lastRenderedAt && now - lastRenderedAt < minimumFrameInterval) {
      scheduleFrame();
      return;
    }
    lastRenderedAt = now;

    let sceneTime = elapsed;
    if (phase === "holding") sceneTime = GROW_SECONDS + Math.min(0.58, Math.max(0, now - holdStartedAt) / 1000 * 0.32);
    if (phase === "fading") {
      sceneTime = GROW_SECONDS + 0.54 + Math.min(FADE_SECONDS, Math.max(0, now - fadeStartedAt) / 1000) * 0.18;
    }
    scene.renderAt(sceneTime);

    if (phase === "growing" && elapsed >= GROW_SECONDS) {
      phase = "holding";
      holdStartedAt = now;
      root.dataset.stage = phase;
      holdTimer = window.setTimeout(beginFade, HOLD_MS);
    }
    scheduleFrame();
  }

  function beginFade() {
    if (disposed || phase !== "holding") return;
    phase = "fading";
    fadeStartedAt = performance.now();
    root.dataset.stage = phase;
    if (reducedMotion) {
      finish(true);
      return;
    }

    root.classList.add("is-fading");
    scheduleFrame();
    fadeTimer = window.setTimeout(() => finish(true), FADE_FALLBACK_MS);
  }

  function onTransitionEnd(event) {
    if (event.target === canvas && event.propertyName === "opacity") finish(true);
  }

  function onVisibilityChange() {
    if (document.hidden) {
      cancelFrame();
      lastFrame = 0;
    } else {
      lastFrame = 0;
      lastRenderedAt = 0;
      scheduleFrame();
    }
  }

  function teardown() {
    if (disposed) return false;
    disposed = true;
    cancelFrame();
    window.clearTimeout(holdTimer);
    window.clearTimeout(fadeTimer);
    listeners.abort();
    scene.dispose();
    canvas.remove();
    return true;
  }

  function finish(completed) {
    if (!teardown() || !completed) return;
    phase = "complete";
    root.dataset.stage = phase;
    root.classList.remove("is-fading");
    if (status) status.textContent = "The Sakura introduction is complete. The next stage is ready.";
    const detail = Object.freeze({ stage: "sakura", nextStage: "rose-strings" });
    root.dispatchEvent(new CustomEvent("two-timelines:sakura-complete", { bubbles: true, detail }));
    onComplete?.(detail);
  }

  root.addEventListener("transitionend", onTransitionEnd, { signal: listeners.signal });
  document.addEventListener("visibilitychange", onVisibilityChange, { signal: listeners.signal });
  window.addEventListener("pagehide", () => teardown(), { once: true, signal: listeners.signal });

  if (reducedMotion) {
    scene.renderAt(GROW_SECONDS);
    phase = "holding";
    holdStartedAt = performance.now();
    root.dataset.stage = phase;
    holdTimer = window.setTimeout(beginFade, HOLD_MS);
  } else {
    scene.renderAt(0);
    scheduleFrame();
  }

  return {
    get phase() { return phase; },
    destroy() { teardown(); },
  };
}
