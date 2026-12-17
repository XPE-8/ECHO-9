// Keep classic global namespace instead of ESM so index.html runs straight from file://
(function (global) {
  const OS = (global.KestrelOS = global.KestrelOS || {});
  let ctx = null;
  let muted = false;

  function getCtx() {
    if (muted) return null;
    if (!ctx) {
      const Ctx = global.AudioContext || global.webkitAudioContext;
      if (!Ctx) return null;
      ctx = new Ctx();
    }
    if (ctx.state === "suspended") ctx.resume().catch(() => {});
    return ctx;
  }

  function tone(freq, dur, type = "sine", vol = 0.07, delay = 0) {
    const c = getCtx();
    if (!c) return;
    const t0 = c.currentTime + delay;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    // Tiny attack ramp avoids WebAudio pop on short UI clicks
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  OS.sound = {
    get muted() { return muted; },
    setMuted(v) { muted = !!v; },
    click() { tone(880, 0.022, "triangle", 0.03); },
    openWindow() { tone(520, 0.045, "sine", 0.04); tone(740, 0.055, "sine", 0.04, 0.04); },
    closeWindow() { tone(560, 0.04, "sine", 0.035); tone(400, 0.055, "sine", 0.035, 0.03); },
    error() { tone(205, 0.14, "sawtooth", 0.055); tone(165, 0.18, "sawtooth", 0.055, 0.11); },
    notify() { tone(660, 0.08, "sine", 0.05); tone(880, 0.12, "sine", 0.05, 0.07); },
    biosBeep() { tone(880, 0.1, "square", 0.04); },
    secretFound() {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, 0.17, "triangle", 0.055, i * 0.08));
    },
    bootChime() {
      [261.63, 329.63, 392.0, 493.88, 587.33].forEach((f, i) => tone(f, 0.85, "sine", 0.042, i * 0.09));
    },
    voicemailBeeps() {
      tone(440, 0.16, "sine", 0.05);
      tone(1000, 0.32, "sine", 0.05, 0.24);
    },
    alarmPulse() {
      [880, 620, 880, 620].forEach((f, i) => tone(f, 0.14, "square", 0.035, i * 0.18));
    },
    modemHandshake() {
      [697, 770, 852, 941, 697, 852].forEach((f, i) => tone(f, 0.08, "sine", 0.04, i * 0.11));
      [1200, 2100, 1650, 2400, 1800, 2250, 1400, 2600].forEach((f, i) =>
        tone(f, 0.09, "sawtooth", 0.024, 0.8 + i * 0.095)
      );
    }
  };
})(window);
