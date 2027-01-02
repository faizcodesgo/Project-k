import { createAudioTrack } from "./audio-track.js?v=two-timelines-audio-3";

export function createSorryMusic(button) {
  const track = createAudioTrack("./assets/music/atlasaudio-valentines-day-647989.mp3?v=two-timelines-audio-3", {
    volume: 0.4,
    loop: true,
  });
  const listeners = new AbortController();
  let playing = false;
  let pending = false;
  let request = 0;

  function updateButton() {
    button.setAttribute("aria-pressed", String(playing));
    button.textContent = playing ? "♪ Music on" : "♪ Music";
    button.title = playing ? "Turn the Sorry music off" : "Play the uploaded Sorry music";
  }

  async function play() {
    const current = ++request;
    pending = true;
    const started = await track.play();
    if (current !== request) return false;
    pending = false;
    playing = started;
    updateButton();
    if (!started) button.title = "Tap to start the Sorry music";
    return started;
  }

  function stop({ immediate = false } = {}) {
    request += 1;
    pending = false;
    playing = false;
    track.stop({ immediate });
    updateButton();
  }

  button.addEventListener("click", () => {
    if (playing || pending) stop();
    else play();
  }, { signal: listeners.signal });
  updateButton();

  return {
    play,
    stop,
    destroy() {
      stop({ immediate: true });
      listeners.abort();
      track.destroy();
    },
  };
}
