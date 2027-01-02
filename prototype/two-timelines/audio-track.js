export function createAudioTrack(source, { volume = 0.42, loop = true } = {}) {
  const audio = new Audio(new URL(source, import.meta.url).href);
  audio.preload = "none";
  audio.loop = loop;
  audio.playsInline = true;

  let playing = false;
  let generation = 0;
  let fadeFrame = 0;

  function clearFade() {
    if (fadeFrame) cancelAnimationFrame(fadeFrame);
    fadeFrame = 0;
  }

  function setVolume(target, duration, request, onComplete) {
    clearFade();
    const startVolume = audio.volume;
    const startTime = performance.now();
    const step = now => {
      if (request !== generation) return;
      const progress = Math.max(0, Math.min(1, (now - startTime) / duration));
      audio.volume = startVolume + (target - startVolume) * progress;
      if (progress < 1) {
        fadeFrame = requestAnimationFrame(step);
        return;
      }
      fadeFrame = 0;
      onComplete?.();
    };
    fadeFrame = requestAnimationFrame(step);
  }

  async function play() {
    const request = ++generation;
    clearFade();
    audio.pause();
    try { audio.currentTime = 0; } catch {}
    audio.volume = 0;
    try {
      await audio.play();
      if (request !== generation) {
        audio.pause();
        return false;
      }
      playing = true;
      setVolume(volume, 700, request);
      return true;
    } catch {
      if (request === generation) playing = false;
      return false;
    }
  }

  function stop({ immediate = false } = {}) {
    const request = ++generation;
    clearFade();
    playing = false;
    const reset = () => {
      audio.pause();
      try { audio.currentTime = 0; } catch {}
      audio.volume = volume;
    };
    if (immediate || audio.paused) {
      reset();
      return;
    }
    setVolume(0, 420, request, reset);
  }

  return {
    play,
    stop,
    isPlaying: () => playing,
    destroy() {
      stop({ immediate: true });
      audio.removeAttribute("src");
      audio.load();
    },
  };
}
