const CHORDS = [
  [146.83, 220, 261.63, 329.63],
  [116.54, 174.61, 220, 293.66],
  [174.61, 261.63, 349.23, 392],
  [130.81, 196, 293.66, 349.23],
];

export function createSorryMusic(button) {
  const Audio = window.AudioContext || window.webkitAudioContext;
  let context = null;
  let master = null;
  let voices = [];
  let playing = false;
  let generation = 0;
  let endTimer = 0;
  let stopTimer = 0;
  const listeners = new AbortController();

  function setButton() {
    button.setAttribute("aria-pressed", String(playing));
    button.textContent = playing ? "♪ Music on" : "♪ Music";
    button.title = playing ? "Turn the Sorry music off" : "Play the short Sorry music cue";
  }

  function stop({ immediate = false } = {}) {
    generation += 1;
    window.clearTimeout(endTimer);
    window.clearTimeout(stopTimer);
    playing = false;
    setButton();
    if (!context || !master) return;

    const stoppingMaster = master;
    const stoppingVoices = voices;
    master = null;
    voices = [];
    const now = context.currentTime;
    const fade = immediate ? 0.02 : 0.42;
    try {
      stoppingMaster.gain.cancelScheduledValues(now);
      stoppingMaster.gain.setValueAtTime(Math.max(stoppingMaster.gain.value, 0.0001), now);
      stoppingMaster.gain.exponentialRampToValueAtTime(0.0001, now + fade);
      for (const voice of stoppingVoices) voice.stop(now + fade + 0.03);
    } catch {}
    stopTimer = window.setTimeout(() => {
      for (const voice of stoppingVoices) {
        try { voice.disconnect(); } catch {}
      }
      try { stoppingMaster.disconnect(); } catch {}
    }, Math.ceil(fade * 1000) + 80);
  }

  async function play() {
    if (!Audio) return false;
    stop({ immediate: true });
    const request = generation;
    try {
      context ||= new Audio();
      if (context.state === "suspended") await context.resume();
      if (request !== generation) return false;

      master = context.createGain();
      master.gain.setValueAtTime(0.0001, context.currentTime);
      master.gain.exponentialRampToValueAtTime(0.38, context.currentTime + 0.75);
      master.connect(context.destination);
      const start = context.currentTime + 0.08;

      CHORDS.forEach((chord, step) => {
        chord.forEach((frequency, index) => {
          const oscillator = context.createOscillator();
          const envelope = context.createGain();
          const begins = start + step * 3.05 + index * 0.11;
          const ends = start + step * 3.05 + 3.2;
          oscillator.type = index === 0 ? "sine" : "triangle";
          oscillator.frequency.setValueAtTime(frequency, begins);
          envelope.gain.setValueAtTime(0.0001, begins);
          envelope.gain.exponentialRampToValueAtTime(index === 0 ? 0.15 : 0.095, begins + 0.8);
          envelope.gain.setValueAtTime(index === 0 ? 0.15 : 0.095, Math.max(begins + 0.81, ends - 0.65));
          envelope.gain.exponentialRampToValueAtTime(0.0001, ends);
          oscillator.connect(envelope);
          envelope.connect(master);
          oscillator.start(begins);
          oscillator.stop(ends + 0.04);
          voices.push(oscillator, envelope);
        });
      });

      playing = true;
      setButton();
      endTimer = window.setTimeout(() => stop(), 13_200);
      return true;
    } catch {
      playing = false;
      setButton();
      return false;
    }
  }

  button.addEventListener("click", () => playing ? stop() : play(), { signal: listeners.signal });
  setButton();

  return {
    play,
    stop,
    destroy() {
      stop({ immediate: true });
      listeners.abort();
      context?.close().catch(() => {});
      context = null;
    },
  };
}
