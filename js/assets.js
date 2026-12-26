// Sprite Asset Loader & Helper for CS2D (transparent PNGs extracted from user-provided sprite sheets)
(function () {
  const ASSET_LIST = {
    // CT Operators (4-way + dead + defuse)
    ct_rifle_down:  'assets/ct_rifle_down.png',
    ct_rifle_up:    'assets/ct_rifle_up.png',
    ct_rifle_side:  'assets/ct_rifle_side.png',
    ct_pistol_down: 'assets/ct_pistol_down.png',
    ct_pistol_up:   'assets/ct_pistol_up.png',
    ct_pistol_side: 'assets/ct_pistol_side.png',
    ct_dead:        'assets/ct_dead.png',
    ct_defuse:      'assets/ct_defuse.png',

    // T Operators (4-way + dead + knife)
    t_rifle_down:   'assets/t_rifle_down.png',
    t_rifle_up:     'assets/t_rifle_up.png',
    t_rifle_side:   'assets/t_rifle_side.png',
    t_pistol_down:  'assets/t_pistol_down.png',
    t_pistol_up:    'assets/t_pistol_up.png',
    t_pistol_side:  'assets/t_pistol_side.png',
    t_knife_side:   'assets/t_knife_side.png',
    t_dead:         'assets/t_dead.png',

    // Weapons & Equipment Icons (Buy Menu, HUD, Ground C4, Projectiles)
    wpn_ak47:       'assets/wpn_ak47.png',
    wpn_m4:         'assets/wpn_m4.png',
    wpn_awp:        'assets/wpn_awp.png',
    wpn_deagle:     'assets/wpn_deagle.png',
    wpn_pistol:     'assets/wpn_pistol.png',
    wpn_smg:        'assets/wpn_smg.png',
    wpn_shotgun:    'assets/wpn_shotgun.png',
    wpn_knife:      'assets/wpn_knife.png',
    bomb_c4:        'assets/bomb_c4.png',
    nade_he:        'assets/nade_he.png',
    nade_flash:     'assets/nade_flash.png',
    nade_smoke:     'assets/nade_smoke.png',
    gear_armor:     'assets/gear_armor.png',
    gear_kit:       'assets/gear_kit.png',

    // Props & Crates
    crate_wood:     'assets/crate_wood.png',
    crate_wood2:    'assets/crate_wood2.png',
    crate_ammo:     'assets/crate_ammo.png',
    barrel_red:     'assets/barrel_red.png',
    barrel_blue:    'assets/barrel_blue.png',
    sandbags:       'assets/sandbags.png',
    barrier:        'assets/barrier.png',
    tires:          'assets/tires.png',
    cardboard:      'assets/cardboard.png',

    // Muzzle flash FX
    fx_muzzle1:     'assets/fx_muzzle1.png',
    fx_muzzle2:     'assets/fx_muzzle2.png',

    // Textured Floor Tiles
    tile_asphalt:   'assets/tile_asphalt.png',
    tile_concrete:  'assets/tile_concrete.png',
    tile_metal:     'assets/tile_metal.png',
    tile_stone:     'assets/tile_stone.png',
    tile_dirt:      'assets/tile_dirt.png',
    tile_hazard:    'assets/tile_hazard.png',
  };

  const imgs = {};
  const loaded = {};
  const listeners = [];
  let loadedCount = 0;
  let errorCount = 0;
  const totalCount = Object.keys(ASSET_LIST).length;
  let readyFired = false;

  function notify() {
    if (readyFired) return;
    if (loadedCount + errorCount >= totalCount) {
      readyFired = true;
      for (const fn of listeners) {
        try { fn(); } catch (_) {}
      }
      listeners.length = 0;
    }
  }

  for (const [key, src] of Object.entries(ASSET_LIST)) {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      loaded[key] = true;
      loadedCount++;
      notify();
    };
    img.onerror = () => {
      loaded[key] = false;
      errorCount++;
      notify();
    };
    img.src = src;
    imgs[key] = img;
  }

  function get(key) {
    return loaded[key] ? imgs[key] : null;
  }

  function isReady() {
    return readyFired;
  }

  function onLoad(fn) {
    if (readyFired) {
      try { fn(); } catch (_) {}
    } else {
      listeners.push(fn);
    }
  }

  function getWeaponSpriteKey(wpnId) {
    if (!wpnId) return null;
    if (wpnId === 'ak47' || wpnId === 'galil' || wpnId === 'sg553') return 'wpn_ak47';
    if (wpnId === 'm4a4' || wpnId === 'm4a1s' || wpnId === 'famas' || wpnId === 'aug') return 'wpn_m4';
    if (wpnId === 'awp' || wpnId === 'ssg08') return 'wpn_awp';
    if (wpnId === 'deagle') return 'wpn_deagle';
    if (wpnId === 'glock' || wpnId === 'usps' || wpnId === 'p250' || wpnId === 'dualies' || wpnId === 'fiveseven' || wpnId === 'tec9') return 'wpn_pistol';
    if (wpnId === 'mp9' || wpnId === 'mp7' || wpnId === 'mac10' || wpnId === 'p90' || wpnId === 'negev') return 'wpn_smg';
    if (wpnId === 'nova' || wpnId === 'xm1014') return 'wpn_shotgun';
    if (wpnId === 'knife') return 'wpn_knife';
    return null;
  }

  function getWeaponIconSrc(id, kind) {
    if (kind === 'gear') {
      if (id === 'kit') return loaded.gear_kit ? ASSET_LIST.gear_kit : null;
      return loaded.gear_armor ? ASSET_LIST.gear_armor : null;
    }
    if (kind === 'nade') {
      const k = id === 'he' ? 'nade_he' : (id === 'flash' ? 'nade_flash' : (id === 'smoke' ? 'nade_smoke' : null));
      return k && loaded[k] ? ASSET_LIST[k] : null;
    }
    const k = getWeaponSpriteKey(id);
    return k && loaded[k] ? ASSET_LIST[k] : null;
  }

  // Pick crisp 4-way sprite + horizontal flip for top-down 3/4 character rendering
  function getCharFrame(team, wpnCategory, angle, isDefusing) {
    const prefix = team === 'CT' ? 'ct_' : 't_';
    if (isDefusing && team === 'CT' && loaded.ct_defuse) {
      return { img: imgs.ct_defuse, flipX: Math.cos(angle) < 0, dir: 'side' };
    }
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const isKnife = wpnCategory === 'melee';
    const isPistol = wpnCategory === 'pistol';

    if (Math.abs(cos) >= Math.abs(sin) * 0.72) {
      // Side view (right by default, flip for left!)
      let key = isKnife && team === 'T' ? 't_knife_side' : (isPistol ? `${prefix}pistol_side` : `${prefix}rifle_side`);
      const img = get(key) || get(`${prefix}rifle_side`);
      return img ? { img, flipX: cos < 0, dir: 'side' } : null;
    }
    if (sin < 0) {
      const key = isPistol ? `${prefix}pistol_up` : `${prefix}rifle_up`;
      const img = get(key) || get(`${prefix}rifle_up`);
      return img ? { img, flipX: false, dir: 'up' } : null;
    }
    const key = isPistol ? `${prefix}pistol_down` : `${prefix}rifle_down`;
    const img = get(key) || get(`${prefix}rifle_down`);
    return img ? { img, flipX: false, dir: 'down' } : null;
  }

  window.CSAssets = {
    get,
    isReady,
    onLoad,
    getWeaponSpriteKey,
    getWeaponIconSrc,
    getCharFrame,
    ASSET_LIST,
  };
})();
