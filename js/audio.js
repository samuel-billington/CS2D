// Studio-Grade Procedural Web Audio Synthesizer & Foley Engine for CS2D
(function () {
  let ctx = null;
  let masterGain = null;
  let compressor = null;
  let reverbNode = null;
  let reverbSend = null;
  let noiseBuf = null;
  let pinkBuf = null;
  let muted = false;

  function buildImpulse(c, dur = 0.55, decay = 3.2) {
    const len = Math.floor(c.sampleRate * dur);
    const buf = c.createBuffer(2, len, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch);
      for (let i = 0; i < len; i++) {
        const t = i / len;
        // Subtle early courtyard reflections + smooth diffuse tail
        const env = Math.pow(1 - t, decay);
        const early = (i === Math.floor(c.sampleRate * 0.019) || i === Math.floor(c.sampleRate * 0.043)) ? 0.55 : 0;
        d[i] = ((Math.random() * 2 - 1) * env * 0.65) + early * (ch === 0 ? 1 : -0.8);
      }
    }
    return buf;
  }

  function ensure() {
    if (muted) return null;
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();

      // Master bus: glue compressor -> gentle gain ceiling (zero clipping even in 5v5 crossfire!)
      compressor = ctx.createDynamicsCompressor();
      compressor.threshold.setValueAtTime(-16, ctx.currentTime);
      compressor.knee.setValueAtTime(14, ctx.currentTime);
      compressor.ratio.setValueAtTime(5, ctx.currentTime);
      compressor.attack.setValueAtTime(0.003, ctx.currentTime);
      compressor.release.setValueAtTime(0.14, ctx.currentTime);

      masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(0.92, ctx.currentTime);
      compressor.connect(masterGain);
      masterGain.connect(ctx.destination);

      // Subtle courtyard convolution tail reverb send
      try {
        reverbNode = ctx.createConvolver();
        reverbNode.buffer = buildImpulse(ctx, 0.48, 3.5);
        reverbSend = ctx.createGain();
        reverbSend.gain.setValueAtTime(0.19, ctx.currentTime);
        reverbNode.connect(reverbSend);
        reverbSend.connect(compressor);
      } catch (_) {
        reverbNode = null;
      }

      // White noise buffer (1.6s)
      const len = Math.floor(ctx.sampleRate * 1.6);
      noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;

      // Pink-ish warm noise buffer (much richer for gunfire punch, explosions & footsteps!)
      pinkBuf = ctx.createBuffer(1, len, ctx.sampleRate);
      const pd = pinkBuf.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        pd[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.095;
        b6 = white * 0.115926;
      }
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function jitter(amt = 0.05) {
    return 1 + (Math.random() * 2 - 1) * amt;
  }

  function noiseBurst(c, freq, q, dur, vol, type = 'bandpass', delay = 0, opts = null) {
    if (!vol || vol <= 0.001) return;
    const src = c.createBufferSource();
    src.buffer = (opts && opts.pink && pinkBuf) ? pinkBuf : noiseBuf;
    const f = c.createBiquadFilter();
    f.type = type;
    const t0 = c.currentTime + delay;
    f.frequency.setValueAtTime(Math.max(40, freq), t0);
    if (opts && opts.freqEnd) {
      f.frequency.exponentialRampToValueAtTime(Math.max(40, opts.freqEnd), t0 + dur);
    }
    f.Q.setValueAtTime(q, t0);
    const g = c.createGain();
    const atk = (opts && opts.atk) || 0.002;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(Math.max(0.0002, vol), t0 + atk);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(f);
    f.connect(g);
    g.connect(compressor || c.destination);
    if (opts && opts.verb && reverbNode) {
      const vg = c.createGain();
      vg.gain.setValueAtTime(opts.verb, t0);
      g.connect(vg);
      vg.connect(reverbNode);
    }
    const offset = Math.random() * 0.5;
    src.start(t0, offset, dur + 0.04);
    src.stop(t0 + dur + 0.05);
  }

  function tone(c, fStart, fEnd, dur, vol, wave = 'triangle', delay = 0, verb = 0) {
    if (!vol || vol <= 0.001) return;
    const o = c.createOscillator();
    o.type = wave;
    const t0 = c.currentTime + delay;
    o.frequency.setValueAtTime(Math.max(20, fStart), t0);
    if (fEnd !== fStart) {
      o.frequency.exponentialRampToValueAtTime(Math.max(20, fEnd), t0 + dur);
    }
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(Math.max(0.0002, vol), t0 + 0.0025);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g);
    g.connect(compressor || c.destination);
    if (verb > 0 && reverbNode) {
      const vg = c.createGain();
      vg.gain.setValueAtTime(verb, t0);
      g.connect(vg);
      vg.connect(reverbNode);
    }
    o.start(t0);
    o.stop(t0 + dur + 0.04);
  }

  // Layered authentic CS2 weapon acoustics with organic pitch jitter & courtyard reverb tail
  function playShot(kind, distFactor = 1) {
    const c = ensure();
    if (!c || distFactor <= 0.04) return;
    const v = Math.min(1, distFactor);
    const j = jitter(0.045);
    const verb = 0.25 + 0.55 * (1 - v); // distant shots carry slightly more tail!

    switch (kind) {
      case 'awp':
        // Thunderous chest punch + supersonic whip crack + heavy canyon tail + bolt cycle!
        noiseBurst(c, 420 * j, 0.55, 0.48, 0.72 * v, 'lowpass', 0, { pink: true, freqEnd: 110, verb: 0.95 });
        noiseBurst(c, 2100 * j, 0.9, 0.16, 0.48 * v, 'bandpass', 0, { freqEnd: 650, verb: 0.6 });
        noiseBurst(c, 4200 * j, 1.1, 0.055, 0.34 * v, 'highpass', 0);
        tone(c, 155 * j, 28, 0.42, 0.56 * v, 'triangle', 0, 0.3);
        tone(c, 78 * j, 24, 0.38, 0.45 * v, 'sine', 0);
        // Signature bolt-action metallic cycle (pull back -> push forward)
        if (v > 0.35) {
          noiseBurst(c, 2600, 3.2, 0.04, 0.11 * v, 'bandpass', 0.42);
          tone(c, 420, 260, 0.05, 0.07 * v, 'triangle', 0.43);
          noiseBurst(c, 2100, 2.8, 0.045, 0.13 * v, 'bandpass', 0.62);
          tone(c, 310, 480, 0.04, 0.07 * v, 'square', 0.63);
        }
        break;
      case 'scout':
        // Lean supersonic snap + light crisp bolt cycle
        noiseBurst(c, 880 * j, 0.75, 0.28, 0.52 * v, 'lowpass', 0, { pink: true, freqEnd: 240, verb: 0.7 });
        noiseBurst(c, 2650 * j, 1.15, 0.11, 0.36 * v, 'bandpass', 0);
        tone(c, 235 * j, 48, 0.22, 0.36 * v, 'triangle', 0, 0.2);
        if (v > 0.35) {
          noiseBurst(c, 3100, 3.5, 0.035, 0.1 * v, 'bandpass', 0.32);
          noiseBurst(c, 2400, 3.0, 0.038, 0.11 * v, 'bandpass', 0.46);
        }
        break;
      case 'shotgun':
        // Thick wide cannon boom + gravel bark + crisp pump rack
        noiseBurst(c, 580 * j, 0.55, 0.32, 0.68 * v, 'lowpass', 0, { pink: true, freqEnd: 130, verb: 0.75 });
        noiseBurst(c, 1850 * j, 0.85, 0.15, 0.42 * v, 'bandpass', 0, { verb: 0.45 });
        noiseBurst(c, 3600 * j, 1.0, 0.045, 0.26 * v, 'highpass', 0);
        tone(c, 138 * j, 34, 0.24, 0.44 * v, 'triangle', 0);
        if (v > 0.4) {
          noiseBurst(c, 1300, 2.4, 0.06, 0.12 * v, 'bandpass', 0.28);
          noiseBurst(c, 1750, 2.8, 0.05, 0.13 * v, 'bandpass', 0.38);
        }
        break;
      case 'lmg':
        // Heavy rapid metallic bark with crisp mechanical clatter
        noiseBurst(c, 920 * j, 0.75, 0.13, 0.44 * v, 'lowpass', 0, { pink: true, freqEnd: 280, verb: 0.45 });
        noiseBurst(c, 2300 * j, 1.2, 0.055, 0.26 * v, 'bandpass', 0);
        tone(c, 162 * j, 46, 0.09, 0.3 * v, 'triangle', 0);
        break;
      case 'ak':
        // Classic unmistakable gritty AK-47 thump + sharp wood-receiver slap + metallic bolt snap!
        noiseBurst(c, 740 * j, 0.7, 0.18, 0.54 * v, 'lowpass', 0, { pink: true, freqEnd: 210, verb: 0.62 });
        noiseBurst(c, 2250 * j, 1.0, 0.085, 0.36 * v, 'bandpass', 0, { freqEnd: 950 });
        noiseBurst(c, 4200 * j, 1.2, 0.032, 0.22 * v, 'highpass', 0);
        tone(c, 172 * j, 44, 0.13, 0.36 * v, 'triangle', 0);
        tone(c, 340 * j, 120, 0.04, 0.12 * v, 'square', 0.008);
        break;
      case 'rifle':
        // Snappy M4/FAMAS/AUG crack with crisp supersonic transient
        noiseBurst(c, 1180 * j, 0.85, 0.14, 0.42 * v, 'bandpass', 0, { pink: true, freqEnd: 420, verb: 0.55 });
        noiseBurst(c, 2900 * j, 1.2, 0.055, 0.28 * v, 'highpass', 0);
        tone(c, 215 * j, 58, 0.1, 0.26 * v, 'triangle', 0);
        break;
      case 'silenced_rifle':
      case 'silenced':
        // Authentic CS2 suppressed *pff-tck* air puff + bolt slide tap (no loud boom!)
        noiseBurst(c, 2650 * j, 1.5, 0.068, 0.22 * v, 'bandpass', 0, { freqEnd: 1100 });
        noiseBurst(c, 1100 * j, 1.1, 0.055, 0.16 * v, 'lowpass', 0, { pink: true });
        tone(c, 240 * j, 92, 0.048, 0.11 * v, 'sine', 0);
        noiseBurst(c, 4200 * j, 3.0, 0.02, 0.08 * v, 'bandpass', 0.015);
        break;
      case 'deagle':
        // Iconic heavy Desert Eagle cannon bark + metallic ring
        noiseBurst(c, 720 * j, 0.7, 0.22, 0.58 * v, 'lowpass', 0, { pink: true, freqEnd: 180, verb: 0.72 });
        noiseBurst(c, 2400 * j, 1.0, 0.095, 0.36 * v, 'bandpass', 0);
        tone(c, 210 * j, 42, 0.17, 0.4 * v, 'triangle', 0, 0.18);
        tone(c, 1250 * j, 820, 0.06, 0.07 * v, 'sine', 0.01);
        break;
      case 'zeus':
        // Electric high-voltage crackle + buzzing arc discharge
        noiseBurst(c, 3600 * j, 1.6, 0.28, 0.52 * v, 'bandpass', 0, { freqEnd: 1400, verb: 0.4 });
        tone(c, 1850 * j, 190, 0.24, 0.3 * v, 'sawtooth', 0);
        tone(c, 920 * j, 95, 0.22, 0.24 * v, 'square', 0.015);
        noiseBurst(c, 5200 * j, 2.0, 0.09, 0.28 * v, 'highpass', 0.04);
        break;
      case 'smg':
        // Fast punchy staccato pop + crisp bolt click
        noiseBurst(c, 1550 * j, 1.15, 0.082, 0.28 * v, 'bandpass', 0, { pink: true, freqEnd: 640, verb: 0.3 });
        noiseBurst(c, 3400 * j, 1.3, 0.032, 0.16 * v, 'highpass', 0);
        tone(c, 255 * j, 82, 0.058, 0.16 * v, 'triangle', 0);
        break;
      case 'knife':
        // Clean sharp blade swish
        noiseBurst(c, 2200 * j, 1.8, 0.1, 0.16 * v, 'bandpass', 0, { freqEnd: 4200, atk: 0.015 });
        break;
      default: // pistol (Glock, P250, Five-SeveN, Tec-9, Dualies)
        noiseBurst(c, 1280 * j, 0.95, 0.11, 0.32 * v, 'bandpass', 0, { pink: true, freqEnd: 480, verb: 0.42 });
        noiseBurst(c, 3100 * j, 1.3, 0.038, 0.18 * v, 'highpass', 0);
        tone(c, 235 * j, 72, 0.075, 0.2 * v, 'triangle', 0);
        break;
    }
    void verb;
  }

  function playHeadshot() {
    const c = ensure();
    if (!c) return;
    // Iconic CS2 helmet *dink* + crisp crunch
    const j = jitter(0.03);
    tone(c, 2350 * j, 1480 * j, 0.11, 0.2, 'sine', 0, 0.22);
    tone(c, 3420 * j, 2200 * j, 0.075, 0.12, 'triangle', 0);
    noiseBurst(c, 3100, 1.6, 0.055, 0.24, 'bandpass', 0);
  }

  function playKill() {
    const c = ensure();
    if (!c) return;
    tone(c, 660, 880, 0.065, 0.09, 'sine', 0);
    tone(c, 990, 1320, 0.09, 0.07, 'triangle', 0.035);
  }

  function playReload() {
    const c = ensure();
    if (!c) return;
    // 3-stage authentic CS2 reload: mag out -> mag seat thump -> charging handle rack!
    noiseBurst(c, 2400, 3.2, 0.04, 0.14, 'bandpass', 0);
    tone(c, 480, 290, 0.045, 0.08, 'triangle', 0);
    noiseBurst(c, 1300, 1.8, 0.065, 0.18, 'bandpass', 0.34, { pink: true });
    tone(c, 210, 120, 0.055, 0.13, 'triangle', 0.35);
    noiseBurst(c, 2600, 2.8, 0.05, 0.16, 'bandpass', 0.62);
    tone(c, 580, 760, 0.035, 0.08, 'square', 0.63);
  }

  function playShellClink(distFactor = 0.6) {
    const c = ensure();
    if (!c || distFactor <= 0.08) return;
    const j = jitter(0.12);
    const v = Math.min(0.6, distFactor) * 0.07;
    tone(c, 4200 * j, 3400 * j, 0.028, v, 'sine', 0);
    tone(c, 5900 * j, 4900 * j, 0.018, v * 0.65, 'sine', 0.045);
  }

  function playBuy() {
    const c = ensure();
    if (!c) return;
    tone(c, 640, 880, 0.05, 0.11, 'triangle', 0);
    tone(c, 960, 1280, 0.07, 0.09, 'sine', 0.045);
    noiseBurst(c, 3200, 3.0, 0.025, 0.07, 'bandpass', 0.01);
  }

  function playFootstep(isWood = false, surface = '') {
    const c = ensure();
    if (!c) return;
    const j = jitter(0.12);
    if (surface === 'water') {
      noiseBurst(c, 1600 * j, 0.9, 0.09, 0.075, 'bandpass', 0, { freqEnd: 900 });
    } else if (surface === 'metal') {
      tone(c, 520 * j, 310 * j, 0.055, 0.045, 'triangle', 0);
      noiseBurst(c, 1800 * j, 2.2, 0.04, 0.05, 'bandpass');
    } else if (isWood) {
      noiseBurst(c, 380 * j, 1.3, 0.05, 0.06, 'lowpass', 0, { pink: true });
      tone(c, 145 * j, 92, 0.035, 0.04, 'sine');
    } else {
      noiseBurst(c, 620 * j, 1.2, 0.048, 0.055, 'lowpass', 0, { pink: true });
    }
  }

  function playBombBeep(urgency = 0) {
    const c = ensure();
    if (!c) return;
    const f = 1520 + urgency * 860;
    tone(c, f, f, 0.062, 0.13 + urgency * 0.07, 'sine', 0, 0.16);
    tone(c, f * 2, f * 2, 0.04, 0.035 + urgency * 0.02, 'triangle', 0);
  }

  function playPlant() {
    const c = ensure();
    if (!c) return;
    [920, 1180, 1440, 1760].forEach((n, i) => tone(c, n, n, 0.055, 0.12, 'square', i * 0.065, 0.15));
  }

  function playDefuse() {
    const c = ensure();
    if (!c) return;
    noiseBurst(c, 3400, 2.8, 0.035, 0.12, 'bandpass', 0);
    tone(c, 640, 960, 0.09, 0.13, 'triangle', 0.04, 0.2);
    tone(c, 960, 1280, 0.18, 0.13, 'sine', 0.12, 0.25);
  }

  function playExplosion(distFactor = 1) {
    const c = ensure();
    if (!c) return;
    const v = Math.min(1, distFactor);
    // Deep shockwave boom + mid crunch + rolling gravel debris
    noiseBurst(c, 260, 0.45, 0.95, 0.85 * v, 'lowpass', 0, { pink: true, freqEnd: 65, verb: 1.0 });
    noiseBurst(c, 980, 0.7, 0.42, 0.42 * v, 'bandpass', 0, { freqEnd: 180, verb: 0.7 });
    tone(c, 115, 22, 0.75, 0.62 * v, 'triangle', 0, 0.35);
    tone(c, 58, 18, 0.9, 0.5 * v, 'sine', 0);
    noiseBurst(c, 2200, 1.2, 0.18, 0.16 * v, 'bandpass', 0.22);
    noiseBurst(c, 1700, 1.5, 0.14, 0.12 * v, 'bandpass', 0.38);
  }

  function playFlashPop(blindness = 0) {
    const c = ensure();
    if (!c) return;
    noiseBurst(c, 3800, 1.2, 0.16, 0.32, 'highpass', 0, { verb: 0.65 });
    tone(c, 190, 62, 0.12, 0.18, 'sine');
    if (blindness > 0.22) {
      tone(c, 4150, 3750, 1.05 * blindness, 0.068 * blindness, 'sine');
    }
  }

  function playSmokePop() {
    const c = ensure();
    if (!c) return;
    tone(c, 260, 95, 0.09, 0.18, 'triangle');
    noiseBurst(c, 1350, 0.7, 0.72, 0.25, 'bandpass', 0.03, { freqEnd: 780, atk: 0.03, verb: 0.4 });
  }

  function playMollyPop() {
    const c = ensure();
    if (!c) return;
    // Glass shatter + roaring ignition whoosh
    noiseBurst(c, 4600, 2.0, 0.08, 0.26, 'highpass', 0);
    tone(c, 2900, 1800, 0.04, 0.12, 'triangle', 0);
    noiseBurst(c, 680, 0.6, 0.48, 0.3, 'lowpass', 0.04, { pink: true, freqEnd: 280, atk: 0.04 });
    tone(c, 155, 52, 0.25, 0.15, 'triangle', 0.02);
  }

  function playRoundWin(isWin) {
    const c = ensure();
    if (!c) return;
    const notes = isWin ? [523.25, 659.25, 783.99, 1046.5] : [392, 349.23, 293.66];
    notes.forEach((n, i) => tone(c, n, n, 0.22, 0.12, 'triangle', i * 0.095, 0.35));
  }

  function playWallHit(isWood = false) {
    const c = ensure();
    if (!c) return;
    const j = jitter(0.14);
    if (isWood) {
      noiseBurst(c, 580 * j, 1.5, 0.055, 0.11, 'bandpass', 0, { pink: true });
      tone(c, 220 * j, 110, 0.03, 0.06, 'triangle');
    } else {
      noiseBurst(c, 2400 * j, 1.7, 0.04, 0.09, 'bandpass', 0);
      tone(c, 1450 * j, 780 * j, 0.025, 0.035, 'sine');
    }
  }

  function playGrenadeBounce(kind = 'he', distFactor = 1) {
    const c = ensure();
    if (!c || distFactor <= 0.05) return;
    const v = Math.min(1, distFactor);
    const freq = kind === 'molly' ? 2800 : (kind === 'flash' ? 1850 : 1240);
    tone(c, freq * jitter(0.08), freq * 0.58, 0.048, 0.1 * v, 'triangle');
    noiseBurst(c, 2300, 2.4, 0.03, 0.08 * v, 'bandpass');
  }

  function playSteamHiss(distFactor = 1) {
    const c = ensure();
    if (!c || distFactor <= 0.05) return;
    const v = Math.min(1, distFactor);
    noiseBurst(c, 3600, 0.65, 0.72, 0.26 * v, 'highpass', 0, { atk: 0.04 });
  }

  function playPinPull() {
    const c = ensure();
    if (!c) return;
    tone(c, 2200, 2900, 0.035, 0.08, 'sine');
    noiseBurst(c, 4200, 3.0, 0.03, 0.09, 'bandpass', 0.02);
  }

  function playCaseTick() {
    const c = ensure();
    if (!c) return;
    tone(c, 1250, 760, 0.024, 0.06, 'triangle');
  }

  function playCaseWin(isRare = false) {
    const c = ensure();
    if (!c) return;
    const notes = isRare ? [523.25, 659.25, 783.99, 1046.5] : [440, 554.37, 659.25];
    notes.forEach((n, i) => tone(c, n, n, 0.24, 0.13, 'triangle', i * 0.085, 0.35));
  }

  function playScopeClick(level = 1) {
    const c = ensure();
    if (!c) return;
    tone(c, level === 2 ? 1420 : 1040, level === 2 ? 1780 : 1320, 0.038, 0.1, 'sine');
    noiseBurst(c, 3400, 3.2, 0.024, 0.08, 'bandpass');
  }

  function playTrainHorn() {
    const c = ensure();
    if (!c) return;
    // Rich chorded diesel freight locomotive horn with slight Doppler droop & rail rumble
    tone(c, 147, 141, 1.45, 0.22, 'sawtooth', 0, 0.45);
    tone(c, 185, 178, 1.45, 0.2, 'sawtooth', 0, 0.45);
    tone(c, 220, 212, 1.4, 0.14, 'triangle', 0, 0.4);
    tone(c, 73, 66, 1.7, 0.24, 'triangle', 0);
    noiseBurst(c, 210, 0.45, 1.6, 0.18, 'lowpass', 0, { pink: true });
  }

  window.CSAudio = {
    unlock: ensure,
    setMuted(m) { muted = m; },
    isMuted() { return muted; },
    playShot,
    playHeadshot,
    playKill,
    playReload,
    playShellClink,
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
