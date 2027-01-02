import { startSakuraIntro } from "./sakura-intro.js?v=two-timelines-audio-2";

const sakuraStage = document.querySelector("#sakura-stage");
const experience = document.querySelector("#timeline-experience");
const frame = document.querySelector("#timeline-frame");
const projectReturn = document.querySelector("#project-return");
const lifecycle = new AbortController();
let intro;
let roseRequested = false;
let roseReady = false;
let sakuraComplete = false;
let completed = false;
let revealFrame = 0;
let removeSakuraTimer = 0;

projectReturn.addEventListener("click", (event) => {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    location.assign(projectReturn.href);
    return;
  }
  document.body.classList.add("is-leaving-project");
  window.setTimeout(() => location.assign(projectReturn.href), 320);
}, { signal: lifecycle.signal });

function loadRoseStage() {
  if (roseRequested) return;
  roseRequested = true;
  frame.addEventListener("load", () => {
    roseReady = true;
    revealIfReady();
  }, { once: true, signal: lifecycle.signal });
  const nextExperience = new URL("./experience.html", import.meta.url);
  nextExperience.searchParams.set("v", "two-timelines-audio-2");
  frame.src = nextExperience.href;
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
