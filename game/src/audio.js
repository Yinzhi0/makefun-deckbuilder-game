// Tiny synthesized sound effects (WebAudio, no audio files). Created lazily
// on the first user gesture; silent in screenshot mode.
let ctx = null;
export function blip(kind) {
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    const notes = { card: [520, 0.07, 'triangle'], hit: [160, 0.12, 'sawtooth'], block: [300, 0.09, 'sine'],
      gold: [880, 0.12, 'sine'], win: [660, 0.25, 'triangle'], hurt: [110, 0.16, 'sawtooth'], click: [440, 0.05, 'sine'] };
    const [freq, dur, type] = notes[kind] || notes.click;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type; osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    osc.connect(gain).connect(ctx.destination);
    osc.start(); osc.stop(ctx.currentTime + dur);
  } catch { /* audio is decoration; never break the game for it */ }
}
