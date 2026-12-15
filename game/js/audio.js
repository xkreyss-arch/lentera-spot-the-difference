// audio.js — WebAudio feedback: find chime, wrong buzz, clock tick, fanfare.
// No audio files; every sound is a short oscillator envelope.

let audioContext = null;

export function ensureAudioContext() {
  if (audioContext) {
    if (audioContext.state === "suspended") audioContext.resume();
    return audioContext;
  }
  const AudioCtor = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtor) return null;
  audioContext = new AudioCtor();
  return audioContext;
}

function playTone(frequency, startOffsetSeconds, durationSeconds, type = "sine", volume = 0.16) {
  const context = ensureAudioContext();
  if (!context) return;
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  const startAt = context.currentTime + startOffsetSeconds;
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, startAt);
  gain.gain.setValueAtTime(0.0001, startAt);
  gain.gain.exponentialRampToValueAtTime(volume, startAt + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, startAt + durationSeconds);
  oscillator.connect(gain).connect(context.destination);
  oscillator.start(startAt);
  oscillator.stop(startAt + durationSeconds + 0.05);
}

export function playFindChime(streak) {
  const base = 660 + Math.min(streak, 8) * 55;
  playTone(base, 0, 0.16, "sine", 0.18);
  playTone(base * 1.335, 0.07, 0.2, "sine", 0.16);
  playTone(base * 2, 0.14, 0.26, "triangle", 0.12);
}

export function playWrongBuzz() {
  playTone(165, 0, 0.22, "sawtooth", 0.1);
  playTone(147, 0.05, 0.24, "sawtooth", 0.09);
}

export function playHintSparkle() {
  playTone(1180, 0, 0.14, "triangle", 0.12);
  playTone(1560, 0.08, 0.18, "triangle", 0.1);
}

export function playClockTick() {
  playTone(980, 0, 0.06, "square", 0.05);
}

export function playSceneClearFanfare() {
  for (const [index, frequency] of [523, 659, 784, 1047].entries()) {
    playTone(frequency, index * 0.11, 0.34, "triangle", 0.16);
  }
}

export function playTimeUpTone() {
  playTone(392, 0, 0.3, "triangle", 0.14);
  playTone(311, 0.22, 0.42, "triangle", 0.14);
}
