import { createAudioTrack } from "./audio-track.js?v=two-timelines-audio-2";

const BAR_SECONDS = 3.05;
const PLUCK_TIMES = [0.08, 0.55, 1.06, 1.56, 2.08, 2.58];
const FLOWER_CUE = {
  chords: [
    [130.81, 196, 261.63, 392],
    [146.83, 220, 293.66, 349.23],
    [174.61, 261.63, 349.23, 392],
    [164.81, 246.94, 329.63, 392],
  ],
  patterns: [[2, 3, 1, 2, 0, 3], [1, 3, 2, 0, 3, 1], [2, 0, 3, 1, 2, 3], [1, 2, 3, 0, 2, 1]],
};

export function createSceneMusic(button) {
  const Audio = window.AudioContext || window.webkitAudioContext;
  const listeners = new AbortController();
  const treeTrack = createAudioTrack("./assets/music/the_mountain-violin-513168.mp3?v=two-timelines-audio-2", {
    volume: 0.38,
    loop: true,
  });
  let context = null;
  let master = null;
  let oscillators = [];
  let envelopes = [];
  let playing = false;
  let pending = false;
  let currentCue = "tree";
  let generation = 0;
  let endTimer = 0;
  let cleanupTimer = 0;

  function updateButton() {
    button.setAttribute("aria-pressed", String(playing));
    button.textContent = pending ? "♪ Starting…" : playing ? "♪ Music on" : "♪ Music";
    button.title = playing ? "Turn this scene's music off" : "Play this scene's music";
  }

  function stop({ immediate = false } = {}) {
    generation += 1;
    window.clearTimeout(endTimer);
    window.clearTimeout(cleanupTimer);
    pending = false;
    playing = false;
    updateButton();

    if (currentCue === "tree") treeTrack.stop({ immediate });
    if (!context || !master) return;

    const stoppingMaster = master;
    const stoppingOscillators = oscillators;
    const stoppingEnvelopes = envelopes;
    master = null;
    oscillators = [];
    envelopes = [];
    const now = context.currentTime;
    const fade = immediate ? 0.02 : 0.34;
    try {
      stoppingMaster.gain.cancelScheduledValues(now);
      stoppingMaster.gain.setValueAtTime(Math.max(stoppingMaster.gain.value, 0.0001), now);
      stoppingMaster.gain.exponentialRampToValueAtTime(0.0001, now + fade);
    } catch {}
    for (const oscillator of stoppingOscillators) {
      try { oscillator.stop(now + fade + 0.03); } catch {}
    }
    cleanupTimer = window.setTimeout(() => {
      for (const oscillator of stoppingOscillators) {
        try { oscillator.disconnect(); } catch {}
      }
      for (const envelope of stoppingEnvelopes) {
        try { envelope.disconnect(); } catch {}
      }
      try { stoppingMaster.disconnect(); } catch {}
    }, Math.ceil(fade * 1000) + 80);
  }

  async function play(cue = currentCue) {
    if (cue !== "tree" && cue !== "flower") return false;
    stop({ immediate: true });
    currentCue = cue;
    const request = generation;

    if (cue === "tree") {
      pending = true;
      updateButton();
      const started = await treeTrack.play();
      if (request !== generation) return false;
      pending = false;
      playing = started;
      updateButton();
      if (!started) button.title = "Tap to start the One Tree music";
      return started;
    }

    if (!Audio) return false;
    try {
      context ||= new Audio();
      if (context.state === "suspended") await context.resume();
      if (request !== generation) return false;

      master = context.createGain();
      master.gain.setValueAtTime(0.0001, context.currentTime);
      master.gain.exponentialRampToValueAtTime(0.2, context.currentTime + 0.55);
      master.connect(context.destination);
      const start = context.currentTime + 0.08;

      FLOWER_CUE.chords.forEach((chord, bar) => {
        const begins = start + bar * BAR_SECONDS;
        chord.forEach((frequency, tone) => {
          const oscillator = context.createOscillator();
          const envelope = context.createGain();
          oscillator.type = tone === 0 ? "sine" : "triangle";
          oscillator.frequency.setValueAtTime(frequency, begins);
          envelope.gain.setValueAtTime(0.0001, begins);
          envelope.gain.exponentialRampToValueAtTime(tone === 0 ? 0.065 : 0.028, begins + 0.42);
          envelope.gain.setValueAtTime(tone === 0 ? 0.065 : 0.028, begins + 2.22);
          envelope.gain.exponentialRampToValueAtTime(0.0001, begins + 2.96);
          oscillator.connect(envelope);
          envelope.connect(master);
          oscillator.start(begins);
          oscillator.stop(begins + 3.02);
          oscillators.push(oscillator);
          envelopes.push(envelope);
        });

        PLUCK_TIMES.forEach((beat, note) => {
          const pluckAt = begins + beat;
          const frequency = chord[FLOWER_CUE.patterns[bar][note]] * 1.5;
          const oscillator = context.createOscillator();
          const envelope = context.createGain();
          oscillator.type = "sine";
          oscillator.frequency.setValueAtTime(frequency, pluckAt);
          oscillator.frequency.exponentialRampToValueAtTime(frequency * 0.987, pluckAt + 0.5);
          envelope.gain.setValueAtTime(0.0001, pluckAt);
          envelope.gain.exponentialRampToValueAtTime(note % 3 === 0 ? 0.09 : 0.065, pluckAt + 0.025);
          envelope.gain.exponentialRampToValueAtTime(0.0001, pluckAt + 0.56);
          oscillator.connect(envelope);
          envelope.connect(master);
          oscillator.start(pluckAt);
          oscillator.stop(pluckAt + 0.61);
          oscillators.push(oscillator);
          envelopes.push(envelope);
        });
      });

      playing = true;
      updateButton();
      endTimer = window.setTimeout(() => stop(), 12_800);
      return true;
    } catch {
      playing = false;
      updateButton();
      return false;
    }
  }

  button.addEventListener("click", () => {
    if (playing || pending) stop();
    else play(currentCue);
  }, { signal: listeners.signal });
  updateButton();

  return {
    play,
    stop,
    destroy() {
      stop({ immediate: true });
      listeners.abort();
      treeTrack.destroy();
      context?.close().catch(() => {});
      context = null;
    },
  };
}
