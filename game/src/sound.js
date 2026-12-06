// sound.js — the game's little noises, made with WebAudio and nothing else.
// No sound file is loaded; every blip is an oscillator, and M mutes them all.

let audioCtx = null;

function ctx() {
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    audioCtx = new AC();
  }
  if (audioCtx.state === 'suspended') void audioCtx.resume();
  return audioCtx;
}

function blip(muted, freq, durMs, type, gain) {
  if (muted) return;
  const ac = ctx();
  if (!ac) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  amp.gain.setValueAtTime(gain, ac.currentTime);
  amp.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + durMs / 1000);
  osc.connect(amp);
  amp.connect(ac.destination);
  osc.start();
  osc.stop(ac.currentTime + durMs / 1000);
}

export function clickSound(muted) {
  blip(muted, 620, 70, 'sine', 0.08);
}

export function pickupSound(muted) {
  blip(muted, 520, 90, 'triangle', 0.1);
  setTimeout(() => blip(muted, 780, 110, 'triangle', 0.1), 80);
}

export function lampSound(muted) {
  blip(muted, 392, 160, 'sine', 0.12);
  setTimeout(() => blip(muted, 523, 200, 'sine', 0.12), 130);
  setTimeout(() => blip(muted, 659, 320, 'sine', 0.12), 260);
}
