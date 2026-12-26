// CS2D Gorgeous Weapon & Knife Skins Catalog + Procedural Canvas Renderer
(function () {
  const RARITIES = {
    milspec: { label: 'MIL-SPEC', color: '#4b69ff' },
    restricted: { label: 'RESTRICTED', color: '#8847ff' },
    classified: { label: 'CLASSIFIED', color: '#d32ce6' },
    covert: { label: 'COVERT', color: '#eb4b4b' },
    mythic: { label: '✦ MYTHIC', color: '#ff4df0' },
    knife: { label: '★ RARE KNIFE', color: '#ffd700' },
  };

  // 23 rich finishes — doubles 5 -> 640, then jumps to 1,000 and steps +500 up to 7,500!
  const WEAPON_SKINS = [
    { id: 'default', name: 'Factory Stock', reqKills: 0, rarity: 'milspec', style: 'stock', c1: '#3a414a', c2: '#232830', accent: '#64748b' },
    { id: 'redline', name: 'Redline', reqKills: 5, rarity: 'classified', style: 'pinstripe', c1: '#1a1d22', c2: '#272b33', accent: '#ef4444' },
    { id: 'case_hardened', name: 'Case Hardened', reqKills: 10, rarity: 'classified', style: 'gradient', stops: ['#38bdf8', '#93c5fd', '#eab308', '#60a5fa'] },
    { id: 'lightning', name: 'Lightning Strike', reqKills: 20, rarity: 'classified', style: 'bolt', c1: '#3b0764', c2: '#6d28d9', accent: '#e0f2fe' },
    { id: 'neo_noir', name: 'Neo-Noir', reqKills: 40, rarity: 'classified', style: 'stripes', c1: '#1e1b4b', c2: '#ec4899', accent: '#22d3ee' },
    { id: 'cyrex', name: 'Cyrex', reqKills: 80, rarity: 'classified', style: 'stripes', c1: '#f8fafc', c2: '#111418', accent: '#e11d48' },
    { id: 'vulcan', name: 'Vulcan', reqKills: 160, rarity: 'covert', style: 'stripes', c1: '#181c24', c2: '#f8fafc', accent: '#0ea5e9' },
    { id: 'printstream', name: 'Printstream', reqKills: 320, rarity: 'covert', style: 'prism', c1: '#eef1f6', c2: '#101216', accent: '#e879f9' },
    { id: 'asiimov', name: 'Asiimov', reqKills: 640, rarity: 'covert', style: 'stripes', c1: '#f4f6f9', c2: '#14171c', accent: '#ff6a00' },
    { id: 'bloodsport', name: 'Bloodsport', reqKills: 1000, rarity: 'covert', style: 'stripes', c1: '#dc2626', c2: '#18181b', accent: '#f8fafc' },
    { id: 'hyper_beast', name: 'Hyper Beast', reqKills: 1500, rarity: 'covert', style: 'gradient', stops: ['#06b6d4', '#e879f9', '#84cc16'] },
    { id: 'fade', name: 'Fade', reqKills: 2000, rarity: 'covert', style: 'gradient', stops: ['#facc15', '#f472b6', '#7c3aed'] },
    { id: 'kill_confirmed', name: 'Kill Confirmed', reqKills: 2500, rarity: 'covert', style: 'pinstripe', c1: '#450a0a', c2: '#b91c1c', accent: '#fef2f2' },
    { id: 'emerald', name: 'Gamma Emerald', reqKills: 3000, rarity: 'covert', style: 'gradient', stops: ['#065f46', '#10b981', '#86efac', '#059669'] },
    { id: 'blue_phosphor', name: 'Blue Phosphor', reqKills: 3500, rarity: 'covert', style: 'gradient', stops: ['#172554', '#1d4ed8', '#38bdf8', '#1e3a8a'] },
    { id: 'gold_arabesque', name: 'Gold Arabesque', reqKills: 4000, rarity: 'covert', style: 'gold_lore', c1: '#fde047', c2: '#b45309', accent: '#fffbeb' },
    { id: 'wild_lotus', name: 'Wild Lotus', reqKills: 4500, rarity: 'covert', style: 'gradient', stops: ['#064e3b', '#10b981', '#fb7185', '#f59e0b'] },
    { id: 'howl', name: 'Howl', reqKills: 5000, rarity: 'covert', style: 'gradient', stops: ['#0f0a0a', '#dc2626', '#f97316', '#fde047'] },
    { id: 'dragon_lore', name: 'Dragon Lore', reqKills: 5500, rarity: 'covert', style: 'gold_lore', c1: '#eab308', c2: '#5c3c0e', accent: '#4ade80' },
    { id: 'black_pearl', name: 'Black Pearl', reqKills: 6000, rarity: 'covert', style: 'gradient', stops: ['#09090b', '#3b0764', '#0f766e', '#1e1b4b', '#18181b'] },
    { id: 'gungnir', name: 'Gungnir', reqKills: 6500, rarity: 'covert', style: 'bolt', c1: '#0c4a6e', c2: '#1d4ed8', accent: '#e0f2fe' },
    { id: 'ruby_mirror', name: 'Ruby Mirror', reqKills: 7000, rarity: 'covert', style: 'gradient', stops: ['#4c0519', '#e11d48', '#fda4af', '#be123c'] },
    { id: 'celestial_mythic', name: 'Celestial Mythic', reqKills: 7500, rarity: 'mythic', style: 'cosmic', stops: ['#ff4df0', '#6366f1', '#22d3ee', '#facc15', '#ff4df0'] },
  ];

  // 8 iconic CS2 Knife models — same clean doubling start (5 -> 320)!
  const KNIFE_SKINS = [
    { id: 'knife_default', name: 'Default Knife', short: 'KNIFE', reqKills: 0, model: 'bayonet', rarity: 'milspec', stops: ['#cbd5e1', '#64748b'] },
    { id: 'karambit_doppler', name: 'Karambit | Doppler', short: 'KARAMBIT', reqKills: 5, model: 'karambit', rarity: 'knife', stops: ['#1d4ed8', '#7e22ce', '#06b6d4'] },
    { id: 'm9_crimson', name: 'M9 Bayonet | Crimson', short: 'M9 BAYONET', reqKills: 10, model: 'm9', rarity: 'knife', stops: ['#dc2626', '#450a0a', '#991b1b'] },
    { id: 'talon_tiger', name: 'Talon | Tiger Tooth', short: 'TALON', reqKills: 20, model: 'talon', rarity: 'knife', stops: ['#f59e0b', '#fef08a', '#b45309'] },
    { id: 'butterfly_fade', name: 'Butterfly | Fade', short: 'BUTTERFLY', reqKills: 40, model: 'butterfly', rarity: 'knife', stops: ['#facc15', '#ec4899', '#6d28d9'] },
    { id: 'skeleton_marble', name: 'Skeleton | Marble Fade', short: 'SKELETON', reqKills: 80, model: 'skeleton', rarity: 'knife', stops: ['#ef4444', '#facc15', '#2563eb'] },
    { id: 'butterfly_emerald', name: 'Butterfly | Emerald', short: 'BUTTERFLY', reqKills: 160, model: 'butterfly', rarity: 'knife', stops: ['#047857', '#34d399', '#a7f3d0'] },
    { id: 'karambit_lore', name: 'Karambit | Gold Lore', short: 'KARAMBIT', reqKills: 320, model: 'karambit', rarity: 'knife', stops: ['#fde047', '#ca8a04', '#fef9c3'] },
    { id: 'bayonet_sapphire', name: 'Bayonet | Sapphire', short: 'BAYONET', reqKills: 640, model: 'm9', rarity: 'knife', stops: ['#1e3a8a', '#3b82f6', '#67e8f9'] },
    { id: 'stiletto_ruby', name: 'Stiletto | Ruby', short: 'STILETTO', reqKills: 1000, model: 'skeleton', rarity: 'knife', stops: ['#7f1d1d', '#ef4444', '#fda4af'] },
    { id: 'flip_gamma', name: 'Flip | Gamma Doppler', short: 'FLIP', reqKills: 1500, model: 'bayonet', rarity: 'knife', stops: ['#064e3b', '#10b981', '#22d3ee'] },
    { id: 'huntsman_slaughter', name: 'Huntsman | Slaughter', short: 'HUNTSMAN', reqKills: 2000, model: 'm9', rarity: 'knife', stops: ['#991b1b', '#f43f5e', '#450a0a'] },
    { id: 'ursus_fade', name: 'Ursus | Fade', short: 'URSUS', reqKills: 2500, model: 'bayonet', rarity: 'knife', stops: ['#eab308', '#f97316', '#a855f7'] },
    { id: 'nomad_cobalt', name: 'Nomad | Cobalt Quartz', short: 'NOMAD', reqKills: 3000, model: 'talon', rarity: 'knife', stops: ['#0f172a', '#2563eb', '#38bdf8'] },
    { id: 'kukri_crimson', name: 'Kukri | Crimson Web', short: 'KUKRI', reqKills: 3500, model: 'talon', rarity: 'knife', stops: ['#dc2626', '#7f1d1d', '#111827'] },
    { id: 'classic_case', name: 'Classic | Blue Gem', short: 'CLASSIC', reqKills: 4000, model: 'm9', rarity: 'knife', stops: ['#0284c7', '#38bdf8', '#fde047'] },
    { id: 'm9_blackpearl', name: 'M9 Bayonet | Black Pearl', short: 'M9 PEARL', reqKills: 4500, model: 'm9', rarity: 'knife', stops: ['#1e1b4b', '#6d28d9', '#f472b6'] },
    { id: 'karambit_sovereign', name: '★ Sovereign | Celestial', short: 'SOVEREIGN', reqKills: 5000, model: 'sovereign', rarity: 'mythic', style: 'cosmic', stops: ['#ff4df0', '#6366f1', '#22d3ee', '#facc15', '#ff4df0'] },
    { id: 'butterfly_plasma', name: '★ Butterfly | Cyber Void', short: 'CYBER VOID', reqKills: 5500, model: 'butterfly', rarity: 'mythic', style: 'cosmic', stops: ['#22d3ee', '#a855f7', '#ec4899', '#4ade80', '#22d3ee'] },
  ];

  const skinMap = {};
  WEAPON_SKINS.forEach(s => { skinMap[s.id] = s; });
  const knifeMap = {};
  KNIFE_SKINS.forEach(k => { knifeMap[k.id] = k; });

  function getWeaponSkin(id) {
    return skinMap[id] || WEAPON_SKINS[0];
  }

  function getKnifeSkin(id) {
    return knifeMap[id] || KNIFE_SKINS[0];
  }

  function makeSkinFill(ctx, skin, x, y, w, h, shimmer = 0) {
    if (skin.style === 'cosmic') {
      // Animated shifting rainbow cosmic nebula for the 1,000-kill Mythic skin!
      const g = ctx.createLinearGradient(x, y, x + w, y + h * 0.5);
      const base = (shimmer * 65) % 360;
      for (let i = 0; i <= 4; i++) {
        g.addColorStop(i / 4, `hsl(${(base + i * 72) % 360}, 92%, ${i % 2 === 0 ? 58 : 66}%)`);
      }
      return g;
    }
    if (skin.style === 'gradient' || skin.stops) {
      const stops = skin.stops;
      const g = ctx.createLinearGradient(x, y, x + w, y + h * 0.4);
      stops.forEach((col, i) => g.addColorStop(i / Math.max(1, stops.length - 1), col));
      return g;
    }
    if (skin.style === 'prism') {
      const g = ctx.createLinearGradient(x, y, x + w, y);
      g.addColorStop(0, skin.c1);
      g.addColorStop(0.5, '#f8fafc');
      g.addColorStop(0.7, skin.c2);
      g.addColorStop(1, '#e2e8f0');
      return g;
    }
    if (skin.style === 'gold_lore') {
      const g = ctx.createLinearGradient(x, y, x + w, y);
      const shift = (Math.sin(shimmer * 2) * 0.15 + 0.5);
      g.addColorStop(0, skin.c2);
      g.addColorStop(Math.max(0.1, shift - 0.15), skin.c1);
      g.addColorStop(Math.min(0.95, shift + 0.12), skin.accent);
      g.addColorStop(1, skin.c2);
      return g;
    }
    return skin.c1 || '#475569';
  }

  function roundRectPath(ctx, x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.lineTo(x + w - rad, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
    ctx.lineTo(x + w, y + h - rad);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    ctx.lineTo(x + rad, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
    ctx.lineTo(x, y + rad);
    ctx.quadraticCurveTo(x, y, x + rad, y);
    ctx.closePath();
  }

  // Draw crisp rounded skinned weapon body in local coordinates (origin at muzzle root x, -h/2..+h/2)
  function drawWeaponBody(ctx, x, y, len, thick, skin, shimmer = 0) {
    ctx.save();
    roundRectPath(ctx, x, y, len, thick, thick * 0.42);
    ctx.save();
    ctx.clip();

    // Base fill
    ctx.fillStyle = makeSkinFill(ctx, skin, x, y, len, thick, shimmer);
    ctx.fillRect(x, y, len, thick);

    // Rich style overlays
    if (skin.style === 'stripes') {
      ctx.fillStyle = skin.c2;
      ctx.fillRect(x + len * 0.25, y, len * 0.22, thick);
      ctx.fillRect(x + len * 0.78, y, len * 0.14, thick);
      ctx.fillStyle = skin.accent;
      ctx.fillRect(x + len * 0.12, y, len * 0.09, thick);
      ctx.fillRect(x + len * 0.49, y + thick * 0.2, len * 0.24, thick * 0.6);
    } else if (skin.style === 'pinstripe') {
      ctx.fillStyle = skin.c2;
      ctx.fillRect(x, y + thick * 0.12, len, thick * 0.76);
      ctx.fillStyle = skin.accent;
      ctx.fillRect(x + len * 0.08, y + thick * 0.42, len * 0.84, Math.max(1.2, thick * 0.18));
    } else if (skin.style === 'prism') {
      ctx.fillStyle = skin.c2;
      ctx.fillRect(x, y + thick * 0.62, len * 0.45, thick * 0.38);
      ctx.fillStyle = skin.accent;
      ctx.globalAlpha = 0.65 + Math.sin(shimmer * 3) * 0.25;
      ctx.fillRect(x + len * 0.46, y + thick * 0.25, len * 0.22, thick * 0.22);
      ctx.globalAlpha = 1;
    } else if (skin.style === 'bolt') {
      ctx.strokeStyle = skin.accent;
      ctx.lineWidth = Math.max(1.2, thick * 0.22);
      ctx.beginPath();
      ctx.moveTo(x + len * 0.1, y + thick * 0.75);
      ctx.lineTo(x + len * 0.36, y + thick * 0.28);
      ctx.lineTo(x + len * 0.56, y + thick * 0.68);
      ctx.lineTo(x + len * 0.9, y + thick * 0.22);
      ctx.stroke();
    } else if (skin.style === 'gold_lore') {
      ctx.fillStyle = skin.c2;
      ctx.fillRect(x, y, len * 0.18, thick);
      ctx.fillRect(x + len * 0.82, y, len * 0.18, thick);
      ctx.fillStyle = skin.accent;
      ctx.fillRect(x + len * 0.34, y + thick * 0.32, len * 0.28, thick * 0.36);
    }

    // Rounded cylindrical top light reflection & lower shadow
    const cyl = ctx.createLinearGradient(0, y, 0, y + thick);
    cyl.addColorStop(0, 'rgba(255,255,255,0.42)');
    cyl.addColorStop(0.32, 'rgba(255,255,255,0.08)');
    cyl.addColorStop(0.68, 'rgba(0,0,0,0.08)');
    cyl.addColorStop(1, 'rgba(0,0,0,0.44)');
    ctx.fillStyle = cyl;
    ctx.fillRect(x, y, len, thick);

    // Metallic sheen sweep for high-rarity skins
    if (skin.style === 'cosmic') {
      // Sparkling star flecks on the ultimate 1,000-kill skin
      ctx.fillStyle = '#ffffff';
      for (let s = 0; s < 5; s++) {
        const sx = x + ((s * 0.21 + shimmer * 0.12) % 0.92 + 0.04) * len;
        const sy = y + ((s * 0.37) % 0.72 + 0.14) * thick;
        ctx.globalAlpha = 0.45 + 0.55 * Math.abs(Math.sin(shimmer * 5 + s * 1.7));
        ctx.fillRect(sx, sy, 1.8, 1.8);
      }
      ctx.globalAlpha = 1;
    }
    if (skin.rarity === 'covert' || skin.rarity === 'classified' || skin.rarity === 'mythic') {
      const gx = x + ((shimmer * 0.5) % 1.2 - 0.1) * len;
      const gSweep = ctx.createLinearGradient(gx - 3, 0, gx + 3, 0);
      gSweep.addColorStop(0, 'rgba(255,255,255,0)');
      gSweep.addColorStop(0.5, 'rgba(255,255,255,0.38)');
      gSweep.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = gSweep;
      ctx.fillRect(gx - 3, y, 6, thick);
    }

    ctx.restore();
    ctx.strokeStyle = '#0c0f14';
    ctx.lineWidth = Math.max(1, thick * 0.13);
    ctx.stroke();
    // Subtle dark barrel bore tip
    ctx.fillStyle = '#0a0d12';
    ctx.beginPath();
    ctx.arc(x + len - 0.5, y + thick / 2, thick * 0.26, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Draw distinct CS2 knife silhouette in hand (origin near player edge x=10)
  function drawKnifeModel(ctx, knifeSkin, scale = 1, shimmer = 0) {
    ctx.save();
    ctx.scale(scale, scale);
    const g = makeSkinFill(ctx, knifeSkin, 6, -6, 22, 12, shimmer);
    ctx.fillStyle = g;
    ctx.strokeStyle = '#0f1216';
    ctx.lineWidth = 1.2;

    if (knifeSkin.model === 'sovereign') {
      // ULTIMATE 5,000-KILL KNIFE: Ornate golden dragon-wing karambit + cosmic rainbow blade + star sparks!
      // Glowing pulsing rainbow aura
      ctx.save();
      ctx.shadowColor = `hsl(${(shimmer * 110) % 360}, 95%, 64%)`;
      ctx.shadowBlur = 12;
      // Jeweled golden pommel ring
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.arc(6.5, 2.2, 3.6, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = `hsl(${(shimmer * 160 + 180) % 360}, 95%, 66%)`;
      ctx.beginPath();
      ctx.arc(6.5, 2.2, 1.4, 0, Math.PI * 2);
      ctx.fill();
      // Sculpted obsidian + gold dragon-wing handle
      ctx.fillStyle = '#18181b';
      ctx.beginPath();
      ctx.moveTo(9, -2.5);
      ctx.lineTo(14.5, -4.6);
      ctx.lineTo(16.5, -1.6);
      ctx.lineTo(14, 3.2);
      ctx.lineTo(9.5, 2.8);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 1.1;
      ctx.stroke();
      // Sweeping twin-edge crescent cosmic blade!
      ctx.fillStyle = g;
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.moveTo(14.5, -3.0);
      ctx.quadraticCurveTo(25, -10.5, 33, -1.2);
      ctx.quadraticCurveTo(28, 3.8, 22, 1.8);
      ctx.quadraticCurveTo(18, 0.2, 14.2, 2.0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Razor inner highlight line
      ctx.strokeStyle = 'rgba(255,255,255,0.78)';
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      ctx.moveTo(16, -2.4);
      ctx.quadraticCurveTo(24.5, -8.2, 31.2, -1.2);
      ctx.stroke();
      ctx.restore();
      // Twinkling diamond star sparkles along the blade!
      for (let s = 0; s < 4; s++) {
        const sx = 17 + s * 4.2 + Math.sin(shimmer * 3 + s) * 0.6;
        const sy = -3.8 + (s % 2) * 2.6;
        const sr = 0.7 + Math.abs(Math.sin(shimmer * 5.2 + s * 1.8)) * 1.0;
        ctx.fillStyle = '#ffffff';
        ctx.globalAlpha = 0.5 + 0.5 * Math.abs(Math.sin(shimmer * 6 + s));
        ctx.beginPath();
        ctx.arc(sx, sy, sr, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    } else if (knifeSkin.model === 'karambit') {
      // Realistic CS2 Karambit: chamfered finger ring, grooved ergonomic grip, razor claw blade & fuller!
      // Steel finger ring
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.arc(5.8, 2.2, 3.3, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 0.7;
      ctx.beginPath(); ctx.arc(5.8, 2.2, 3.8, -2.4, -0.7); ctx.stroke();
      // Grooved black polymer handle
      ctx.fillStyle = '#181c22';
      ctx.strokeStyle = '#090c10';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(8.2, -1.6); ctx.lineTo(13.8, -4.0); ctx.lineTo(16.0, -0.8);
      ctx.lineTo(13.6, 3.4); ctx.lineTo(8.8, 3.0);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // Finger grip notches + rivets
      ctx.fillStyle = '#64748b';
      ctx.beginPath(); ctx.arc(10.8, 0.2, 0.65, 0, Math.PI * 2); ctx.arc(13.5, -0.8, 0.65, 0, Math.PI * 2); ctx.fill();
      // Swept forged tiger-claw blade
      ctx.fillStyle = g;
      ctx.strokeStyle = '#090c10';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(14.0, -3.2);
      ctx.quadraticCurveTo(25.2, -10.8, 31.8, 3.6);
      ctx.quadraticCurveTo(24.6, -1.2, 16.0, 2.4);
      ctx.lineTo(13.8, 1.2);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // Blade inner bevel + specular spine highlight
      ctx.strokeStyle = 'rgba(0,0,0,0.34)';
      ctx.lineWidth = 0.8;
      ctx.beginPath(); ctx.moveTo(15.6, -1.6); ctx.quadraticCurveTo(24.0, -6.8, 29.2, 1.6); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.68)';
      ctx.lineWidth = 0.6;
      ctx.beginPath(); ctx.moveTo(15.0, -2.9); ctx.quadraticCurveTo(24.8, -9.8, 30.8, 2.0); ctx.stroke();
    } else if (knifeSkin.model === 'butterfly') {
      // Realistic CS2 Butterfly (Balisong): slotted dual handles, pivot screws, latch, curved bowie blade & bevel!
      // Upper & lower articulated handles
      const drawHandle = (yOff, ang) => {
        ctx.save();
        ctx.translate(12.2, yOff);
        ctx.rotate(ang);
        ctx.fillStyle = '#1e242e';
        ctx.strokeStyle = '#090c10';
        ctx.lineWidth = 0.85;
        ctx.beginPath(); ctx.roundRect(-11.8, -1.7, 12.2, 3.4, 1.0); ctx.fill(); ctx.stroke();
        // Metallic edge rail + 3 skeleton weight-reduction holes
        ctx.fillStyle = 'rgba(255,255,255,0.14)';
        ctx.fillRect(-10.8, -1.2, 10.2, 0.7);
        ctx.fillStyle = '#090c10';
        for (let hx = -9.6; hx <= -3.6; hx += 2.8) {
          ctx.beginPath(); ctx.roundRect(hx, -0.7, 1.7, 1.4, 0.5); ctx.fill();
        }
        ctx.restore();
      };
      drawHandle(-1.9, -0.18);
      drawHandle(1.9, 0.18);
      // Latch on bottom handle end
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(-0.8, 3.1, 2.2, 1.1);
      // Tang guard + silver pivot pins
      ctx.fillStyle = '#334155';
      ctx.strokeStyle = '#090c10';
      ctx.lineWidth = 0.8;
      ctx.beginPath(); ctx.roundRect(11.6, -4.4, 2.8, 8.8, 1.0); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#e2e8f0';
      ctx.beginPath(); ctx.arc(13.0, -2.2, 0.85, 0, Math.PI * 2); ctx.arc(13.0, 2.2, 0.85, 0, Math.PI * 2); ctx.fill();
      // Iconic curved clip-point Butterfly blade
      ctx.fillStyle = g;
      ctx.strokeStyle = '#090c10';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(14.0, -2.6);
      ctx.quadraticCurveTo(22.0, -3.9, 28.0, -1.8);
      ctx.lineTo(32.8, 0.2);
      ctx.quadraticCurveTo(25.5, 3.3, 14.0, 2.6);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // Fuller groove + razor edge highlight
      ctx.strokeStyle = 'rgba(0,0,0,0.36)';
      ctx.lineWidth = 0.9;
      ctx.beginPath(); ctx.moveTo(16.0, -0.9); ctx.lineTo(25.2, -0.9); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.72)';
      ctx.lineWidth = 0.6;
      ctx.beginPath(); ctx.moveTo(14.6, 2.1); ctx.quadraticCurveTo(25.0, 2.7, 31.6, 0.3); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(14.8, -2.2); ctx.quadraticCurveTo(22.0, -3.3, 27.6, -1.5); ctx.stroke();
    } else if (knifeSkin.model === 'm9') {
      // Realistic CS2 M9 Bayonet: ribbed handle, muzzle ring crossguard, serrated sawback teeth & wire-cutter hole!
      ctx.fillStyle = '#1b2028';
      ctx.strokeStyle = '#090c10';
      ctx.lineWidth = 0.85;
      ctx.beginPath(); ctx.roundRect(1.5, -2.6, 10.6, 5.2, 1.0); ctx.fill(); ctx.stroke();
      // Handle grip ribs
      ctx.strokeStyle = '#334155'; ctx.lineWidth = 0.7;
      for (let rx = 3.2; rx <= 10.2; rx += 1.7) {
        ctx.beginPath(); ctx.moveTo(rx, -2.2); ctx.lineTo(rx, 2.2); ctx.stroke();
      }
      // Crossguard + barrel ring
      ctx.fillStyle = '#2d3748';
      ctx.strokeStyle = '#090c10';
      ctx.lineWidth = 0.85;
      ctx.fillRect(11.6, -5.0, 2.2, 10.0);
      ctx.strokeRect(11.6, -5.0, 2.2, 10.0);
      ctx.beginPath(); ctx.arc(12.7, -6.2, 1.7, 0, Math.PI * 2); ctx.stroke();
      // Wide clip-point blade with 6 sawback teeth!
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(13.8, -3.5);
      for (let tx = 15.2; tx <= 23.2; tx += 1.6) {
        ctx.lineTo(tx, -4.4);
        ctx.lineTo(tx + 0.8, -3.3);
      }
      ctx.lineTo(28.5, -2.4);
      ctx.lineTo(33.4, 0.2);
      ctx.quadraticCurveTo(27.5, 4.0, 13.8, 3.6);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // Fuller groove + wire-cutter hole + specular edge
      ctx.fillStyle = 'rgba(0,0,0,0.42)';
      ctx.fillRect(15.2, -1.2, 9.8, 1.6);
      ctx.fillStyle = '#090c10';
      ctx.beginPath(); ctx.ellipse(27.2, -0.3, 1.5, 0.85, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.72)'; ctx.lineWidth = 0.6;
      ctx.beginPath(); ctx.moveTo(14.5, 3.0); ctx.quadraticCurveTo(27.0, 3.3, 32.4, 0.3); ctx.stroke();
    } else if (knifeSkin.model === 'talon') {
      // Realistic CS2 Talon: ivory/dark ribbed handle, brass rivets, chunky ring & serrated claw blade!
      ctx.strokeStyle = '#334155'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(5.5, 2.5, 3.4, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#cbd5e1';
      ctx.strokeStyle = '#090c10'; ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.moveTo(7.8, -1.4); ctx.lineTo(14.0, -4.2); ctx.lineTo(16.2, -0.6);
      ctx.lineTo(13.8, 3.6); ctx.lineTo(8.5, 3.2);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // Brass rivets
      ctx.fillStyle = '#ca8a04';
      ctx.beginPath(); ctx.arc(10.8, 0.5, 0.7, 0, Math.PI * 2); ctx.arc(13.6, -0.9, 0.7, 0, Math.PI * 2); ctx.fill();
      // Jagged claw blade
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(14.2, -3.4);
      ctx.quadraticCurveTo(25.8, -11.2, 32.2, 3.2);
      ctx.lineTo(27.8, 1.2); ctx.lineTo(26.6, -0.4); ctx.lineTo(24.8, 0.6);
      ctx.quadraticCurveTo(20.0, -1.0, 15.6, 2.6);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.72)'; ctx.lineWidth = 0.65;
      ctx.beginPath(); ctx.moveTo(15.2, -3.0); ctx.quadraticCurveTo(25.2, -10.2, 31.2, 1.8); ctx.stroke();
    } else if (knifeSkin.model === 'skeleton') {
      // Realistic CS2 Skeleton: forged one-piece tang with paracord ribs, iconic centered spin-hole & spear blade!
      ctx.fillStyle = g;
      ctx.strokeStyle = '#090c10'; ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(2.0, -2.5); ctx.lineTo(11.5, -3.6); ctx.lineTo(14.5, -2.8);
      ctx.lineTo(27.5, -2.2); ctx.lineTo(32.5, 0); ctx.lineTo(27.5, 2.2);
      ctx.lineTo(14.5, 2.8); ctx.lineTo(11.5, 3.6); ctx.lineTo(2.0, 2.5);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // Cord-wrap handle bands
      ctx.fillStyle = '#181c22';
      for (let bx = 3.6; bx <= 9.2; bx += 2.0) {
        ctx.fillRect(bx, -2.8, 1.1, 5.6);
      }
      // Iconic centered oval spin hole + bevel glint
      ctx.fillStyle = '#090c10';
      ctx.beginPath(); ctx.ellipse(15.2, 0, 3.3, 1.6, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#475569'; ctx.lineWidth = 0.6; ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.72)'; ctx.lineWidth = 0.6;
      ctx.beginPath(); ctx.moveTo(19.0, -1.5); ctx.lineTo(31.2, -0.1); ctx.stroke();
    } else {
      // Realistic Tactical / Bayonet / Flip Knife: contoured grip, pommel, crossguard & drop-point steel bevel!
      ctx.fillStyle = '#1b2028';
      ctx.strokeStyle = '#090c10'; ctx.lineWidth = 0.85;
      ctx.beginPath(); ctx.roundRect(2.0, -2.4, 10.0, 4.8, 1.0); ctx.fill(); ctx.stroke();
      // Pommel + grip texture
      ctx.fillStyle = '#475569';
      ctx.fillRect(1.6, -2.7, 1.4, 5.4);
      ctx.fillStyle = '#2d3748';
      ctx.fillRect(11.6, -4.4, 2.0, 8.8);
      ctx.strokeRect(11.6, -4.4, 2.0, 8.8);
      // Drop-point blade
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(13.6, -3.0);
      ctx.lineTo(25.2, -2.4);
      ctx.lineTo(31.8, 0.2);
      ctx.quadraticCurveTo(25.4, 3.4, 13.6, 3.0);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // Fuller groove + razor edge highlight
      ctx.strokeStyle = 'rgba(0,0,0,0.34)'; ctx.lineWidth = 0.8;
      ctx.beginPath(); ctx.moveTo(15.4, -0.8); ctx.lineTo(23.8, -0.8); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.72)'; ctx.lineWidth = 0.6;
      ctx.beginPath(); ctx.moveTo(14.4, 2.4); ctx.quadraticCurveTo(25.0, 2.8, 30.8, 0.3); ctx.stroke();
    }
    ctx.restore();
  }

  // Helper: fill a clipped path with the active skin artwork + 3D metallic shading
  function paintSkinnedShape(ctx, skin, minX, minY, spanW, spanH, shimmer, pathFn) {
    ctx.save();
    ctx.beginPath();
    pathFn();
    ctx.closePath();
    ctx.save();
    ctx.clip();

    // Base skin fill
    ctx.fillStyle = makeSkinFill(ctx, skin, minX, minY, spanW, spanH, shimmer);
    ctx.fillRect(minX, minY, spanW, spanH);

    // Rich style pattern overlays
    if (skin.style === 'stripes') {
      ctx.fillStyle = skin.c2;
      ctx.beginPath();
      ctx.moveTo(minX + spanW * 0.22, minY);
      ctx.lineTo(minX + spanW * 0.44, minY);
      ctx.lineTo(minX + spanW * 0.36, minY + spanH);
      ctx.lineTo(minX + spanW * 0.14, minY + spanH);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(minX + spanW * 0.72, minY);
      ctx.lineTo(minX + spanW * 0.88, minY);
      ctx.lineTo(minX + spanW * 0.82, minY + spanH);
      ctx.lineTo(minX + spanW * 0.66, minY + spanH);
      ctx.fill();
      ctx.fillStyle = skin.accent;
      ctx.beginPath();
      ctx.moveTo(minX + spanW * 0.44, minY);
      ctx.lineTo(minX + spanW * 0.54, minY);
      ctx.lineTo(minX + spanW * 0.46, minY + spanH);
      ctx.lineTo(minX + spanW * 0.36, minY + spanH);
      ctx.fill();
      ctx.fillRect(minX + spanW * 0.08, minY + spanH * 0.38, spanW * 0.84, Math.max(2, spanH * 0.09));
    } else if (skin.style === 'pinstripe') {
      ctx.fillStyle = skin.c2;
      ctx.fillRect(minX, minY + spanH * 0.08, spanW, spanH * 0.84);
      ctx.fillStyle = skin.accent;
      ctx.fillRect(minX, minY + spanH * 0.34, spanW, Math.max(2.5, spanH * 0.08));
      ctx.fillRect(minX + spanW * 0.15, minY + spanH * 0.52, spanW * 0.62, Math.max(1.5, spanH * 0.05));
    } else if (skin.style === 'prism') {
      ctx.fillStyle = skin.c2;
      ctx.fillRect(minX, minY + spanH * 0.58, spanW * 0.52, spanH * 0.45);
      ctx.fillStyle = '#0f1216';
      ctx.fillRect(minX + spanW * 0.72, minY + spanH * 0.12, spanW * 0.1, spanH * 0.28);
      ctx.fillStyle = skin.accent;
      ctx.globalAlpha = 0.65 + Math.sin(shimmer * 2.5) * 0.25;
      ctx.fillRect(minX + spanW * 0.44, minY + spanH * 0.28, spanW * 0.22, Math.max(3, spanH * 0.1));
      ctx.globalAlpha = 1;
    } else if (skin.style === 'bolt') {
      ctx.strokeStyle = skin.accent;
      ctx.lineWidth = Math.max(2, spanH * 0.09);
      ctx.shadowColor = '#38bdf8';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.moveTo(minX + spanW * 0.08, minY + spanH * 0.62);
      ctx.lineTo(minX + spanW * 0.32, minY + spanH * 0.24);
      ctx.lineTo(minX + spanW * 0.46, minY + spanH * 0.56);
      ctx.lineTo(minX + spanW * 0.72, minY + spanH * 0.2);
      ctx.lineTo(minX + spanW * 0.92, minY + spanH * 0.45);
      ctx.stroke();
      ctx.shadowBlur = 0;
    } else if (skin.style === 'gold_lore') {
      ctx.fillStyle = skin.c2;
      ctx.fillRect(minX, minY + spanH * 0.66, spanW * 0.35, spanH * 0.34);
      ctx.fillStyle = skin.accent;
      ctx.globalAlpha = 0.72;
      ctx.beginPath();
      ctx.moveTo(minX + spanW * 0.28, minY + spanH * 0.42);
      ctx.quadraticCurveTo(minX + spanW * 0.5, minY + spanH * 0.08, minX + spanW * 0.74, minY + spanH * 0.38);
      ctx.quadraticCurveTo(minX + spanW * 0.52, minY + spanH * 0.58, minX + spanW * 0.28, minY + spanH * 0.42);
      ctx.fill();
      ctx.globalAlpha = 1;
    } else if (skin.style === 'cosmic') {
      // Swirling nebula energy bands + twinkling mythic stars!
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ctx.beginPath();
      ctx.moveTo(minX, minY + spanH * 0.65);
      for (let i = 0; i <= 16; i++) {
        const px = minX + (i / 16) * spanW;
        const py = minY + spanH * (0.48 + Math.sin(shimmer * 3.5 + i * 0.7) * 0.2);
        ctx.lineTo(px, py);
      }
      ctx.lineTo(minX + spanW, minY + spanH);
      ctx.lineTo(minX, minY + spanH);
      ctx.closePath();
      ctx.fill();
      // Glowing stars
      ctx.fillStyle = '#ffffff';
      for (let s = 0; s < 14; s++) {
        const sx = minX + ((s * 0.073 + 0.05) % 0.92) * spanW;
        const sy = minY + ((s * 0.29 + 0.14) % 0.72) * spanH;
        const sr = 1.4 + Math.abs(Math.sin(shimmer * 4.5 + s * 1.9)) * 2.2;
        ctx.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(shimmer * 3.8 + s));
        ctx.beginPath(); ctx.arc(sx, sy, sr, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    // 3D cylindrical top highlight & bottom shadow + crisp upper specular rim reflection
    const shade = ctx.createLinearGradient(0, minY, 0, minY + spanH);
    shade.addColorStop(0, 'rgba(255,255,255,0.42)');
    shade.addColorStop(0.18, 'rgba(255,255,255,0.16)');
    shade.addColorStop(0.42, 'rgba(255,255,255,0.03)');
    shade.addColorStop(0.75, 'rgba(0,0,0,0.10)');
    shade.addColorStop(1, 'rgba(0,0,0,0.48)');
    ctx.fillStyle = shade;
    ctx.fillRect(minX, minY, spanW, spanH);

    // Moving glossy studio light reflection across ALL weapons (stronger on high-tier!)
    const glintWidth = (skin.rarity === 'covert' || skin.rarity === 'classified') ? 58 : 38;
    const gx = minX + ((shimmer * 0.34) % 1.4 - 0.2) * spanW;
    const glint = ctx.createLinearGradient(gx - glintWidth / 2, minY, gx + glintWidth / 2, minY + spanH * 0.6);
    glint.addColorStop(0, 'rgba(255,255,255,0)');
    glint.addColorStop(0.5, skin.rarity === 'milspec' ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.34)');
    glint.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = glint;
    ctx.fillRect(gx - glintWidth / 2, minY, glintWidth, spanH);

    ctx.restore();
    // Subtle light specular bevel border
    ctx.strokeStyle = 'rgba(255,255,255,0.16)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.strokeStyle = '#090c10';
    ctx.lineWidth = 2.1;
    ctx.stroke();
    ctx.restore();
  }

  // Realistic side-profile CS2 firearm silhouette renderer
  function drawRealisticWeapon(ctx, id, skin, shimmer) {
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    const drawSteelPart = (pathFn, fill = '#1c2128') => {
      ctx.save();
      ctx.beginPath();
      pathFn();
      ctx.closePath();
      ctx.save();
      ctx.clip();
      ctx.fillStyle = fill;
      ctx.fill();
      // Subtle metallic top light reflection on dark steel parts
      const sg = ctx.createLinearGradient(0, -45, 0, 58);
      sg.addColorStop(0, 'rgba(255,255,255,0.22)');
      sg.addColorStop(0.5, 'rgba(255,255,255,0)');
      sg.addColorStop(1, 'rgba(0,0,0,0.35)');
      ctx.fillStyle = sg;
      ctx.fillRect(-190, -55, 420, 130);
      ctx.restore();
      ctx.strokeStyle = '#090c10';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.restore();
    };

    const drawScope = (x, y, w, h) => {
      drawSteelPart(() => {
        ctx.rect(x + w * 0.2, y + h, 8, 8);
        ctx.rect(x + w * 0.68, y + h, 8, 8);
      }, '#151920');
      drawSteelPart(() => {
        ctx.moveTo(x - 10, y - 3);
        ctx.lineTo(x + 8, y);
        ctx.lineTo(x + w - 12, y);
        ctx.lineTo(x + w + 12, y - 4);
        ctx.lineTo(x + w + 12, y + h + 4);
        ctx.lineTo(x + w - 12, y + h);
        ctx.lineTo(x + 8, y + h);
        ctx.lineTo(x - 10, y + h + 3);
      }, '#1b212a');
      // Blue lens glint
      ctx.fillStyle = 'rgba(56, 189, 248, 0.55)';
      ctx.fillRect(x + w + 8, y - 2, 3, h + 4);
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ctx.fillRect(x + 12, y + 2, w - 26, 2.5);
    };

    if (id === 'ak47') {
      // AK-47: iconic wooden stock & forend, steep curved banana mag, slanted brake
      drawSteelPart(() => {
        ctx.moveTo(10, 12);
        ctx.quadraticCurveTo(22, 42, 44, 58);
        ctx.lineTo(60, 49);
        ctx.quadraticCurveTo(38, 30, 32, 12);
      }, '#22262e');
      drawSteelPart(() => {
        ctx.moveTo(-48, 12); ctx.lineTo(-64, 46); ctx.lineTo(-48, 48); ctx.lineTo(-32, 12);
      }, '#5c381c');
      drawSteelPart(() => {
        ctx.rect(74, -10, 88, 7);
        ctx.rect(158, -12, 14, 11);
        ctx.moveTo(132, -10); ctx.lineTo(140, -28); ctx.lineTo(146, -28); ctx.lineTo(142, -10);
      }, '#20262e');
      // Warm wood stock & upper handguard accent
      drawSteelPart(() => {
        ctx.moveTo(-160, -8); ctx.lineTo(-160, 26); ctx.lineTo(-78, 8); ctx.lineTo(-78, -12);
      }, '#6e4220');
      drawSteelPart(() => { ctx.rect(28, -12, 52, 18); }, '#7c4a24');
      paintSkinnedShape(ctx, skin, -82, -24, 166, 38, shimmer, () => {
        ctx.moveTo(-78, -12); ctx.lineTo(-62, -20); ctx.lineTo(24, -22);
        ctx.lineTo(38, -16); ctx.lineTo(82, -12); ctx.lineTo(82, 8);
        ctx.lineTo(36, 14); ctx.lineTo(-30, 14); ctx.lineTo(-78, 8);
      });
      ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(-58, -6); ctx.lineTo(24, -6); ctx.stroke();
      ctx.fillStyle = '#0f1216'; ctx.fillRect(-16, -2, 22, 6);
    } else if (id === 'galil') {
      // Galil AR: compact skeleton tubular folding stock, tall straight-curved 35-rd steel mag, angled ventilated handguard
      drawSteelPart(() => {
        ctx.moveTo(6, 12); ctx.lineTo(18, 56); ctx.lineTo(38, 54); ctx.lineTo(28, 12);
      }, '#2c333d');
      drawSteelPart(() => {
        ctx.moveTo(-46, 10); ctx.lineTo(-56, 44); ctx.lineTo(-42, 46); ctx.lineTo(-30, 10);
      }, '#1c2128');
      // Skeleton dual-tube wire stock!
      drawSteelPart(() => {
        ctx.rect(-152, -10, 74, 5);
        ctx.rect(-152, 10, 74, 5);
        ctx.rect(-156, -12, 10, 30);
      }, '#2a303a');
      drawSteelPart(() => {
        ctx.rect(72, -9, 68, 6);
        ctx.rect(138, -12, 12, 11);
        ctx.moveTo(118, -9); ctx.lineTo(123, -24); ctx.lineTo(128, -24); ctx.lineTo(125, -9);
      }, '#1c222a');
      paintSkinnedShape(ctx, skin, -82, -20, 158, 36, shimmer, () => {
        ctx.moveTo(-80, -14); ctx.lineTo(74, -14); ctx.lineTo(74, 10);
        ctx.lineTo(32, 14); ctx.lineTo(-80, 12);
      });
      ctx.fillStyle = '#0f1216';
      for (let gx = 32; gx < 66; gx += 9) ctx.fillRect(gx, -8, 5, 11);
    } else if (id === 'awp') {
      // AWP: heavy green thumbhole chassis, massive fluted barrel + big box muzzle brake, folded bipod, giant scope!
      drawSteelPart(() => {
        ctx.rect(52, -13, 128, 9);
        ctx.rect(176, -19, 22, 20);
      }, '#181e26');
      drawSteelPart(() => { ctx.rect(46, 8, 52, 6); }, '#12161c');
      drawSteelPart(() => { ctx.rect(-14, 12, 28, 24); }, '#22272f');
      paintSkinnedShape(ctx, skin, -166, -18, 228, 58, shimmer, () => {
        ctx.moveTo(-164, -10); ctx.lineTo(-164, 28); ctx.lineTo(-120, 24);
        ctx.lineTo(-96, 12); ctx.lineTo(-68, 40); ctx.lineTo(-48, 40);
        ctx.lineTo(-36, 12); ctx.lineTo(54, 10); ctx.lineTo(54, -13);
        ctx.lineTo(-84, -15); ctx.lineTo(-104, -18); ctx.lineTo(-142, -16);
      });
      ctx.fillStyle = 'rgba(10, 14, 20, 0.92)';
      ctx.beginPath(); ctx.ellipse(-102, 9, 16, 8, -0.1, 0, Math.PI * 2); ctx.fill();
      drawScope(-52, -45, 92, 19);
    } else if (id === 'ssg08') {
      // SSG 08 (Scout): ultra-slim lightweight sniper, open skeletal rear frame, slender long barrel, compact low optic!
      drawSteelPart(() => {
        ctx.rect(58, -9, 128, 4.5);
        ctx.rect(182, -11, 10, 8.5);
      }, '#222831');
      drawSteelPart(() => { ctx.rect(-8, 10, 18, 16); }, '#2a3038');
      // Slim cut-out skeletal stock + thin forend
      paintSkinnedShape(ctx, skin, -162, -15, 224, 42, shimmer, () => {
        ctx.moveTo(-160, -8); ctx.lineTo(-160, 18); ctx.lineTo(-124, 16);
        ctx.lineTo(-92, 6); ctx.lineTo(-60, 32); ctx.lineTo(-44, 32);
        ctx.lineTo(-34, 8); ctx.lineTo(60, 2); ctx.lineTo(60, -10);
        ctx.lineTo(-76, -12); ctx.lineTo(-118, -14);
      });
      // Large modern cut-out slot in Scout stock
      ctx.fillStyle = 'rgba(10, 14, 20, 0.92)';
      ctx.beginPath(); ctx.roundRect(-146, -2, 34, 11, 4); ctx.fill();
      drawScope(-34, -31, 68, 12);
    } else if (id === 'm4a1s') {
      // M4A1-S: sleek M4 + long cylindrical matte suppressor + shorter straight 20-rd mag
      drawSteelPart(() => { ctx.rect(8, 10, 20, 32); }, '#252b34');
      drawSteelPart(() => {
        ctx.moveTo(-48, 10); ctx.lineTo(-62, 44); ctx.lineTo(-46, 46); ctx.lineTo(-32, 10);
      }, '#1c2128');
      drawSteelPart(() => {
        ctx.rect(76, -9, 28, 7);
        ctx.rect(100, -14, 78, 17);
        ctx.moveTo(86, -9); ctx.lineTo(94, -24); ctx.lineTo(100, -24); ctx.lineTo(96, -9);
      }, '#181d24');
      paintSkinnedShape(ctx, skin, -158, -22, 240, 42, shimmer, () => {
        ctx.moveTo(-156, -12); ctx.lineTo(-156, 20); ctx.lineTo(-132, 20);
        ctx.lineTo(-108, 2); ctx.lineTo(-62, 2); ctx.lineTo(-50, 14);
        ctx.lineTo(30, 14); ctx.lineTo(78, 10); ctx.lineTo(78, -14);
        ctx.lineTo(28, -14); ctx.lineTo(16, -20); ctx.lineTo(-60, -20);
        ctx.lineTo(-76, -12);
      });
      drawSteelPart(() => { ctx.rect(-44, -27, 50, 6); }, '#181d24');
    } else if (id === 'm4a4') {
      // M4A4: chunky quad-rail handguard, curved 30-rd STANAG mag, birdcage muzzle brake, flat-top rail
      drawSteelPart(() => {
        ctx.moveTo(4, 10); ctx.quadraticCurveTo(10, 40, 26, 52);
        ctx.lineTo(44, 46); ctx.quadraticCurveTo(30, 28, 26, 10);
      }, '#232830');
      drawSteelPart(() => {
        ctx.moveTo(-48, 10); ctx.lineTo(-62, 44); ctx.lineTo(-46, 46); ctx.lineTo(-32, 10);
      }, '#1c2128');
      drawSteelPart(() => {
        ctx.rect(76, -9, 62, 7);
        ctx.rect(136, -12, 16, 12);
        ctx.moveTo(104, -9); ctx.lineTo(112, -26); ctx.lineTo(118, -26); ctx.lineTo(114, -9);
      }, '#1b2027');
      paintSkinnedShape(ctx, skin, -158, -22, 240, 42, shimmer, () => {
        ctx.moveTo(-156, -12); ctx.lineTo(-156, 24); ctx.lineTo(-124, 24);
        ctx.lineTo(-104, 4); ctx.lineTo(-62, 4); ctx.lineTo(-50, 14);
        ctx.lineTo(30, 14); ctx.lineTo(80, 12); ctx.lineTo(80, -16);
        ctx.lineTo(-62, -20); ctx.lineTo(-78, -12);
      });
      ctx.fillStyle = '#0c1016';
      for (let rx = -52; rx < 74; rx += 9) ctx.fillRect(rx, -20, 4, 4);
      for (let rx = 28; rx < 74; rx += 9) ctx.fillRect(rx, 8, 5, 4);
    } else if (id === 'p90') {
      // P90: unmistakable futuristic bullpup + top translucent horizontal magazine
      drawSteelPart(() => { ctx.rect(-56, -26, 98, 10); }, '#334155');
      paintSkinnedShape(ctx, skin, -112, -22, 210, 58, shimmer, () => {
        ctx.moveTo(-108, -14); ctx.lineTo(-108, 30); ctx.lineTo(-68, 30);
        ctx.lineTo(-42, 22); ctx.lineTo(-8, 32); ctx.lineTo(20, 30);
        ctx.lineTo(44, 14); ctx.lineTo(92, 12); ctx.lineTo(92, -14);
        ctx.lineTo(48, -16); ctx.lineTo(34, -22); ctx.lineTo(-76, -18);
      });
      ctx.fillStyle = 'rgba(10, 14, 20, 0.9)';
      ctx.beginPath(); ctx.ellipse(-48, 8, 18, 9, 0.08, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(4, 10, 14, 8, -0.1, 0, Math.PI * 2); ctx.fill();
    } else if (id === 'aug') {
      // AUG: sleek Austrian bullpup with rear mag, integrated high optic, & forward vertical grip!
      drawSteelPart(() => {
        ctx.moveTo(-70, 12); ctx.quadraticCurveTo(-64, 42, -52, 52);
        ctx.lineTo(-34, 48); ctx.quadraticCurveTo(-42, 28, -46, 12);
      }, '#334155');
      drawSteelPart(() => {
        ctx.rect(52, 10, 14, 34); // iconic forward vertical grip!
      }, '#1c2128');
      drawSteelPart(() => {
        ctx.rect(76, -9, 70, 7);
        ctx.rect(144, -12, 14, 12);
      }, '#1c2128');
      paintSkinnedShape(ctx, skin, -144, -20, 224, 52, shimmer, () => {
        ctx.moveTo(-142, -12); ctx.lineTo(-142, 30); ctx.lineTo(-88, 22);
        ctx.lineTo(-36, 14); ctx.lineTo(-22, 38); ctx.lineTo(-4, 38);
        ctx.lineTo(8, 12); ctx.lineTo(78, 10); ctx.lineTo(78, -16); ctx.lineTo(-120, -18);
      });
      drawScope(-22, -40, 56, 14);
    } else if (id === 'sg553') {
      // SG 553: Swiss assault rifle with chunky railed forend, front curved mag, & angled ACOG scope!
      drawSteelPart(() => {
        ctx.moveTo(6, 10); ctx.quadraticCurveTo(18, 42, 36, 52);
        ctx.lineTo(52, 44); ctx.quadraticCurveTo(36, 28, 30, 10);
      }, '#222831');
      drawSteelPart(() => {
        ctx.moveTo(-54, 10); ctx.lineTo(-70, 44); ctx.lineTo(-52, 46); ctx.lineTo(-36, 10);
      }, '#1c2128');
      drawSteelPart(() => {
        ctx.rect(76, -9, 64, 7);
        ctx.rect(138, -12, 14, 12);
      }, '#1c2128');
      paintSkinnedShape(ctx, skin, -148, -22, 228, 42, shimmer, () => {
        ctx.moveTo(-146, -12); ctx.lineTo(-146, 20); ctx.lineTo(-110, 14);
        ctx.lineTo(-84, 8); ctx.lineTo(-68, 14); ctx.lineTo(78, 12);
        ctx.lineTo(78, -16); ctx.lineTo(-74, -18);
      });
      drawScope(-34, -40, 48, 16);
    } else if (id === 'famas') {
      // FAMAS: unmistakable French bullpup with GIANT ARCHED CARRY HANDLE + rear straight mag + bipod!
      drawSteelPart(() => { ctx.rect(-72, 10, 22, 44); }, '#222831'); // rear bullpup mag
      drawSteelPart(() => {
        ctx.rect(72, -9, 66, 7);
        ctx.rect(134, -11, 12, 11);
      }, '#1c2128');
      // Tall iconic arched carry handle!
      drawSteelPart(() => {
        ctx.moveTo(-98, -16); ctx.lineTo(-84, -44); ctx.lineTo(54, -44);
        ctx.lineTo(66, -16); ctx.lineTo(52, -16); ctx.lineTo(44, -32);
        ctx.lineTo(-74, -32); ctx.lineTo(-84, -16);
      }, '#1b2027');
      paintSkinnedShape(ctx, skin, -138, -18, 214, 48, shimmer, () => {
        ctx.moveTo(-136, -14); ctx.lineTo(-136, 28); ctx.lineTo(-42, 16);
        ctx.lineTo(-22, 34); ctx.lineTo(-4, 34); ctx.lineTo(10, 14);
        ctx.lineTo(74, 12); ctx.lineTo(74, -16); ctx.lineTo(-136, -16);
      });
    } else if (id === 'nova') {
      // Nova: classic pump-action shotgun with warm wood ribbed forend & curved wooden stock!
      drawSteelPart(() => { ctx.rect(22, 0, 110, 7); }, '#222831');
      drawSteelPart(() => { ctx.rect(34, -12, 140, 7); }, '#181d24');
      drawSteelPart(() => { ctx.rect(58, -3, 42, 14); }, '#7c4a24'); // wood pump!
      ctx.fillStyle = '#3f220d';
      for (let rx = 64; rx < 96; rx += 6) ctx.fillRect(rx, -2, 2, 12);
      paintSkinnedShape(ctx, skin, -162, -16, 208, 48, shimmer, () => {
        ctx.moveTo(-160, 4); ctx.lineTo(-160, 32); ctx.lineTo(-78, 12);
        ctx.lineTo(-50, 14); ctx.lineTo(46, 10); ctx.lineTo(46, -14);
        ctx.lineTo(-76, -14);
      });
    } else if (id === 'xm1014') {
      // XM1014: tactical auto-shotgun with pistol grip, collapsible stock, ventilated barrel shield & red bolt!
      drawSteelPart(() => { ctx.rect(26, 2, 104, 8); }, '#222831');
      drawSteelPart(() => { ctx.rect(32, -13, 134, 9); }, '#181d24');
      drawSteelPart(() => { ctx.rect(52, -4, 48, 15); }, '#252b34'); // wide tactical forend
      drawSteelPart(() => {
        ctx.moveTo(-58, 10); ctx.lineTo(-74, 44); ctx.lineTo(-54, 46); ctx.lineTo(-38, 10);
      }, '#1c2128');
      paintSkinnedShape(ctx, skin, -160, -18, 210, 42, shimmer, () => {
        ctx.moveTo(-158, -10); ctx.lineTo(-158, 20); ctx.lineTo(-124, 18);
        ctx.lineTo(-104, 4); ctx.lineTo(-60, 4); ctx.lineTo(-42, 14);
        ctx.lineTo(48, 12); ctx.lineTo(48, -16); ctx.lineTo(-74, -16);
      });
      ctx.fillStyle = '#0c1016';
      for (let gx = 42; gx < 126; gx += 12) ctx.fillRect(gx, -11, 5, 4);
      drawSteelPart(() => { ctx.rect(-14, -22, 42, 5); }, '#161b22');
    } else if (id === 'negev') {
      // Negev LMG: bulky heavy chassis + giant ammo box drum + carry handle + bipod!
      drawSteelPart(() => { ctx.rect(-14, 14, 48, 38); }, '#283038');
      drawSteelPart(() => { ctx.rect(76, -10, 88, 9); ctx.rect(162, -13, 16, 14); }, '#1c222a');
      drawSteelPart(() => { ctx.rect(86, 10, 42, 6); }, '#14181f');
      paintSkinnedShape(ctx, skin, -148, -20, 228, 42, shimmer, () => {
        ctx.moveTo(-146, -12); ctx.lineTo(-146, 22); ctx.lineTo(-68, 16);
        ctx.lineTo(-42, 18); ctx.lineTo(78, 14); ctx.lineTo(78, -16);
        ctx.lineTo(-70, -18);
      });
      drawSteelPart(() => { ctx.rect(-18, -32, 46, 7); }, '#1a1f26');
    } else if (id === 'mp9') {
      // MP9: ultra-compact Swiss SMG with integrated front vertical grip + flared muzzle + skeleton side stock!
      drawSteelPart(() => { ctx.rect(-24, 14, 16, 42); }, '#20262e'); // grip mag
      drawSteelPart(() => { ctx.rect(28, 12, 14, 28); }, '#1a2028');  // front vertical grip!
      drawSteelPart(() => { ctx.rect(-108, -10, 52, 5); ctx.rect(-112, -14, 8, 26); }, '#2c333d');
      drawSteelPart(() => { ctx.rect(58, -10, 24, 10); }, '#181c22');
      paintSkinnedShape(ctx, skin, -58, -18, 118, 34, shimmer, () => {
        ctx.moveTo(-56, -16); ctx.lineTo(58, -14); ctx.lineTo(58, 12);
        ctx.lineTo(14, 14); ctx.lineTo(-56, 14);
      });
    } else if (id === 'mp7') {
      // MP7: chunky HK tactical SMG with squared upper rail, long forward grip & telescoping stock!
      drawSteelPart(() => { ctx.rect(-20, 14, 18, 46); }, '#1c222a');
      drawSteelPart(() => { ctx.rect(36, 12, 15, 24); }, '#1c222a');
      drawSteelPart(() => { ctx.rect(-122, -6, 60, 6); ctx.rect(-126, -16, 10, 32); }, '#262c35');
      drawSteelPart(() => { ctx.rect(72, -8, 24, 7); }, '#181c22');
      paintSkinnedShape(ctx, skin, -64, -20, 138, 36, shimmer, () => {
        ctx.moveTo(-62, -18); ctx.lineTo(72, -16); ctx.lineTo(72, 12);
        ctx.lineTo(-62, 14);
      });
      ctx.fillStyle = '#0c1016';
      for (let rx = -52; rx < 64; rx += 9) ctx.fillRect(rx, -20, 4, 3);
    } else if (id === 'mac10') {
      // MAC-10: unmistakable tiny chunky brick SMG with long vertical stick mag & wire pull-out stock!
      drawSteelPart(() => { ctx.rect(-14, 16, 18, 52); }, '#20262e'); // HUGE straight stick mag!
      drawSteelPart(() => { ctx.rect(-96, -2, 46, 4); ctx.rect(-100, -10, 6, 22); }, '#2a303a');
      drawSteelPart(() => { ctx.rect(42, -9, 26, 10); }, '#1a1f26'); // threaded stubby barrel
      paintSkinnedShape(ctx, skin, -52, -20, 96, 38, shimmer, () => {
        ctx.rect(-50, -18, 92, 34);
      });
      ctx.fillStyle = '#0f1216'; ctx.fillRect(-10, -24, 12, 6); // top cocking knob!
    } else if (id === 'dualies') {
      // Pair of two sleek staggered Beretta M92 pistols!
      const drawBeretta = (ox, oy, alpha) => {
        ctx.save();
        ctx.translate(ox, oy);
        ctx.globalAlpha = alpha;
        // Curved grip & trigger guard
        drawSteelPart(() => {
          ctx.moveTo(-42, 4); ctx.quadraticCurveTo(-56, 26, -60, 44);
          ctx.lineTo(-32, 46); ctx.quadraticCurveTo(-24, 24, -14, 4);
        }, '#20262e');
        drawSteelPart(() => {
          ctx.moveTo(-12, 4); ctx.quadraticCurveTo(-8, 22, 8, 22);
          ctx.quadraticCurveTo(20, 22, 22, 4);
        }, '#151920');
        // Exposed curved barrel tip
        drawSteelPart(() => { ctx.rect(52, -17, 22, 9); }, '#2c3440');
        // Slender Beretta slide
        paintSkinnedShape(ctx, skin, -58, -22, 114, 29, shimmer, () => {
          ctx.moveTo(-54, -18); ctx.lineTo(54, -18); ctx.lineTo(56, -4);
          ctx.lineTo(36, 6); ctx.lineTo(-52, 6); ctx.quadraticCurveTo(-60, -6, -54, -18);
        });
        ctx.fillStyle = '#0f1216'; ctx.fillRect(0, -18, 28, 7); // iconic open-top cutout
        ctx.restore();
      };
      drawBeretta(-38, -14, 0.72);
      drawBeretta(34, 12, 1.0);
    } else if (id === 'zeus') {
      // Iconic CS2 Zeus x27 stun-gun with dual glowing electric prongs & cartridge window
      drawSteelPart(() => {
        ctx.moveTo(-48, 12); ctx.lineTo(-64, 58); ctx.lineTo(-26, 60); ctx.lineTo(-10, 12);
      }, '#1c2430');
      drawSteelPart(() => {
        ctx.moveTo(-10, 12); ctx.lineTo(-6, 30); ctx.lineTo(24, 30); ctx.lineTo(28, 12);
      }, '#131922');
      // Dual forward high-voltage electric prongs + glowing cyan arc
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(68, -22, 26, 5);
      ctx.fillRect(68, -6, 26, 5);
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(94, -19.5); ctx.lineTo(100, -14); ctx.lineTo(92, -9); ctx.lineTo(96, -3.5);
      ctx.stroke();
      // Chunky boxy Zeus x27 skinned body
      paintSkinnedShape(ctx, skin, -56, -28, 128, 44, shimmer, () => {
        ctx.moveTo(-54, -24); ctx.lineTo(64, -26); ctx.lineTo(72, -14);
        ctx.lineTo(72, 6); ctx.lineTo(62, 14); ctx.lineTo(-50, 14); ctx.lineTo(-58, -4);
      });
      // Lightning bolt emblem + charge indicator bar
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.moveTo(14, -20); ctx.lineTo(2, -4); ctx.lineTo(12, -4); ctx.lineTo(4, 9);
      ctx.lineTo(24, -8); ctx.lineTo(13, -8); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#0f172a'; ctx.fillRect(-42, -18, 22, 6);
      ctx.fillStyle = '#22d3ee'; ctx.fillRect(-40, -16.5, 14, 3);
    } else if (id === 'deagle') {
      // Iconic oversized heavy Desert Eagle with triangular barrel rib
      drawSteelPart(() => {
        ctx.moveTo(-54, 8); ctx.quadraticCurveTo(-72, 34, -76, 58);
        ctx.lineTo(-34, 60); ctx.quadraticCurveTo(-24, 34, -16, 8);
      }, '#1c2128');
      // Rubber palm inlay
      ctx.fillStyle = '#0e1116';
      ctx.beginPath(); ctx.moveTo(-54, 18); ctx.lineTo(-66, 52); ctx.lineTo(-42, 54); ctx.lineTo(-30, 18); ctx.closePath(); ctx.fill();
      // Swept hammer
      drawSteelPart(() => {
        ctx.moveTo(-66, -12); ctx.lineTo(-78, -22); ctx.lineTo(-70, -24); ctx.lineTo(-58, -12);
      }, '#28303a');
      // Squared trigger guard
      drawSteelPart(() => {
        ctx.moveTo(-16, 8); ctx.lineTo(-10, 28); ctx.lineTo(24, 28); ctx.lineTo(28, 8);
      }, '#161b22');
      // Massive heavy triangular slide + barrel
      paintSkinnedShape(ctx, skin, -70, -28, 166, 42, shimmer, () => {
        ctx.moveTo(-66, -24); ctx.lineTo(94, -26); ctx.lineTo(96, -2);
        ctx.lineTo(74, 12); ctx.lineTo(-60, 10); ctx.lineTo(-68, -4);
      });
      // Ribbed top rail + big ejection port
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.fillRect(-10, -22, 32, 9);
      ctx.fillRect(42, -26, 46, 3);
      for (let sx = -58; sx < -32; sx += 5) {
        ctx.fillRect(sx, -20, 2.2, 20);
      }
    } else if (id === 'usp') {
      // Sleek German USP-S with long cylindrical knurled suppressor & tall sights
      drawSteelPart(() => {
        ctx.moveTo(-48, 8); ctx.lineTo(-62, 56); ctx.lineTo(-28, 56); ctx.lineTo(-16, 8);
      }, '#1a1f26');
      drawSteelPart(() => {
        ctx.moveTo(-14, 8); ctx.lineTo(-10, 26); ctx.lineTo(20, 26); ctx.lineTo(24, 8);
      }, '#14181f');
      // Long cylindrical suppressor + knurled seam lines
      drawSteelPart(() => {
        ctx.rect(64, -20, 82, 16);
      }, '#181d24');
      ctx.strokeStyle = 'rgba(255,255,255,0.12)';
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(76, -19); ctx.lineTo(76, -5); ctx.moveTo(132, -19); ctx.lineTo(132, -5); ctx.stroke();
      // Raised tactical sights
      drawSteelPart(() => {
        ctx.rect(-54, -28, 10, 7); ctx.rect(48, -28, 8, 7);
      }, '#181c22');
      // Squared crisp USP slide
      paintSkinnedShape(ctx, skin, -62, -24, 128, 36, shimmer, () => {
        ctx.moveTo(-58, -21); ctx.lineTo(64, -21); ctx.lineTo(64, 4);
        ctx.lineTo(42, 10); ctx.lineTo(-54, 10); ctx.lineTo(-60, -4);
      });
      ctx.fillStyle = '#0f1216'; ctx.fillRect(-10, -18, 22, 8);
      for (let sx = -48; sx < -26; sx += 5) {
        ctx.fillRect(sx, -18, 2, 16);
      }
    } else if (id === 'tec9') {
      // Unmistakable Tec-9 SMG-pistol hybrid with perforated shroud & forward stick mag
      drawSteelPart(() => {
        ctx.moveTo(-58, 8); ctx.lineTo(-76, 54); ctx.lineTo(-42, 56); ctx.lineTo(-26, 8);
      }, '#1c2128');
      // Long forward stick magazine!
      drawSteelPart(() => {
        ctx.moveTo(12, 10); ctx.lineTo(2, 62); ctx.lineTo(22, 64); ctx.lineTo(32, 10);
      }, '#222831');
      // Perforated cooling barrel shroud
      drawSteelPart(() => {
        ctx.rect(58, -21, 56, 19);
      }, '#1f252e');
      ctx.fillStyle = '#0a0d12';
      for (let hx = 66; hx < 108; hx += 11) {
        ctx.beginPath(); ctx.arc(hx, -11.5, 3, 0, Math.PI * 2); ctx.fill();
      }
      // Tubular upper receiver
      paintSkinnedShape(ctx, skin, -74, -24, 134, 38, shimmer, () => {
        ctx.moveTo(-70, -21); ctx.lineTo(58, -21); ctx.lineTo(58, 10);
        ctx.lineTo(-68, 10); ctx.lineTo(-72, -6);
      });
      ctx.fillStyle = '#0f1216'; ctx.fillRect(-16, -15, 22, 7);
    } else if (id === 'fiveseven') {
      // Sleek Belgian Five-SeveN wedge nose & curved ergonomic grip
      drawSteelPart(() => {
        ctx.moveTo(-52, 6); ctx.quadraticCurveTo(-68, 30, -70, 56);
        ctx.lineTo(-36, 58); ctx.quadraticCurveTo(-28, 32, -18, 6);
      }, '#1f252e');
      // Angled sleek trigger guard
      drawSteelPart(() => {
        ctx.moveTo(-18, 6); ctx.lineTo(-8, 25); ctx.lineTo(26, 25); ctx.lineTo(34, 6);
      }, '#161b22');
      // Distinctive tapered wedge polymer slide
      paintSkinnedShape(ctx, skin, -66, -24, 142, 34, shimmer, () => {
        ctx.moveTo(-62, -20); ctx.lineTo(66, -19); ctx.lineTo(76, -11);
        ctx.lineTo(72, 4); ctx.lineTo(38, 8); ctx.lineTo(-56, 8);
        ctx.quadraticCurveTo(-66, -4, -62, -20);
      });
      // Ribbed rear grooves & subtle nose notch
      ctx.fillStyle = 'rgba(0,0,0,0.4)';
      ctx.fillRect(-4, -17, 20, 7);
      for (let sx = -54; sx < -24; sx += 5) {
        ctx.fillRect(sx, -17, 2, 14);
      }
      ctx.fillRect(46, -2, 22, 3);
    } else if (id === 'p250') {
      // Compact rounded SIG Sauer P250 with snub nose & curved beavertail
      drawSteelPart(() => {
        ctx.moveTo(-42, 8); ctx.quadraticCurveTo(-56, 30, -56, 50);
        ctx.lineTo(-24, 52); ctx.quadraticCurveTo(-18, 30, -10, 8);
      }, '#1f242c');
      drawSteelPart(() => {
        ctx.moveTo(-10, 8); ctx.quadraticCurveTo(-8, 26, 10, 26); ctx.quadraticCurveTo(22, 26, 22, 8);
      }, '#151920');
      // Compact rounded snub-nose slide with beavertail curve
      paintSkinnedShape(ctx, skin, -58, -22, 114, 34, shimmer, () => {
        ctx.moveTo(-48, -20); ctx.lineTo(44, -20);
        ctx.quadraticCurveTo(54, -20, 54, -10);
        ctx.lineTo(52, 2); ctx.lineTo(32, 9);
        ctx.lineTo(-42, 9); ctx.quadraticCurveTo(-58, 4, -56, -4);
        ctx.quadraticCurveTo(-54, -18, -48, -20);
      });
      ctx.fillStyle = '#0f1216'; ctx.fillRect(-4, -17, 18, 7);
      for (let sx = -40; sx < -22; sx += 5) {
        ctx.fillRect(sx, -16, 2, 13);
      }
    } else {
      // Glock-18: Iconic boxy Austrian polymer pistol with flared mag base & diagonal serrations
      drawSteelPart(() => {
        ctx.moveTo(-48, 8); ctx.lineTo(-64, 54); ctx.lineTo(-28, 56); ctx.lineTo(-14, 8);
      }, '#22272f');
      // Flared baseplate
      drawSteelPart(() => { ctx.rect(-68, 52, 42, 6); }, '#14181f');
      drawSteelPart(() => {
        ctx.moveTo(-14, 8); ctx.lineTo(-12, 26); ctx.lineTo(20, 26); ctx.lineTo(22, 8);
      }, '#181c22');
      // Classic squared flat-top Glock slide
      paintSkinnedShape(ctx, skin, -60, -22, 126, 34, shimmer, () => {
        ctx.moveTo(-56, -21); ctx.lineTo(62, -21); ctx.lineTo(62, 6);
        ctx.lineTo(26, 9); ctx.lineTo(-56, 9);
      });
      ctx.fillStyle = '#0f1216'; ctx.fillRect(-8, -18, 22, 8);
      ctx.strokeStyle = 'rgba(0,0,0,0.52)';
      ctx.lineWidth = 1.6;
      for (let sx = -48; sx < -24; sx += 5) {
        ctx.beginPath(); ctx.moveTo(sx, -18); ctx.lineTo(sx - 3, 0); ctx.stroke();
      }
    }
  }

  // Draw CS2-style front-facing Tactical Operator holding the previewed weapon/knife & skin!
  function drawFrontOperator(ctx, cx, cy, sc, isCT, itemId, skinObj, isKnife, shimmer) {
    const rar = RARITIES[skinObj.rarity] || RARITIES.milspec;
    const breath = Math.sin(shimmer * 2.1) * 1.4;
    ctx.save();
    ctx.translate(cx, cy + breath);
    ctx.scale(sc, sc);

    // Subtle rim glow behind operator shoulders matched to equipped skin rarity!
    const rim = ctx.createRadialGradient(0, -18, 10, 0, -10, 68);
    rim.addColorStop(0, `${rar.color}55`);
    rim.addColorStop(0.55, `${rar.color}16`);
    rim.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = rim;
    ctx.beginPath();
    ctx.arc(0, -14, 68, 0, Math.PI * 2);
    ctx.fill();

    // Soft tactical pedestal shadow
    ctx.fillStyle = 'rgba(0,0,0,0.48)';
    ctx.beginPath();
    ctx.ellipse(0, 62, 38, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    // Upper legs / combat pants
    const pantCol = isCT ? '#1b2838' : '#3d3428';
    ctx.fillStyle = pantCol;
    ctx.strokeStyle = '#090c12';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(-22, 30, 19, 34, 6);
    ctx.roundRect(3, 30, 19, 34, 6);
    ctx.fill();
    ctx.stroke();

    // Radio antenna peeking behind CT left shoulder
    if (isCT) {
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(-24, -18); ctx.lineTo(-27, -46);
      ctx.stroke();
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath(); ctx.arc(-27, -46, 2, 0, Math.PI * 2); ctx.fill();
    }

    // Arms (behind torso edges)
    const sleeveGrad = ctx.createLinearGradient(-42, -16, 42, 16);
    sleeveGrad.addColorStop(0, isCT ? '#1f3652' : '#5e4b34');
    sleeveGrad.addColorStop(0.5, isCT ? '#16273c' : '#4a3a27');
    sleeveGrad.addColorStop(1, isCT ? '#1f3652' : '#5e4b34');
    ctx.fillStyle = sleeveGrad;
    ctx.beginPath();
    ctx.roundRect(-39, -18, 16, 42, 7);
    ctx.roundRect(23, -18, 16, 42, 7);
    ctx.fill();
    ctx.stroke();

    // Team shoulder stripes
    ctx.fillStyle = isCT ? '#38bdf8' : '#f59e0b';
    ctx.fillRect(-38, -8, 14, 3.2);
    ctx.fillRect(24, -8, 14, 3.2);

    // Torso / Ballistic Vest (shaded gradient)
    const vestGrad = ctx.createLinearGradient(-26, -24, 26, 32);
    vestGrad.addColorStop(0, isCT ? '#27466b' : '#735634');
    vestGrad.addColorStop(0.55, isCT ? '#162940' : '#4b3822');
    vestGrad.addColorStop(1, isCT ? '#0f1c2d' : '#2e2214');
    ctx.fillStyle = vestGrad;
    ctx.beginPath();
    ctx.moveTo(-26, -22);
    ctx.quadraticCurveTo(0, -28, 26, -22);
    ctx.lineTo(29, 28);
    ctx.quadraticCurveTo(0, 35, -29, 28);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Chest armor plate & MOLLE pouches
    ctx.fillStyle = isCT ? '#112031' : '#352718';
    ctx.beginPath();
    ctx.roundRect(-18, -14, 36, 32, 4);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = isCT ? '#1e3a5f' : '#574128';
    for (let px = -14; px <= 6; px += 10) {
      ctx.beginPath(); ctx.roundRect(px, 6, 8, 11, 1.5); ctx.fill();
    }
    // Tactical belt + buckle
    ctx.fillStyle = '#0f1318';
    ctx.fillRect(-26, 26, 52, 7);
    ctx.fillStyle = '#64748b';
    ctx.fillRect(-5, 27, 10, 5);

    // Neck / Collar / T Shemagh Scarf
    ctx.fillStyle = isCT ? '#0f172a' : '#b45309';
    ctx.beginPath();
    ctx.ellipse(0, -25, 13, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    if (!isCT) {
      ctx.strokeStyle = '#fde68a';
      ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.moveTo(-10, -24); ctx.lineTo(10, -22); ctx.stroke();
    }

    // Head + Balaclava / Face
    ctx.fillStyle = isCT ? '#111827' : '#d6a47e';
    ctx.beginPath();
    ctx.arc(0, -40, 14.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#090c10';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    if (isCT) {
      // CT Headset ear cups
      ctx.fillStyle = '#1f2937';
      ctx.fillRect(-17.5, -45, 4.5, 10);
      ctx.fillRect(13, -45, 4.5, 10);
      // Sculpted Kevlar Helmet + NVG mount
      const hGrad = ctx.createRadialGradient(-4, -50, 2, 0, -44, 20);
      hGrad.addColorStop(0, '#60a5fa');
      hGrad.addColorStop(0.55, '#2563eb');
      hGrad.addColorStop(1, '#1e3a8a');
      ctx.fillStyle = hGrad;
      ctx.beginPath();
      ctx.arc(0, -43, 15.8, Math.PI * 0.96, Math.PI * 2.04);
      ctx.quadraticCurveTo(0, -37, -15.8, -42);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // NVG bracket on forehead
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-4, -53, 8, 6);
      // Dual reflective blue tactical goggles
      ctx.fillStyle = '#0f172a';
      ctx.beginPath(); ctx.roundRect(-11.5, -43, 23, 8.5, 3); ctx.fill();
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath(); ctx.roundRect(-9.5, -41.2, 8.2, 5, 1.5); ctx.fill();
      ctx.beginPath(); ctx.roundRect(1.3, -41.2, 8.2, 5, 1.5); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.65)';
      ctx.fillRect(-8.5, -40.5, 3.2, 1.6);
      ctx.fillRect(2.3, -40.5, 3.2, 1.6);
    } else {
      // T Bandana / Desert cap + sunglasses + beard shadow
      ctx.fillStyle = '#3b2414';
      ctx.beginPath(); ctx.arc(0, -36, 13.8, 0.15, Math.PI - 0.15); ctx.fill();
      ctx.fillStyle = '#b45309';
      ctx.beginPath();
      ctx.arc(0, -43.5, 15, Math.PI, Math.PI * 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(-14.5, -45, 29, 3.6);
      // Dark tactical aviator sunglasses
      ctx.fillStyle = '#090c10';
      ctx.beginPath(); ctx.roundRect(-10.8, -42.5, 9.2, 5.8, 2); ctx.fill();
      ctx.beginPath(); ctx.roundRect(1.6, -42.5, 9.2, 5.8, 2); ctx.fill();
      ctx.strokeStyle = 'rgba(251,191,36,0.55)'; ctx.lineWidth = 0.9;
      ctx.beginPath(); ctx.moveTo(-9, -41); ctx.lineTo(-4, -41); ctx.moveTo(3.4, -41); ctx.lineTo(8.4, -41); ctx.stroke();
    }

    // Held Weapon / Knife diagonally across the operator's chest with the EQUIPPED SKIN!
    ctx.save();
    ctx.translate(2, 4);
    ctx.rotate(-0.22);
    if (isKnife) {
      ctx.translate(-22, -4);
      drawKnifeModel(ctx, skinObj, 1.9, shimmer);
    } else {
      ctx.scale(0.32, 0.32);
      drawRealisticWeapon(ctx, itemId, skinObj, shimmer);
    }
    ctx.restore();

    // Front gloved hands gripping the weapon!
    const gloveCol = skinObj && skinObj.id !== 'default'
      ? (skinObj.accent || (isCT ? '#334155' : '#4a3723'))
      : (isCT ? '#334155' : '#4a3723');
    ctx.fillStyle = gloveCol;
    ctx.strokeStyle = '#090c10';
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(-14, 10, 6.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(15, 2, 5.8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    ctx.restore();
  }

  // Draw large polished CS2 Loadout showcase: front-facing operator + big realistic weapon/knife preview!
  function renderPreview(canvas, itemId, skinObj, isKnife, shimmer = 0, isCT = true) {
    const ctx = canvas.getContext('2d');
    const w = canvas.width, h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    // Rich dark studio spotlight colored by rarity
    const rar = RARITIES[skinObj.rarity] || RARITIES.milspec;
    const bg = ctx.createRadialGradient(w * 0.58, h / 2 + 4, 16, w / 2, h / 2, w * 0.65);
    bg.addColorStop(0, `${rar.color}42`);
    bg.addColorStop(0.5, 'rgba(18, 24, 34, 0.94)');
    bg.addColorStop(1, 'rgba(8, 11, 16, 0.99)');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Subtle studio floor perspective grid
    ctx.strokeStyle = 'rgba(255,255,255,0.045)';
    ctx.lineWidth = 1;
    const floorY = h - 22;
    ctx.beginPath();
    ctx.moveTo(0, floorY); ctx.lineTo(w, floorY);
    for (let gx = 0; gx <= w; gx += 48) {
      ctx.moveTo(gx, floorY); ctx.lineTo(gx + (gx - w / 2) * 0.25, h);
    }
    ctx.stroke();

    // Left: CS2-style front-facing Operator holding the weapon/knife & equipped skin!
    const opScale = h >= 170 ? 1.15 : 0.78;
    const opX = Math.max(58, w * 0.17);
    const opY = h * 0.56;
    drawFrontOperator(ctx, opX, opY, opScale, isCT, itemId, skinObj, isKnife, shimmer);

    // Right: Crisp divider + huge studio weapon/knife close-up
    const divX = w * 0.31;
    ctx.strokeStyle = 'rgba(255,255,255,0.08)';
    ctx.beginPath(); ctx.moveTo(divX, 14); ctx.lineTo(divX, h - 18); ctx.stroke();

    const wpnCenterX = w * 0.66;
    const wpnCenterY = h * 0.5;
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.beginPath();
    ctx.ellipse(wpnCenterX, h - 18, Math.min(w * 0.27, isKnife ? 92 : 122), 7, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    if (isKnife) {
      const kScale = h >= 170 ? 4.4 : 2.9;
      ctx.translate(wpnCenterX - 68 * (kScale / 4.4), wpnCenterY + 6);
      ctx.rotate(-0.14);
      drawKnifeModel(ctx, skinObj, kScale, shimmer);
    } else {
      const gScale = h >= 170 ? 0.88 : 0.7;
      ctx.translate(wpnCenterX - 6, wpnCenterY + 2);
      ctx.rotate(-0.04);
      ctx.scale(gScale, gScale);
      drawRealisticWeapon(ctx, itemId, skinObj, shimmer);
    }
    ctx.restore();

    // Rarity bottom bar
    ctx.fillStyle = rar.color;
    ctx.fillRect(0, h - 4, w, 4);
  }

  function isUnlocked(skinObj, totalKills) {
    return (totalKills || 0) >= (skinObj?.reqKills || 0);
  }

  function getNewlyUnlocked(prevKills, newKills) {
    const out = [];
    for (const s of WEAPON_SKINS) {
      if (s.reqKills > prevKills && s.reqKills <= newKills) out.push({ kind: 'weapon', item: s });
    }
    for (const k of KNIFE_SKINS) {
      if (k.reqKills > prevKills && k.reqKills <= newKills) out.push({ kind: 'knife', item: k });
    }
    return out;
  }

  // Draw unmistakable top-down CS2 weapon silhouette & equipped skin RIGHT in the player's hands!
  function drawWeaponInHand(ctx, id, skin, shimmer = 0, isCT = true) {
    ctx.save();
    // Push gun slightly forward & scale boldly so weapon + skin are super visible even zoomed out!
    const isCustom = skin && skin.id !== 'default';
    ctx.translate(4.5, 0);
    if (isCustom) ctx.scale(1.52, 1.56);
    else ctx.scale(1.32, 1.32);

    const glove = isCustom ? (skin.accent || (skin.stops && skin.stops[0]) || (isCT ? '#3b4a5e' : '#5e4630')) : (isCT ? '#3b4a5e' : '#5e4630');
    const rar = RARITIES[skin.rarity] || RARITIES.milspec;

    // Bright vivid rarity halo under custom skins (animated rainbow glow on Mythic!)
    if (isCustom) {
      ctx.save();
      const glowCol = skin.style === 'cosmic' ? `hsl(${(shimmer * 120) % 360}, 95%, 64%)` : rar.color;
      ctx.shadowColor = glowCol;
      ctx.shadowBlur = skin.style === 'cosmic' ? 22 : 17;
      ctx.fillStyle = skin.style === 'cosmic' ? `hsla(${(shimmer * 120) % 360}, 95%, 62%, 0.48)` : `${rar.color}58`;
      ctx.beginPath();
      ctx.ellipse(21, 0, 19, 9.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    const drawGlove = (gx, gy, r = 3.6) => {
      ctx.fillStyle = glove;
      ctx.beginPath();
      ctx.arc(gx, gy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#0f1216';
      ctx.lineWidth = 1.1;
      ctx.stroke();
    };

    if (id === 'dualies') {
      // TWO side-by-side Berettas in BOTH hands!
      drawWeaponBody(ctx, 10, -11.5, 16, 5.2, skin, shimmer);
      drawWeaponBody(ctx, 10, 6.3, 16, 5.2, skin, shimmer);
      drawGlove(12, -9, 3.3);
      drawGlove(12, 9, 3.3);
    } else if (id === 'usp') {
      // USP-S: crisp pistol body + long matte cylindrical suppressor extending forward!
      ctx.fillStyle = '#1b212a';
      ctx.fillRect(21, -2.5, 14, 5);
      ctx.strokeStyle = '#090c10'; ctx.lineWidth = 1; ctx.strokeRect(21, -2.5, 14, 5);
      drawWeaponBody(ctx, 8, -3.5, 14.5, 7, skin, shimmer);
      drawGlove(11, -3.2, 3.2); drawGlove(11, 3.2, 3.2);
    } else if (id === 'tec9') {
      // Tec-9: boxy receiver + perforated barrel shroud + visible side mag
      ctx.fillStyle = '#252b34';
      ctx.fillRect(14, 2.5, 6, 5);
      ctx.fillStyle = '#1f252e';
      ctx.fillRect(22, -2.6, 10, 5.2);
      drawWeaponBody(ctx, 8, -3.8, 15, 7.6, skin, shimmer);
      drawGlove(10, 0, 3.4);
    } else if (id === 'zeus') {
      // Zeus x27: chunky top-down stun gun with twin glowing electric prongs!
      drawWeaponBody(ctx, 8, -5.0, 17, 10.0, skin, shimmer);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(24, -3.6, 5.5, 1.8);
      ctx.fillRect(24, 1.8, 5.5, 1.8);
      ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(29, -2.7); ctx.lineTo(31, 0); ctx.lineTo(29, 2.7); ctx.stroke();
      drawGlove(10, -4.0, 3.2); drawGlove(10, 4.0, 3.2);
    } else if (id === 'deagle') {
      // Desert Eagle: chunky heavy wide slide!
      drawWeaponBody(ctx, 8, -4.4, 21, 8.8, skin, shimmer);
      ctx.fillStyle = '#0f1216'; ctx.fillRect(16, -2.2, 6, 4.4);
      drawGlove(10, -3.6, 3.4); drawGlove(10, 3.6, 3.4);
    } else if (id === 'glock') {
      // Glock-18: compact squared flat-top black polymer slide
      drawWeaponBody(ctx, 8, -3.5, 16.5, 7.0, skin, shimmer);
      ctx.fillStyle = '#0f1216'; ctx.fillRect(10, -2.5, 4, 5);
      drawGlove(10.5, -3.2, 3.1); drawGlove(10.5, 3.2, 3.1);
    } else if (id === 'p250') {
      // P250: stubby compact rounded pistol
      drawWeaponBody(ctx, 8, -3.4, 14.5, 6.8, skin, shimmer);
      drawGlove(10, -3.0, 3.0); drawGlove(10, 3.0, 3.0);
    } else if (id === 'fiveseven') {
      // Five-SeveN: longer sleek wedge pistol with extended muzzle rail
      drawWeaponBody(ctx, 8, -3.6, 20.0, 7.2, skin, shimmer);
      ctx.fillStyle = '#38bdf8'; ctx.fillRect(25, -1.6, 2, 3.2);
      drawGlove(10.5, -3.2, 3.1); drawGlove(10.5, 3.2, 3.1);
    } else if (id === 'awp') {
      // AWP: HEAVY chunky sniper barrel + oversized muzzle brake + big blue-lens scope!
      ctx.fillStyle = '#181e26';
      ctx.fillRect(25, -2.8, 25, 5.6);
      ctx.fillRect(46, -4.4, 6, 8.8);
      drawWeaponBody(ctx, 3, -5.2, 24, 10.4, skin, shimmer);
      ctx.fillStyle = '#0e1319'; ctx.fillRect(11, -3.8, 15, 7.6);
      ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 1; ctx.strokeRect(23, -3.0, 2.8, 6);
      drawGlove(9, 5.2, 3.3); drawGlove(19, -5.0, 3.2);
    } else if (id === 'ssg08') {
      // SSG 08 Scout: ultra-slim long barrel + compact optic (NO chunky brake!)
      ctx.fillStyle = '#222831';
      ctx.fillRect(24, -1.5, 22, 3.0);
      drawWeaponBody(ctx, 4, -3.6, 21, 7.2, skin, shimmer);
      ctx.fillStyle = '#11161d'; ctx.fillRect(13, -2.2, 10, 4.4);
      drawGlove(9, 4.0, 3.1); drawGlove(18, -4.0, 3.0);
    } else if (id === 'm4a1s') {
      // M4A1-S: rifle body + long matte cylindrical suppressor!
      ctx.fillStyle = '#191e26';
      ctx.fillRect(30, -2.6, 16, 5.2);
      ctx.strokeStyle = '#090c10'; ctx.lineWidth = 1; ctx.strokeRect(30, -2.6, 16, 5.2);
      drawWeaponBody(ctx, 4, -4.2, 27, 8.4, skin, shimmer);
      drawGlove(9, 4.6, 3.2); drawGlove(20, -4.4, 3.1);
    } else if (id === 'm4a4') {
      // M4A4: open railed barrel + birdcage muzzle brake + curved mag!
      ctx.fillStyle = '#1a1f27'; ctx.fillRect(30, -2.0, 10, 4.0);
      ctx.fillRect(38, -2.8, 4, 5.6);
      ctx.fillStyle = '#252b34'; ctx.fillRect(16, 3.8, 6, 4.6);
      drawWeaponBody(ctx, 4, -4.5, 27, 9.0, skin, shimmer);
      drawGlove(9, 4.6, 3.2); drawGlove(20, -4.4, 3.1);
    } else if (id === 'ak47') {
      // AK-47: wood forend/stock accents + long slant brake + big curved banana mag!
      ctx.fillStyle = '#1c2128'; ctx.fillRect(31, -2.2, 12, 4.4);
      ctx.fillStyle = '#252a32'; ctx.fillRect(16, 4.0, 7.5, 5.8);
      drawWeaponBody(ctx, 4, -4.4, 28, 8.8, skin, shimmer);
      if (!isCustom) { ctx.fillStyle = '#7c4a24'; ctx.fillRect(21, -4.0, 9, 8.0); }
      drawGlove(9, 4.6, 3.2); drawGlove(21, -4.4, 3.1);
    } else if (id === 'galil') {
      // Galil AR: compact skeleton stock + straight steel 35-rd mag
      ctx.fillStyle = '#1c2128'; ctx.fillRect(28, -1.9, 9, 3.8);
      ctx.fillStyle = '#334155'; ctx.fillRect(16, 3.6, 5.5, 5.2);
      drawWeaponBody(ctx, 6, -4.0, 23, 8.0, skin, shimmer);
      drawGlove(10, 4.2, 3.1); drawGlove(20, -4.2, 3.1);
    } else if (id === 'p90') {
      // P90: chunky compact bullpup + translucent top mag
      drawWeaponBody(ctx, 6, -5.2, 23, 10.4, skin, shimmer);
      ctx.fillStyle = 'rgba(148,163,184,0.6)';
      ctx.fillRect(9, -2.6, 14, 5.2);
      drawGlove(10, 5.2, 3.1); drawGlove(19, -5.2, 3.1);
    } else if (id === 'negev') {
      // Negev LMG: bulky heavy chassis + big box ammo drum on the side!
      ctx.fillStyle = '#283038'; ctx.fillRect(13, 4.5, 12, 8.0);
      ctx.fillStyle = '#1b2028'; ctx.fillRect(33, -2.4, 12, 4.8);
      drawWeaponBody(ctx, 4, -5.2, 30, 10.4, skin, shimmer);
      drawGlove(9, 5.2, 3.3); drawGlove(22, -5.2, 3.3);
    } else if (id === 'nova') {
      // Nova: long slim pump shotgun with unmistakable warm wood forend!
      ctx.fillStyle = '#7c4a24'; ctx.fillRect(20, -4.9, 11, 9.8);
      drawWeaponBody(ctx, 4, -3.6, 32, 7.2, skin, shimmer);
      drawGlove(9, 4.0, 3.2); drawGlove(25, -4.4, 3.2);
    } else if (id === 'xm1014') {
      // XM1014: chunky black tactical auto-shotgun with thick heat shield!
      ctx.fillStyle = '#1e242c'; ctx.fillRect(22, -5.2, 13, 10.4);
      ctx.fillStyle = '#11161d'; ctx.fillRect(10, -2.2, 14, 4.4);
      drawWeaponBody(ctx, 4, -4.4, 29, 8.8, skin, shimmer);
      drawGlove(9, 4.6, 3.2); drawGlove(25, -4.6, 3.2);
    } else if (id === 'aug') {
      // AUG: bullpup with rear mag + forward grip + high optic!
      ctx.fillStyle = '#1a1f27'; ctx.fillRect(30, -2.0, 10, 4.0);
      drawWeaponBody(ctx, 4, -4.4, 27, 8.8, skin, shimmer);
      ctx.fillStyle = '#11161d'; ctx.fillRect(12, -2.8, 10, 5.6);
      ctx.fillStyle = '#334155'; ctx.fillRect(7, 4.2, 5, 4.2);
      drawGlove(9, 4.6, 3.2); drawGlove(22, -4.4, 3.1);
    } else if (id === 'sg553') {
      // SG 553: long sniper-like assault rifle + angled ACOG optic + front curved mag
      ctx.fillStyle = '#1a1f27'; ctx.fillRect(30, -2.0, 10, 4.0);
      ctx.fillStyle = '#252b34'; ctx.fillRect(18, 3.8, 6, 4.6);
      drawWeaponBody(ctx, 4, -4.4, 27, 8.8, skin, shimmer);
      ctx.fillStyle = '#0f172a'; ctx.fillRect(11, -3.2, 9, 6.4);
      ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 0.8; ctx.strokeRect(11, -3.2, 9, 6.4);
      drawGlove(9, 4.6, 3.2); drawGlove(21, -4.4, 3.1);
    } else if (id === 'famas') {
      // FAMAS: bullpup with wide top carry handle spine!
      ctx.fillStyle = '#1a1f27'; ctx.fillRect(28, -2.0, 9, 4.0);
      drawWeaponBody(ctx, 4, -4.6, 25, 9.2, skin, shimmer);
      ctx.fillStyle = '#0c1016'; ctx.fillRect(9, -1.8, 16, 3.6);
      drawGlove(10, 4.8, 3.2); drawGlove(21, -4.4, 3.1);
    } else if (id === 'mp9') {
      // MP9: ultra-compact Swiss SMG + forward grip
      ctx.fillStyle = '#1e242c'; ctx.fillRect(23, -1.8, 6, 3.6);
      drawWeaponBody(ctx, 7, -3.8, 18, 7.6, skin, shimmer);
      drawGlove(10, 4.0, 3.0); drawGlove(20, -3.8, 3.0);
    } else if (id === 'mp7') {
      // MP7: chunky tactical HK SMG with longer rail body
      ctx.fillStyle = '#1e242c'; ctx.fillRect(27, -2.0, 7, 4.0);
      ctx.fillStyle = '#252b34'; ctx.fillRect(14, 3.6, 5, 4.4);
      drawWeaponBody(ctx, 5, -4.2, 23, 8.4, skin, shimmer);
      drawGlove(10, 4.4, 3.1); drawGlove(20, -4.2, 3.0);
    } else {
      // MAC-10: tiny stubby boxy brick SMG + long sticking-out side mag!
      ctx.fillStyle = '#20262e'; ctx.fillRect(13, 3.6, 4.5, 6.2);
      drawWeaponBody(ctx, 8, -4.4, 15, 8.8, skin, shimmer);
      drawGlove(10, 4.2, 3.0); drawGlove(17, -4.2, 3.0);
    }

    ctx.restore();
  }

  function renderMiniWeaponIcon(canvas, wpnId, skinObj) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width, h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    if ('filter' in ctx) ctx.filter = 'brightness(1.42) contrast(1.18)';
    ctx.translate(w / 2, h / 2 + 1);
    const scale = (wpnId === 'awp' || wpnId === 'ssg08' || wpnId === 'negev') ? 0.255
      : (wpnId === 'ak47' || wpnId === 'm4a4' || wpnId === 'm4a1s' || wpnId === 'aug' || wpnId === 'sg553' || wpnId === 'famas' || wpnId === 'galil' || wpnId === 'nova' || wpnId === 'xm1014') ? 0.285
      : 0.34;
    ctx.scale(scale, scale);
    drawRealisticWeapon(ctx, wpnId, skinObj || WEAPON_SKINS[0], 0);
    ctx.restore();
  }

  window.CSSkins = {
    RARITIES,
    WEAPON_SKINS,
    KNIFE_SKINS,
    getWeaponSkin,
    getKnifeSkin,
    isUnlocked,
    getNewlyUnlocked,
    drawWeaponBody,
    drawWeaponInHand,
    drawKnifeModel,
    drawRealisticWeapon,
    renderMiniWeaponIcon,
    renderPreview,
  };
})();
