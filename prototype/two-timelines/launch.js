import { startSakuraIntro } from "./sakura-intro.js";

const sakuraStage = document.querySelector("#sakura-stage");
const experience = document.querySelector("#timeline-experience");
const frame = document.querySelector("#timeline-frame");
const lifecycle = new AbortController();
let intro;
let roseRequested = false;
let roseReady = false;
let sakuraComplete = false;
let completed = false;
let revealFrame = 0;
let removeSakuraTimer = 0;

function loadRoseStage() {
  if (roseRequested) return;
  roseRequested = true;
  frame.addEventListener("load", () => {
    roseReady = true;
    revealIfReady();
  }, { once: true, signal: lifecycle.signal });
  frame.src = new URL("./experience.html", import.meta.url).href;
}

function revealIfReady() {
  if (!sakuraComplete || !roseReady || completed) return;
  completed = true;
  experience.hidden = false;
  revealFrame = requestAnimationFrame(() => {
    experience.classList.add("is-visible");
    frame.focus({ preventScroll: true });
  });
  sakuraStage.setAttribute("aria-hidden", "true");
  removeSakuraTimer = window.setTimeout(() => sakuraStage.remove(), 900);
}

const stageObserver = new MutationObserver(() => {
  if (sakuraStage.dataset.stage === "holding") loadRoseStage();
});
stageObserver.observe(sakuraStage, { attributes: true, attributeFilter: ["data-stage"] });

sakuraStage.addEventListener("two-timelines:sakura-complete", () => {
  sakuraComplete = true;
  loadRoseStage();
  revealIfReady();
}, { once: true, signal: lifecycle.signal });

window.addEventListener("pagehide", () => {
  lifecycle.abort();
  stageObserver.disconnect();
  intro?.destroy();
  if (revealFrame) cancelAnimationFrame(revealFrame);
  clearTimeout(removeSakuraTimer);
  frame.src = "about:blank";
}, { once: true, signal: lifecycle.signal });

intro = startSakuraIntro({ root: sakuraStage });
