// Procedural Web Audio Synthesizer for Crisp CS2 Sound Effects
(function () {
  let ctx = null;
  let noiseBuf = null;
  let muted = false;

  function ensure() {
    if (muted) return null;
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      const len = ctx.sampleRate * 1.2;
      noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function noiseBurst(c, freq, q, dur, vol, type = 'bandpass', delay = 0) {
    const src = c.createBufferSource();
    src.buffer = noiseBuf;
    const f = c.createBiquadFilter();
    f.type = type;
    f.frequency.setValueAtTime(freq, c.currentTime + delay);
    f.Q.setValueAtTime(q, c.currentTime + delay);
    const g = c.createGain();
    g.gain.setValueAtTime(Math.max(0.0001, vol), c.currentTime + delay);
    g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + delay + dur);
    src.connect(f);
    f.connect(g);
    g.connect(c.destination);
    src.start(c.currentTime + delay);
    src.stop(c.currentTime + delay + dur + 0.02);
  }

  function tone(c, fStart, fEnd, dur, vol, wave = 'triangle', delay = 0) {
    const o = c.createOscillator();
    o.type = wave;
    o.frequency.setValueAtTime(fStart, c.currentTime + delay);
    if (fEnd !== fStart) {
      o.frequency.exponentialRampToValueAtTime(Math.max(20, fEnd), c.currentTime + delay + dur);
    }
    const g = c.createGain();
    g.gain.setValueAtTime(Math.max(0.0001, vol), c.currentTime + delay);
    g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + delay + dur);
    o.connect(g);
    g.connect(c.destination);
    o.start(c.currentTime + delay);
    o.stop(c.currentTime + delay + dur + 0.02);
  }

  function playShot(kind, distFactor = 1) {
    const c = ensure();
    if (!c || distFactor <= 0.04) return;
    const v = Math.min(1, distFactor);
    switch (kind) {
      case 'awp':
        noiseBurst(c, 520, 0.7, 0.36, 0.55 * v, 'lowpass');
        noiseBurst(c, 1900, 1.2, 0.14, 0.32 * v, 'bandpass');
        tone(c, 165, 32, 0.34, 0.52 * v, 'sawtooth');
        break;
      case 'scout':
        noiseBurst(c, 980, 0.9, 0.24, 0.4 * v, 'bandpass');
        tone(c, 240, 62, 0.2, 0.32 * v, 'sawtooth');
        break;
      case 'shotgun':
        noiseBurst(c, 680, 0.65, 0.24, 0.52 * v, 'lowpass');
        noiseBurst(c, 1750, 1.0, 0.12, 0.28 * v, 'bandpass');
        tone(c, 140, 42, 0.18, 0.36 * v, 'sawtooth');
        break;
      case 'lmg':
        noiseBurst(c, 1020, 0.85, 0.11, 0.32 * v, 'bandpass');
        tone(c, 170, 58, 0.085, 0.25 * v, 'sawtooth');
        break;
      case 'ak':
        noiseBurst(c, 1100, 0.9, 0.14, 0.38 * v, 'bandpass');
        tone(c, 185, 52, 0.11, 0.32 * v, 'sawtooth');
        break;
      case 'rifle':
        noiseBurst(c, 1350, 1.0, 0.12, 0.3 * v, 'bandpass');
        tone(c, 210, 68, 0.09, 0.24 * v, 'sawtooth');
        break;
      case 'silenced_rifle':
      case 'silenced':
        noiseBurst(c, 2400, 1.6, 0.075, 0.16 * v, 'bandpass');
        tone(c, 280, 110, 0.055, 0.11 * v, 'triangle');
        break;
      case 'deagle':
        noiseBurst(c, 920, 0.85, 0.18, 0.42 * v, 'lowpass');
        tone(c, 220, 48, 0.15, 0.36 * v, 'sawtooth');
        break;
      case 'zeus':
        noiseBurst(c, 3400, 1.8, 0.24, 0.48 * v, 'bandpass');
        tone(c, 1650, 220, 0.22, 0.32 * v, 'sawtooth');
        tone(c, 980, 110, 0.2, 0.24 * v, 'square');
        break;
      case 'smg':
        noiseBurst(c, 1650, 1.3, 0.07, 0.2 * v, 'bandpass');
        tone(c, 260, 95, 0.05, 0.14 * v, 'triangle');
        break;
      case 'knife':
        noiseBurst(c, 2800, 2.5, 0.08, 0.12 * v, 'bandpass');
        break;
      default: // pistol
        noiseBurst(c, 1400, 1.1, 0.095, 0.24 * v, 'bandpass');
        tone(c, 240, 80, 0.07, 0.18 * v, 'triangle');
        break;
    }
  }

  function playHeadshot() {
    const c = ensure();
    if (!c) return;
    tone(c, 1950, 980, 0.08, 0.22, 'square');
    noiseBurst(c, 3200, 2.0, 0.06, 0.18, 'highpass');
  }

  function playKill() {
    const c = ensure();
    if (!c) return;
    tone(c, 740, 980, 0.07, 0.12, 'triangle');
  }

  function playReload() {
    const c = ensure();
    if (!c) return;
    noiseBurst(c, 2200, 3.0, 0.045, 0.14, 'bandpass', 0);
    noiseBurst(c, 1600, 2.5, 0.06, 0.16, 'bandpass', 0.28);
    tone(c, 520, 360, 0.04, 0.08, 'square', 0.28);
  }

  function playBuy() {
    const c = ensure();
    if (!c) return;
    tone(c, 580, 860, 0.06, 0.12, 'triangle', 0);
    tone(c, 860, 1140, 0.08, 0.1, 'triangle', 0.055);
  }

  function playFootstep(isWood = false) {
    const c = ensure();
    if (!c) return;
    noiseBurst(c, isWood ? 420 : 680, 1.4, 0.045, 0.05, 'lowpass');
  }

  function playBombBeep(urgency = 0) {
    const c = ensure();
    if (!c) return;
    const f = 1480 + urgency * 780;
    tone(c, f, f, 0.065, 0.12 + urgency * 0.06, 'sine');
  }

  function playPlant() {
    const c = ensure();
    if (!c) return;
    tone(c, 880, 880, 0.06, 0.14, 'square', 0);
    tone(c, 1120, 1120, 0.06, 0.14, 'square', 0.09);
    tone(c, 1380, 1380, 0.11, 0.16, 'square', 0.18);
  }

  function playDefuse() {
    const c = ensure();
    if (!c) return;
    tone(c, 620, 880, 0.09, 0.14, 'triangle', 0);
    tone(c, 880, 1240, 0.16, 0.14, 'triangle', 0.1);
  }

  function playExplosion(distFactor = 1) {
    const c = ensure();
    if (!c) return;
    const v = Math.min(1, distFactor);
    noiseBurst(c, 280, 0.5, 0.65, 0.65 * v, 'lowpass');
    tone(c, 110, 22, 0.6, 0.55 * v, 'sawtooth');
  }

  function playFlashPop(blindness = 0) {
    const c = ensure();
    if (!c) return;
    noiseBurst(c, 3600, 1.5, 0.12, 0.25, 'highpass');
    if (blindness > 0.25) {
      tone(c, 4200, 3800, 0.9 * blindness, 0.07 * blindness, 'sine');
    }
  }

  function playSmokePop() {
    const c = ensure();
    if (!c) return;
    noiseBurst(c, 1200, 0.8, 0.55, 0.22, 'bandpass');
  }

  function playMollyPop() {
    const c = ensure();
    if (!c) return;
    noiseBurst(c, 750, 0.7, 0.35, 0.26, 'bandpass');
    tone(c, 180, 60, 0.22, 0.14, 'sawtooth');
  }

  function playRoundWin(isWin) {
    const c = ensure();
    if (!c) return;
    const notes = isWin ? [523, 659, 784] : [392, 330, 262];
    notes.forEach((n, i) => tone(c, n, n, 0.18, 0.14, 'triangle', i * 0.11));
  }

  function playWallHit(isWood = false) {
    const c = ensure();
    if (!c) return;
    noiseBurst(c, isWood ? 620 : 2100, 1.8, 0.04, 0.08, 'bandpass');
  }

  function playGrenadeBounce(kind = 'he', distFactor = 1) {
    const c = ensure();
    if (!c || distFactor <= 0.05) return;
    const v = Math.min(1, distFactor);
    const freq = kind === 'molly' ? 2800 : (kind === 'flash' ? 1750 : 1200);
    tone(c, freq, freq * 0.58, 0.045, 0.09 * v, 'triangle');
    noiseBurst(c, 2200, 2.5, 0.03, 0.07 * v, 'bandpass');
  }

  function playSteamHiss(distFactor = 1) {
    const c = ensure();
    if (!c || distFactor <= 0.05) return;
    const v = Math.min(1, distFactor);
    noiseBurst(c, 3400, 0.7, 0.65, 0.24 * v, 'highpass');
  }

  function playPinPull() {
    const c = ensure();
    if (!c) return;
    tone(c, 1800, 2600, 0.04, 0.08, 'triangle');
  }

  function playCaseTick() {
    const c = ensure();
    if (!c) return;
    tone(c, 1150, 720, 0.025, 0.06, 'square');
  }

  function playCaseWin(isRare = false) {
    const c = ensure();
    if (!c) return;
    const notes = isRare ? [523, 659, 784, 1046] : [440, 554, 659];
    notes.forEach((n, i) => tone(c, n, n, 0.2, 0.14, 'triangle', i * 0.09));
  }

  function playScopeClick(level = 1) {
    const c = ensure();
    if (!c) return;
    tone(c, level === 2 ? 1280 : 960, level === 2 ? 1680 : 1240, 0.04, 0.1, 'triangle');
    noiseBurst(c, 2800, 3.0, 0.025, 0.07, 'bandpass');
  }

  function playTrainHorn() {
    const c = ensure();
    if (!c) return;
    // Deep dual-tone diesel locomotive horn + rumble
    tone(c, 146, 142, 1.35, 0.24, 'sawtooth', 0);
    tone(c, 185, 181, 1.35, 0.22, 'sawtooth', 0);
    tone(c, 73, 68, 1.6, 0.22, 'triangle', 0);
    noiseBurst(c, 220, 0.5, 1.4, 0.14, 'lowpass', 0);
  }

  window.CSAudio = {
    unlock: ensure,
    setMuted(m) { muted = m; },
    isMuted() { return muted; },
    playShot,
    playHeadshot,
    playKill,
    playReload,
    playBuy,
    playFootstep,
    playBombBeep,
    playPlant,
    playDefuse,
    playExplosion,
    playFlashPop,
    playSmokePop,
    playMollyPop,
    playRoundWin,
    playWallHit,
    playGrenadeBounce,
    playSteamHiss,
    playPinPull,
    playCaseTick,
    playCaseWin,
    playScopeClick,
    playTrainHorn,
  };
})();
