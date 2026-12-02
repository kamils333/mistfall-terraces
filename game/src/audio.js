// Tiny synthesized sound effects (Web Audio only, no sample files): a handful of short tones give
// planting, watering and harvesting an instant answer without shipping a single audio file.

let ctx = null;
function audioCtx() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  return ctx;
}

const TONES = {
  till: [220, 0.08],
  plant: [392, 0.1],
  water: [523, 0.12],
  harvest: [659, 0.14],
  coin: [880, 0.09],
  order: [494, 0.2],
  day: [330, 0.25],
  start: [262, 0.3],
};

export function playTone(name) {
  const c = audioCtx();
  if (!c) return;
  const [freq, dur] = TONES[name] ?? [440, 0.1];
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = name === 'harvest' || name === 'coin' ? 'triangle' : 'sine';
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.0001, c.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.18, c.currentTime + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + dur);
  osc.connect(gain).connect(c.destination);
  osc.start();
  osc.stop(c.currentTime + dur + 0.02);
}
