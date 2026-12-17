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
    setMuted(v) {
      muted = !!v;
      if (muted && OS.bgm) OS.bgm.pause();
    },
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

  // Ambient Background Music Engine (3 procedural synth tracks)
  const TRACKS = [
    {
      id: "forgotten_office",
      title: "The Forgotten Office",
      mood: "Slow ambient synth • faint PC hum • mysterious",
      bpmMs: 550,
      chords: [
        [146.83, 220.0, 261.63, 329.63], // Dm9
        [116.54, 174.61, 220.0, 293.66], // Bbmaj7
        [98.0, 146.83, 174.61, 233.08],  // Gm7
        [110.0, 164.81, 196.0, 261.63]   // Am7
      ],
      arp: [587.33, 0, 440.0, 523.25, 0, 349.23, 392.0, 0],
      padType: "sine",
      arpType: "triangle",
      hum: true
    },
    {
      id: "system_breach",
      title: "System Breach",
      mood: "Dark electronic ambient • tense investigation",
      bpmMs: 360,
      chords: [
        [65.41, 130.81, 196.0, 233.08],  // Cm
        [51.91, 103.83, 155.56, 207.65], // Ab
        [49.0, 98.0, 146.83, 196.0],     // Gm
        [58.27, 116.54, 174.61, 233.08]  // Bb
      ],
      arp: [261.63, 311.13, 392.0, 311.13, 523.25, 392.0, 311.13, 233.08],
      padType: "sawtooth",
      arpType: "square",
      hum: false
    },
    {
      id: "november_14",
      title: "November 14, 1999",
      mood: "Late-night lo-fi synth • bittersweet whistleblower theme",
      bpmMs: 620,
      chords: [
        [174.61, 220.0, 261.63, 329.63], // Fmaj7
        [164.81, 196.0, 246.94, 293.66], // Em7
        [146.83, 174.61, 220.0, 261.63], // Dm7
        [130.81, 196.0, 246.94, 329.63]  // Cmaj7
      ],
      arp: [659.25, 587.33, 523.25, 0, 440.0, 523.25, 392.0, 0],
      padType: "triangle",
      arpType: "sine",
      hum: true
    }
  ];

  let bgmPlaying = false;
  let trackIdx = 0;
  let bgmVol = 0.45;
  let step = 0;
  let loopTimer = null;
  let masterGain = null;
  let humNode = null;

  function ensureMaster() {
    const c = getCtx();
    if (!c) return null;
    if (!masterGain) {
      masterGain = c.createGain();
      const filter = c.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 1400;
      masterGain.gain.value = bgmVol * 0.25;
      masterGain.connect(filter);
      filter.connect(c.destination);
    }
    return { c, out: masterGain };
  }

  function startHum() {
    stopHum();
    const audio = ensureMaster();
    if (!audio || !TRACKS[trackIdx].hum) return;
    const osc = audio.c.createOscillator();
    const g = audio.c.createGain();
    osc.type = "sine";
    osc.frequency.value = 60; // Faint 60Hz CRT / PC fan hum
    g.gain.value = 0.04;
    osc.connect(g);
    g.connect(audio.out);
    osc.start();
    humNode = { osc, g };
  }

  function stopHum() {
    if (!humNode) return;
    try { humNode.osc.stop(); } catch (_) {}
    humNode = null;
  }

  function bgmNote(freq, dur, type, vol) {
    const audio = ensureMaster();
    if (!audio || !freq) return;
    const { c, out } = audio;
    const t0 = c.currentTime;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + 0.08);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g);
    g.connect(out);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  function tickBGM() {
    if (!bgmPlaying || muted) return;
    const tr = TRACKS[trackIdx];
    const barStep = step % 8;
    const chord = tr.chords[Math.floor(step / 8) % tr.chords.length];

    if (barStep === 0) {
      const padDur = (tr.bpmMs * 8) / 1000;
      chord.forEach((f) => bgmNote(f, padDur, tr.padType, tr.id === "system_breach" ? 0.09 : 0.14));
    }

    const arpFreq = tr.arp[barStep];
    if (arpFreq) {
      bgmNote(arpFreq, (tr.bpmMs * 1.4) / 1000, tr.arpType, tr.id === "system_breach" ? 0.1 : 0.08);
    }
    step++;
  }

  function emitChange() {
    if (typeof OS.bgm.onChange === "function") OS.bgm.onChange(OS.bgm.getState());
  }

  OS.bgm = {
    getTracks() { return TRACKS; },
    getState() {
      return { playing: bgmPlaying, track: TRACKS[trackIdx], trackIdx, volume: bgmVol };
    },
    play(id) {
      if (id) {
        const found = TRACKS.findIndex((t) => t.id === id);
        if (found !== -1) trackIdx = found;
      }
      if (muted) {
        muted = false;
      }
      bgmPlaying = true;
      clearInterval(loopTimer);
      step = 0;
      startHum();
      tickBGM();
      loopTimer = setInterval(tickBGM, TRACKS[trackIdx].bpmMs);
      emitChange();
    },
    pause() {
      bgmPlaying = false;
      clearInterval(loopTimer);
      stopHum();
      emitChange();
    },
    toggle() {
      if (bgmPlaying) this.pause();
      else this.play();
    },
    setTrack(id) {
      const found = TRACKS.findIndex((t) => t.id === id);
      if (found === -1) return;
      trackIdx = found;
      if (bgmPlaying) this.play();
      else emitChange();
    },
    setVolume(v) {
      bgmVol = Math.max(0, Math.min(1, Number(v)));
      if (masterGain) masterGain.gain.value = bgmVol * 0.25;
      emitChange();
    }
  };
})(window);
