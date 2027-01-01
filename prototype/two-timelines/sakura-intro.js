import { createSakuraScene } from "./sakura-scene.js";

const GROW_SECONDS = 16;
const HOLD_MS = 1700;
const FADE_FALLBACK_MS = 2500;

/**
 * Mount the one-time Sakura introduction.
 * A bubbling `two-timelines:sakura-complete` event is dispatched after cleanup.
 * The next phase can listen for that event and mount Rose Strings in `root`.
 */
export function startSakuraIntro({ root, onComplete } = {}) {
  if (!root) throw new Error("startSakuraIntro requires a root element.");

  const canvas = root.querySelector("#gl");
  const stageIndicators = [...root.querySelectorAll("#stages li")];
  const status = root.querySelector("#stage-status");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const listeners = new AbortController();
  const scene = createSakuraScene({ canvas, stageIndicators });

  let phase = "growing";
  let elapsed = 0;
  let lastFrame = 0;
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
    if (!disposed && phase === "growing" && !document.hidden && !frameId) {
      frameId = requestAnimationFrame(tick);
    }
  }

  function tick(now) {
    frameId = 0;
    if (disposed || phase !== "growing") return;
    const dt = lastFrame ? Math.min(0.05, (now - lastFrame) / 1000) : 0;
    lastFrame = now;
    elapsed = Math.min(GROW_SECONDS, elapsed + dt);
    scene.renderAt(elapsed);

    if (elapsed >= GROW_SECONDS) {
      phase = "holding";
      root.dataset.stage = phase;
      scene.renderAt(GROW_SECONDS);
      holdTimer = window.setTimeout(beginFade, HOLD_MS);
      return;
    }
    scheduleFrame();
  }

  function beginFade() {
    if (disposed || phase !== "holding") return;
    phase = "fading";
    root.dataset.stage = phase;
    if (reducedMotion) {
      finish(true);
      return;
    }

    root.classList.add("is-fading");
    fadeTimer = window.setTimeout(() => finish(true), FADE_FALLBACK_MS);
  }

  function onTransitionEnd(event) {
    if (event.target === canvas && event.propertyName === "opacity") finish(true);
  }

  function onVisibilityChange() {
    if (phase !== "growing") return;
    if (document.hidden) {
      cancelFrame();
      lastFrame = 0;
    } else {
      lastFrame = 0;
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
