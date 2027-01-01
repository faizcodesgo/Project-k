import { createSorryTeddy } from "./sorry-teddy.js";

const roseFrame = document.querySelector("#rose-frame");
const sorryView = document.querySelector("#sorry-view");
const sorryCanvas = document.querySelector("#sorry-canvas");
const sorryReturn = document.querySelector("#sorry-return");
const sorryReplay = document.querySelector("#sorry-replay");
const sorryStatus = document.querySelector("#sorry-status");
const sorryError = document.querySelector("#sorry-error");
const flowerView = document.querySelector("#flower-view");
const flowerFrame = document.querySelector("#flower-frame");
const flowerReturn = document.querySelector("#flower-return");
const flowerStatus = document.querySelector("#flower-status");
const lifecycle = new AbortController();
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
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

function sendRose(type) {
  roseFrame.contentWindow?.postMessage({ type }, location.origin);
}

function afterTransition(callback) {
  clearTimeout(transitionTimer);
  transitionTimer = setTimeout(callback, reduceMotion.matches ? 0 : 540);
}

function openSorry() {
  if (disposed || activeView !== "rose") return;
  activeView = "sorry";
  sendRose("two-timelines:pause-rose");
  roseFrame.hidden = true;
  flowerView.hidden = true;
  sorryView.hidden = false;
  sorryError.hidden = true;
  sorryError.textContent = "";
  sorryStatus.textContent = "The apology letter is beginning.";
  sorry.play();
  sorryReturn.focus({ preventScroll: true });
}

function openFlower() {
  if (disposed || activeView !== "rose") return;
  activeView = "flower-opening";
  flowerStatus.textContent = "The I hateeeeee youuu flower is beginning to form.";
  sendRose("two-timelines:pause-rose");
  roseFrame.classList.add("is-fading");
  afterTransition(() => {
    if (disposed || activeView !== "flower-opening") return;
    roseFrame.hidden = true;
    flowerView.hidden = false;
    flowerFrame.src = new URL("./love-words-flower.html", location.href).href;
    requestAnimationFrame(() => {
      flowerView.classList.add("is-visible");
      flowerReturn.focus({ preventScroll: true });
    });
    activeView = "flower";
    flowerStatus.textContent = "The I hateeeeee youuu flower is opening.";
  });
}

function returnToRose() {
  if (disposed || activeView === "rose") return;
  if (activeView === "sorry") {
    sorry.stop();
    sorryView.hidden = true;
    roseFrame.hidden = false;
    sendRose("two-timelines:resume-rose");
    activeView = "rose";
    roseFrame.focus({ preventScroll: true });
    return;
  }
  activeView = "rose-returning";
  flowerView.classList.remove("is-visible");
  afterTransition(() => {
    if (disposed || activeView !== "rose-returning") return;
    flowerFrame.src = "about:blank";
    flowerView.hidden = true;
    sorryView.hidden = true;
    roseFrame.hidden = false;
    roseFrame.classList.remove("is-fading");
    sendRose("two-timelines:resume-rose");
    activeView = "rose";
    roseFrame.focus({ preventScroll: true });
    flowerStatus.textContent = "Returned to Rose Strings.";
  });
}

function onRoseAction(event) {
  if (event.origin !== location.origin || event.source !== roseFrame.contentWindow) return;
  if (event.data?.type !== "two-timelines:rose-action") return;
  if (event.data.action === "sorry") openSorry();
  if (event.data.action === "love-words") openFlower();
}

function onKey(event) {
  if (event.key === "Escape" && activeView !== "rose") returnToRose();
  if (event.key.toLowerCase() === "r" && activeView === "sorry") sorry.play();
}

function dispose() {
  if (disposed) return;
  disposed = true;
  clearTimeout(transitionTimer);
  sendRose("two-timelines:pause-rose");
  sorry.destroy();
  flowerFrame.src = "about:blank";
  lifecycle.abort();
}

window.addEventListener("message", onRoseAction, { signal: lifecycle.signal });
window.addEventListener("keydown", onKey, { signal: lifecycle.signal });
window.addEventListener("pagehide", dispose, { once: true, signal: lifecycle.signal });
sorryReturn.addEventListener("click", returnToRose, { signal: lifecycle.signal });
sorryReplay.addEventListener("click", () => sorry.play(), { signal: lifecycle.signal });
flowerReturn.addEventListener("click", returnToRose, { signal: lifecycle.signal });
