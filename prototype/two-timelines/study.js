import { createSorryTeddy } from "./sorry-teddy.js?v=two-timelines-audio-4";
import { createSorryMusic } from "./sorry-music.js?v=two-timelines-audio-4";
import { createSceneMusic } from "./special-scene-music.js?v=two-timelines-audio-4";

const roseFrame = document.querySelector("#rose-frame");
const sorryView = document.querySelector("#sorry-view");
const sorryCanvas = document.querySelector("#sorry-canvas");
const sorryReturn = document.querySelector("#sorry-return");
const sorryReplay = document.querySelector("#sorry-replay");
const sorryMusicButton = document.querySelector("#sorry-music-toggle");
const sorryStatus = document.querySelector("#sorry-status");
const sorryError = document.querySelector("#sorry-error");
const repositoryView = document.querySelector("#repository-view");
const repositoryFrame = document.querySelector("#repository-frame");
const repositoryReturn = document.querySelector("#repository-return");
const repositoryMusicButton = document.querySelector("#repository-music-toggle");
const repositoryStatus = document.querySelector("#repository-status");
const REPOSITORY_EXPERIENCES = {
  "one-tree-four-seasons": { title: "One Tree · Four Seasons", src: "./experiences/one-tree-four-seasons.html?v=two-timelines-audio-4", musicCue: "tree" },
  "sakura-opening": { title: "Sakura · The opening bloom", src: "./experiences/sakura-opening.html?v=two-timelines-audio-4" },
  "love-words-flower": { title: "I hateeeeee youuu", src: "./love-words-flower.html?v=two-timelines-audio-4", musicCue: "flower" },
};
const lifecycle = new AbortController();
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
const TRANSITION_MS = reduceMotion.matches ? 0 : 760;
let activeView = "rose";
let transitionTimer = 0;
let disposed = false;

const sorry = createSorryTeddy(sorryCanvas, {
  onPhase(phase) {
    sorryStatus.textContent = phase.label;
    if (phase.id === "error") {
      sorryError.textContent = phase.label;
      sorryError.hidden = false;
    }
  },
});
const sorryMusic = createSorryMusic(sorryMusicButton);
const sceneMusic = createSceneMusic(repositoryMusicButton);

function sendRose(type) {
  roseFrame.contentWindow?.postMessage({ type }, location.origin);
}

function afterTransition(callback) {
  clearTimeout(transitionTimer);
  transitionTimer = setTimeout(callback, TRANSITION_MS);
}

function openSorry() {
  if (disposed || activeView !== "rose") return;
  sceneMusic.stop();
  repositoryMusicButton.hidden = true;
  activeView = "sorry";
  sendRose("two-timelines:pause-rose");
  roseFrame.hidden = false;
  roseFrame.classList.remove("is-fading");
  sorryError.hidden = true;
  sorryError.textContent = "";
  sorryStatus.textContent = "The apology letter is beginning.";
  sorryView.classList.remove("is-visible");
  sorryView.hidden = false;
  sorryView.getBoundingClientRect();
  requestAnimationFrame(() => {
    if (disposed || activeView !== "sorry") return;
    sorryView.classList.add("is-visible");
    roseFrame.classList.add("is-fading");
  });
  sorry.play();
  sorryMusic.play();
  afterTransition(() => {
    if (disposed || activeView !== "sorry") return;
    roseFrame.hidden = true;
    sorryReturn.focus({ preventScroll: true });
  });
}

function openRepositoryExperience(id) {
  const item = REPOSITORY_EXPERIENCES[id];
  if (!item || disposed || activeView !== "rose") return;
  sceneMusic.stop();
  repositoryMusicButton.hidden = !item.musicCue;
  if (item.musicCue) sceneMusic.play(item.musicCue);
  activeView = id;
  repositoryStatus.textContent = `${item.title} is opening.`;
  sendRose("two-timelines:pause-rose");
  roseFrame.hidden = false;
  roseFrame.classList.remove("is-fading");
  repositoryView.classList.remove("is-visible");
  repositoryView.hidden = false;
  repositoryView.getBoundingClientRect();
  repositoryFrame.addEventListener("load", () => {
    if (disposed || activeView !== id) return;
    requestAnimationFrame(() => {
      if (disposed || activeView !== id) return;
      repositoryView.classList.add("is-visible");
      roseFrame.classList.add("is-fading");
    });
    afterTransition(() => {
      if (disposed || activeView !== id) return;
      roseFrame.hidden = true;
      repositoryReturn.focus({ preventScroll: true });
      repositoryStatus.textContent = `${item.title} is ready.`;
    });
  }, { once: true, signal: lifecycle.signal });
  repositoryFrame.src = new URL(item.src, location.href).href;
}

function returnToRose() {
  if (disposed || activeView === "rose" || activeView === "rose-returning") return;
  if (activeView === "sorry") sorry.stop();
  sorryMusic.stop();
  sceneMusic.stop();
  repositoryMusicButton.hidden = true;
  activeView = "rose-returning";
  roseFrame.hidden = false;
  roseFrame.classList.remove("is-fading");
  sorryView.classList.remove("is-visible");
  repositoryView.classList.remove("is-visible");
  repositoryReturn.textContent = "← Return to the strings";
  afterTransition(() => {
    if (disposed || activeView !== "rose-returning") return;
    sorryView.hidden = true;
    repositoryFrame.src = "about:blank";
    repositoryView.hidden = true;
    sendRose("two-timelines:resume-rose");
    activeView = "rose";
    roseFrame.focus({ preventScroll: true });
  });
}

function onRoseAction(event) {
  if (event.origin !== location.origin || event.source !== roseFrame.contentWindow) return;
  if (event.data?.type !== "two-timelines:rose-action") return;
  openRoseAction(event.data.action, event.source);
}

function openRoseAction(action, sourceWindow) {
  if (sourceWindow !== roseFrame.contentWindow) return false;
  if (action === "sorry") {
    openSorry();
    return true;
  }
  if (Object.hasOwn(REPOSITORY_EXPERIENCES, action)) {
    openRepositoryExperience(action);
    return true;
  }
  return false;
}

function onKey(event) {
  if (event.key === "Escape" && activeView !== "rose") returnToRose();
  if (event.key.toLowerCase() === "r" && activeView === "sorry") {
    sorry.play();
    sorryMusic.play();
  }
}

function dispose() {
  if (disposed) return;
  disposed = true;
  clearTimeout(transitionTimer);
  sendRose("two-timelines:pause-rose");
  delete window.openTwoTimelinesAction;
  sorry.destroy();
  sorryMusic.destroy();
  sceneMusic.destroy();
  repositoryFrame.src = "about:blank";
  lifecycle.abort();
}

window.addEventListener("message", onRoseAction, { signal: lifecycle.signal });
window.addEventListener("keydown", onKey, { signal: lifecycle.signal });
window.addEventListener("pagehide", dispose, { once: true, signal: lifecycle.signal });
window.openTwoTimelinesAction = openRoseAction;
sorryReturn.addEventListener("click", returnToRose, { signal: lifecycle.signal });
sorryReplay.addEventListener("click", () => {
  sorry.play();
  sorryMusic.play();
}, { signal: lifecycle.signal });
repositoryReturn.addEventListener("click", returnToRose, { signal: lifecycle.signal });
