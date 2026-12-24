let ctx: AudioContext | null = null;

/** A short key click; the pitch climbs with the combo. Must be called from a key or click handler. */
export function playKey(ok: boolean, combo: number) {
  try {
    ctx ??= new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const t = ctx.currentTime;
    osc.type = ok ? "triangle" : "square";
    osc.frequency.value = ok ? 420 + Math.min(combo, 40) * 9 : 130;
    gain.gain.setValueAtTime(ok ? 0.12 : 0.05, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.07);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.08);
  } catch {
    // sound is optional
  }
}
