// CS2D — Dust II Tactical Simulation Game Engine
(function () {
  const MapData = window.Dust2Map;
  const { WEAPONS, UTILITY, getBuyColumns } = window.CSWeapons;
  const Skins = window.CSSkins;
  const Audio = window.CSAudio;
  const BotAI = window.CSBotAI;

  const PLAYER_R = 14;
  const WIN_ROUNDS = 7;
  const HALF_ROUND = 6;
  const BUY_FREEZE_TIME = 7;
  const BUY_WINDOW_TIME = 18;
  const ROUND_TIME = 115;
  const DM_TIME = 180;
  const DM_KILL_GOAL = 30;
  const DM_RESPAWN_TIME = 2.2;
  const RUSH_TIME = 180;
  const RUSH_RESPAWN_TIME = 2.5;
  const RUSH_TOWER_R = 115;
  const BOMB_TIME = 30;
  const PLANT_TIME = 3.2;
  const DEFUSE_TIME_BASE = 10.0;
  const DEFUSE_TIME_KIT = 5.0;

  // DOM refs
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');
  const radarCanvas = document.getElementById('radarCanvas');
  const rctx = radarCanvas.getContext('2d');

  const flashOverlay = document.getElementById('flashOverlay');
  const damageOverlay = document.getElementById('damageOverlay');
  const menuOverlay = document.getElementById('menuOverlay');
  const hudEl = document.getElementById('hud');
  const buyMenuEl = document.getElementById('buyMenu');
  const buyGridEl = document.getElementById('buyGrid');
  const buyPreviewBarEl = document.getElementById('buyPreviewBar');
  const buyPreviewCanvas = document.getElementById('buyPreviewCanvas');
  let buyHoverWeaponId = null;
  const scoreboardEl = document.getElementById('scoreboard');
  const matchOverEl = document.getElementById('matchOver');

  const ui = {
    ctPips: document.getElementById('ctPips'),
    tPips: document.getElementById('tPips'),
    ctScore: document.getElementById('ctScore'),
    tScore: document.getElementById('tScore'),
    roundTimer: document.getElementById('roundTimer'),
    phaseLabel: document.getElementById('phaseLabel'),
    calloutLabel: document.getElementById('calloutLabel'),
    killfeed: document.getElementById('killfeed'),
    centerBanner: document.getElementById('centerBanner'),
    bannerTitle: document.getElementById('bannerTitle'),
    bannerSub: document.getElementById('bannerSub'),
    buyPrompt: document.getElementById('buyPrompt'),
    buyPromptTime: document.getElementById('buyPromptTime'),
    actionPrompt: document.getElementById('actionPrompt'),
    specBanner: document.getElementById('specBanner'),
    specName: document.getElementById('specName'),
    hpValue: document.getElementById('hpValue'),
    armorValue: document.getElementById('armorValue'),
    armorIcon: document.getElementById('armorIcon'),
    moneyValue: document.getElementById('moneyValue'),
    hpBarFill: document.getElementById('hpBarFill'),
    slotsRow: document.getElementById('slotsRow'),
    weaponName: document.getElementById('weaponName'),
    ammoClip: document.getElementById('ammoClip'),
    ammoReserve: document.getElementById('ammoReserve'),
    buySideLabel: document.getElementById('buySideLabel'),
    buyTimerBadge: document.getElementById('buyTimerBadge'),
    buyMoney: document.getElementById('buyMoney'),
    sbScoreText: document.getElementById('sbScoreText'),
    sbRoundText: document.getElementById('sbRoundText'),
    sbTables: document.getElementById('sbTables'),
    muteBtn: document.getElementById('muteBtn'),
    pauseBtn: document.getElementById('pauseBtn'),
  };

  // Offscreen fog-of-war canvas
  const fogCanvas = document.createElement('canvas');
  const fogCtx = fogCanvas.getContext('2d');

  // Game State
  let mode = 'menu'; // 'menu' | 'playing' | 'match_over'
  let gameMode = 'comp'; // 'comp' | 'rush' | '2v2' | '1v1' | 'dm' | 'practice'
  let chosenSide = 'CT';
  let difficulty = 'normal';
  let rushTower = null;

  // Live Express Train Hazard on DE_TRAIN (blasts across y=645..735 every 10s!)
  const TRAIN_INTERVAL = 10.0;
  const TRAIN_WARN_TIME = 3.0;
  const TRAIN_Y = 690;
  const TRAIN_H = 82;
  const TRAIN_LEN = 760;
  const TRAIN_SPEED = 1150;
  let trainState = { timer: TRAIN_INTERVAL, active: false, x: -100, warned: false };
  function resetTrain() {
    trainState = { timer: TRAIN_INTERVAL, active: false, x: -100, warned: false };
  }

  function createRushTower() {
    let tx = MapData.W / 2;
    let ty = MapData.H / 2;
    const isBlocked = (x, y) => MapData.obstacles.some(o =>
      x > o.x - 28 && x < o.x + o.w + 28 && y > o.y - 28 && y < o.y + o.h + 28
    );
    if (isBlocked(tx, ty) && MapData.waypoints && MapData.waypoints.length > 0) {
      let best = MapData.waypoints[0];
      let bestD = Infinity;
      for (const wp of MapData.waypoints) {
        if (isBlocked(wp.x, wp.y)) continue;
        const d = Math.hypot(wp.x - tx, wp.y - ty);
        if (d < bestD) { bestD = d; best = wp; }
      }
      tx = best.x;
      ty = best.y;
    }
    return {
      x: tx,
      y: ty,
      r: RUSH_TOWER_R,
      owner: null, // 'CT' | 'T' | null
      progress: 0, // -100 (T) .. 0 .. +100 (CT)
      contested: false,
      overtime: false,
      ctTime: 0,
      tTime: 0,
      ctIn: 0,
      tIn: 0,
    };
  }

  function getModeConfig(gm = gameMode) {
    if (gm === 'practice') {
      return {
        id: 'practice',
        label: 'PRACTICE',
        title: 'PRACTICE (10 BOTS)',
        teamSize: 1,
        winRounds: 0,
        halfRound: 999,
        roundTime: 99999,
        freezeTime: 0,
        buyWindow: 99999,
        hasBomb: false,
        eloMult: 0,
        matchBadge: 'PRACTICE COMPLETE',
      };
    }
    if (gm === 'rush') {
      return {
        id: 'rush',
        label: '3v3',
        title: 'RUSH 3v3',
        teamSize: 3,
        winRounds: 0,
        halfRound: 999,
        roundTime: RUSH_TIME,
        freezeTime: 0,
        buyWindow: RUSH_TIME,
        hasBomb: false,
        eloMult: 0.7,
        matchBadge: 'RUSH 3v3 COMPLETE',
      };
    }
    if (gm === '2v2') {
      return {
        id: '2v2',
        label: '2v2',
        title: 'WINGMAN 2v2',
        teamSize: 2,
        winRounds: 6,
        halfRound: 5,
        roundTime: 90,
        freezeTime: 5,
        buyWindow: 15,
        hasBomb: true,
        eloMult: 0.75,
        matchBadge: 'WINGMAN 2v2 COMPLETE',
      };
    }
    if (gm === '1v1') {
      return {
        id: '1v1',
        label: '1v1',
        title: 'DUEL 1v1',
        teamSize: 1,
        winRounds: 7,
        halfRound: 6,
        roundTime: 60,
        freezeTime: 4,
        buyWindow: 12,
        hasBomb: false,
        eloMult: 0.6,
        matchBadge: '1v1 DUEL COMPLETE',
      };
    }
    if (gm === 'dm') {
      return {
        id: 'dm',
        label: 'DM',
        title: 'DEATHMATCH',
        teamSize: 5,
        winRounds: 0,
        halfRound: 999,
        roundTime: DM_TIME,
        freezeTime: 0,
        buyWindow: DM_TIME,
        hasBomb: false,
        eloMult: 0,
        matchBadge: 'DEATHMATCH COMPLETE',
      };
    }
    return {
      id: 'comp',
      label: '5v5',
      title: 'COMPETITIVE 5v5',
      teamSize: 5,
      winRounds: WIN_ROUNDS,
      halfRound: HALF_ROUND,
      roundTime: ROUND_TIME,
      freezeTime: BUY_FREEZE_TIME,
      buyWindow: BUY_WINDOW_TIME,
      hasBomb: true,
      eloMult: 1.0,
      matchBadge: 'MATCH COMPLETE',
    };
  }

  let time = 0;
  let roundNum = 1;
  let scores = { CT: 0, T: 0 };
  let lossStreak = { CT: 0, T: 0 };
  let phase = 'live'; // 'buy' | 'live' | 'round_end'
  let phaseTimer = 0;
  let roundTimer = ROUND_TIME;
  let buyWindowTimer = 0;
  let bannerTimer = 0;

  let players = [];
  let myPlayerId = null;
  let specPlayerId = null;
  let bomb = createBombState();
  let bombBeepTimer = 0;
  let lastHeardEnemy = null;
  let teamIntel = { CT: null, T: null };

  const rankingsOverlayEl = document.getElementById('rankingsOverlay');
  const rankingsContentEl = document.getElementById('rankingsContent');
  const skinsOverlayEl = document.getElementById('skinsOverlay');
  const skinsWeaponListEl = document.getElementById('skinsWeaponList');
  const skinsGridEl = document.getElementById('skinsGrid');
  const skinPreviewCanvas = document.getElementById('skinPreviewCanvas');
  const SKINS_KEY = 'cs2d_skins_v2';

  const DEFAULT_LOADOUT = {
    knife: 'knife_default',
    weapons: {},
    favPrimary: null,
    favPistol: null,
  };

  function getSavedTotalKills() {
    try {
      const raw = localStorage.getItem('cs2d_profile_v2');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed.totalKills === 'number') return parsed.totalKills;
      }
    } catch (_) {}
    return 0;
  }

  function loadSkinLoadout() {
    try {
      const raw = localStorage.getItem(SKINS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.weapons) {
          // Ensure saved equipped skins are actually unlocked by current kills (read safely before profile init!)
          const k = getSavedTotalKills();
          if (!Skins.isUnlocked(Skins.getKnifeSkin(parsed.knife), k)) {
            parsed.knife = 'knife_default';
          }
          for (const wid of Object.keys(parsed.weapons)) {
            if (!Skins.isUnlocked(Skins.getWeaponSkin(parsed.weapons[wid]), k)) {
              delete parsed.weapons[wid];
            }
          }
          if (!parsed.favPrimary || !WEAPONS[parsed.favPrimary]) parsed.favPrimary = null;
          if (!parsed.favPistol || !WEAPONS[parsed.favPistol]) parsed.favPistol = null;
          return parsed;
        }
      }
    } catch (_) {}
    return { knife: DEFAULT_LOADOUT.knife, weapons: { ...DEFAULT_LOADOUT.weapons }, favPrimary: null, favPistol: null };
  }

  function saveSkinLoadout() {
    try { localStorage.setItem(SKINS_KEY, JSON.stringify(skinLoadout)); } catch (_) {}
  }

  let skinLoadout = loadSkinLoadout();
  let selectedSkinTarget = 'knife'; // 'knife' or weapon id
  let previewSkinId = null; // lets player inspect locked skins without equipping
  let skinsMenuOpen = false;
  let unlockToastTimer = 0;

  // Persistent local profile / 40-Tier MVP Ranking System
  const PROFILE_KEY = 'cs2d_profile_v2';
  const RANK_TIERS = (() => {
    const groups = [
      { name: 'BRONZE', code: 'B', color: '#cd7f32', step: 1 },
      { name: 'ARGENT', code: 'A', color: '#94a3b8', step: 2 },
      { name: 'OR', code: 'O', color: '#fbbf24', step: 3 },
      { name: 'PLATINE', code: 'P', color: '#38bdf8', step: 4 },
      { name: 'DIAMANT', code: 'D', color: '#818cf8', step: 5 },
      { name: 'ÉLITE', code: 'E', color: '#c084fc', step: 10 },
      { name: 'CHAMPION', code: 'C', color: '#f97316', step: 20 },
      { name: 'UNREAL', code: 'U', color: '#f43f5e', step: 50 },
    ];
    const list = [{ min: 0, max: 0, code: 'UR', name: 'UNRANKED', color: '#64748b' }];
    let cur = 0;
    for (const g of groups) {
      for (let d = 1; d <= 5; d++) {
        cur += g.step;
        list.push({ min: cur, max: cur, code: `${g.code}${d}`, name: `${g.name} ${d}`, color: g.color });
      }
    }
    list.push({ min: 500, max: 1499, code: 'M', name: 'MASTER', color: '#facc15' });
    list.push({ min: 1500, max: 9999, code: 'PRO', name: 'PRO', color: '#22d3ee' });
    list.push({ min: 10000, max: 999999, code: 'HACK', name: 'HACKER', color: '#4ade80' });
    for (let i = 0; i < list.length; i++) {
      list[i].max = i < list.length - 1 ? list[i + 1].min - 1 : 999999;
    }
    return list;
  })();

  function getNextRankTier(mvps) {
    return RANK_TIERS.find(t => t.min > mvps) || null;
  }

  const RANK_MODES = [
    { id: 'comp', label: '5v5' },
    { id: 'rush', label: '3v3 Rush' },
    { id: '2v2', label: '2v2' },
    { id: '1v1', label: '1v1' },
    { id: 'dm', label: 'DM' },
  ];
  let selectedRankMode = 'comp';

  function makeEmptyModeStats() {
    return { mvps: 0, wins: 0, losses: 0, kills: 0, deaths: 0 };
  }

  function getModeStats(gm) {
    if (!profile.modes) profile.modes = {};
    const key = RANK_MODES.some(m => m.id === gm) ? gm : 'comp';
    if (!profile.modes[key]) profile.modes[key] = makeEmptyModeStats();
    return profile.modes[key];
  }

  function loadProfile() {
    try {
      const raw = localStorage.getItem(PROFILE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (typeof parsed.elo === 'number') {
          if (typeof parsed.mvps !== 'number') parsed.mvps = 0;
          if (!parsed.modes) parsed.modes = {};
          for (const m of RANK_MODES) {
            if (!parsed.modes[m.id]) parsed.modes[m.id] = makeEmptyModeStats();
          }
          return parsed;
        }
      }
    } catch (_) {}
    const modes = {};
    for (const m of RANK_MODES) modes[m.id] = makeEmptyModeStats();
    return { elo: 4000, wins: 0, losses: 0, streak: 0, bestAdr: 0, totalKills: 0, totalDeaths: 0, mvps: 0, modes, history: [] };
  }

  function saveProfile(prof) {
    try { localStorage.setItem(PROFILE_KEY, JSON.stringify(prof)); } catch (_) {}
  }

  function getRankTier(mvps) {
    const m = Math.max(0, Number(mvps) || 0);
    return RANK_TIERS.find(t => m >= t.min && m <= t.max) || RANK_TIERS[RANK_TIERS.length - 1];
  }

  let profile = loadProfile();

  let tracers = [];
  let particles = [];
  let decals = [];
  let shells = [];
  let muzzleLights = [];
  let projectiles = []; // flying grenades
  let effects = []; // expanding shockwaves / halos
  let smokes = [];
  let mollies = [];
  let soundRings = []; // radar sound ripples
  let killfeedItems = [];
  let roundWinners = [];
  let roundStats = {}; // per player id damage/kills this round for MVP

  // Camera
  let cam = { x: MapData.W / 2, y: MapData.H / 2, zoom: 1.0, shake: 0 };
  let viewW = window.innerWidth;
  let viewH = window.innerHeight;

  // Input state
  const keys = {};
  let mouse = { x: viewW / 2, y: viewH / 2, down: false, justPressed: false, rightJustPressed: false };
  let buyMenuOpen = false;
  let scoreboardOpen = false;
  let damageFlash = 0;
  let hitmarkerTimer = 0;
  let hitmarkerHeadshot = false;
  let footstepCooldown = 0;

  function createBombState() {
    return {
      x: 755,
      y: 1250,
      carrierId: null,
      planted: false,
      site: null,
      timer: BOMB_TIME,
      exploded: false,
      defuserId: null,
      defuseProgress: 0,
      planterId: null,
      plantProgress: 0,
    };
  }

  function makeWeaponInstance(id) {
    const def = WEAPONS[id];
    return {
      id,
      def,
      clip: def.mag,
      reserve: def.reserve,
    };
  }

  function createPlayer(id, num, name, team, isBot) {
    const p = {
      id,
      num,
      name,
      team,
      isBot,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      angle: team === 'T' ? -Math.PI / 2 : Math.PI / 2,
      hp: 100,
      armor: 0,
      helmet: false,
      hasKit: false,
      hasBomb: false,
      alive: true,
      money: 800,
      kills: 0,
      assists: 0,
      deaths: 0,
      headshots: 0,
      damageDealt: 0,
      plants: 0,
      defuses: 0,
      mvps: 0,
      damagedBy: {},
      primary: null,
      pistol: makeWeaponInstance(team === 'T' ? 'glock' : 'usp'),
      knife: makeWeaponInstance('knife'),
      nades: { smoke: 0, flash: 0, he: 0, molly: 0 },
      activeSlot: 2,
      selectedNade: 'smoke',
      fireTimer: 0,
      reloading: false,
      reloadTimer: 0,
      zeus: makeWeaponInstance('zeus'),
      zeusCooldown: 0,
      scopeLevel: 0,
      elev: 0,
      spread: 0,
      flashTime: 0,
      respawnTimer: 0,
      spawnProtect: 0,
      lastShotTime: -10,
      stepDist: 0,
      spawnPos: { x: 0, y: 0 },
      ai: BotAI.createAIState(),
      equipSlot(slot) {
        if (slot === 1 && this.primary) this.activeSlot = 1;
        else if (slot === 2 && this.pistol) this.activeSlot = 2;
        else if (slot === 3) this.activeSlot = 3;
        else if (slot === 4) {
          const avail = Object.keys(this.nades).filter(k => this.nades[k] > 0);
          if (avail.length > 0) {
            if (this.activeSlot === 4) {
              const idx = avail.indexOf(this.selectedNade);
              this.selectedNade = avail[(idx + 1) % avail.length];
            } else if (!avail.includes(this.selectedNade)) {
              this.selectedNade = avail[0];
            }
            this.activeSlot = 4;
          }
        } else if (slot === 5 && this.hasBomb) {
          this.activeSlot = 5;
        } else if (slot === 6 && this.zeus) {
          this.activeSlot = 6;
        }
        this.reloading = false;
        this.reloadTimer = 0;
        this.scopeLevel = 0;
      },
      giveWeapon(wid, autoEquip = false) {
        const def = WEAPONS[wid];
        if (!def) return;
        const inst = makeWeaponInstance(wid);
        if (def.slot === 1) {
          this.primary = inst;
          if (autoEquip) this.activeSlot = 1;
        } else if (def.slot === 2) {
          this.pistol = inst;
          if (autoEquip && !this.primary) this.activeSlot = 2;
        }
      },
      getActiveWeapon() {
        if (this.activeSlot === 1 && this.primary) return this.primary;
        if (this.activeSlot === 2 && this.pistol) return this.pistol;
        if (this.activeSlot === 3) return this.knife;
        if (this.activeSlot === 6 && this.zeus) return this.zeus;
        return null;
      },
      totalNades() {
        return (this.nades.smoke || 0) + (this.nades.flash || 0) + (this.nades.he || 0) + (this.nades.molly || 0);
      },
    };
    return p;
  }

  function getMyPlayer() {
    return players.find(p => p.id === myPlayerId) || null;
  }

  function getViewer() {
    if (mode === 'menu') return null;
    const me = getMyPlayer();
    if (me && me.alive) return me;
    let spec = players.find(p => p.id === specPlayerId && p.alive);
    if (!spec && me) {
      spec = players.find(p => p.team === me.team && p.alive) || players.find(p => p.alive);
      if (spec) specPlayerId = spec.id;
    }
    return spec || me;
  }

  function setupRoster(isMenuDemo = false) {
    players = [];
    const names = [...BotAI.BOT_NAMES].sort(() => Math.random() - 0.5);
    let ni = 0;
    let idCounter = 1;

    const myTeam = isMenuDemo ? null : chosenSide;
    myPlayerId = null;
    specPlayerId = null;

    if (!isMenuDemo && gameMode === 'practice') {
      const enemyTeam = myTeam === 'CT' ? 'T' : 'CT';
      const human = createPlayer(idCounter++, 0, 'YOU', myTeam, false);
      myPlayerId = human.id;
      players.push(human);
      for (let i = 0; i < 10; i++) {
        players.push(createPlayer(idCounter++, i, names[ni++ % names.length], enemyTeam, true));
      }
    } else {
      const teamSize = isMenuDemo ? 5 : getModeConfig().teamSize;
      for (const team of ['CT', 'T']) {
        for (let i = 0; i < teamSize; i++) {
          const isHuman = !isMenuDemo && team === myTeam && i === 0;
          const name = isHuman ? 'YOU' : names[ni++ % names.length];
          const p = createPlayer(idCounter++, i, name, team, !isHuman);
          if (isHuman) myPlayerId = p.id;
          players.push(p);
        }
      }
    }
    roundNum = 1;
    scores = { CT: 0, T: 0 };
    lossStreak = { CT: 0, T: 0 };
    roundWinners = [];
    killfeedItems = [];
    renderKillfeed();
    startRound(isMenuDemo);
  }

  function pickSafeDmSpawn(team) {
    const enemies = players.filter(pl => pl.alive && pl.team !== team);
    let bestWp = MapData.waypoints[0];
    let bestScore = -1;
    for (let k = 0; k < 10; k++) {
      const wp = MapData.waypoints[Math.floor(Math.random() * MapData.waypoints.length)];
      let minD = 9999;
      for (const e of enemies) {
        const d = Math.hypot(e.x - wp.x, e.y - wp.y);
        if (d < minD) minD = d;
      }
      if (minD > bestScore) { bestScore = minD; bestWp = wp; }
    }
    return { x: bestWp.x + (Math.random() - 0.5) * 18, y: bestWp.y + (Math.random() - 0.5) * 18 };
  }

  function respawnPlayerDm(p) {
    const isRush = gameMode === 'rush';
    let sp;
    if (isRush && MapData.spawns && MapData.spawns[p.team] && MapData.spawns[p.team].length > 0) {
      const list = MapData.spawns[p.team];
      const base = list[Math.floor(Math.random() * list.length)];
      sp = { x: base.x + (Math.random() - 0.5) * 20, y: base.y + (Math.random() - 0.5) * 20 };
    } else {
      sp = pickSafeDmSpawn(p.team);
    }
    p.x = sp.x; p.y = sp.y;
    p.spawnPos = { x: sp.x, y: sp.y };
    p.vx = 0; p.vy = 0;
    p.hp = 100; p.armor = 100; p.helmet = true;
    p.alive = true; p.hasBomb = false;
    p.flashTime = 0; p.reloading = false; p.spread = 0;
    p.elev = 0;
    p.respawnTimer = 0;
    p.spawnProtect = 1.5;
    p.money = 16000;
    if (p.primary) { p.primary.clip = p.primary.def.mag; p.primary.reserve = p.primary.def.reserve; }
    if (p.pistol) { p.pistol.clip = p.pistol.def.mag; p.pistol.reserve = p.pistol.def.reserve; }
    p.activeSlot = p.primary ? 1 : 2;
    p.ai = BotAI.createAIState();
    MapData.resolveCircleMap(p, PLAYER_R);
  }

  function startRound(isDemo = false) {
    tracers = [];
    particles = [];
    decals = [];
    shells = [];
    muzzleLights = [];
    projectiles = [];
    effects = [];
    smokes = [];
    mollies = [];
    soundRings = [];
    roundStats = {};
    for (const pl of players) {
      pl.damagedBy = {};
      roundStats[pl.id] = { kills: 0, damage: 0, obj: 0 };
    }
    lastHeardEnemy = null;
    teamIntel = { CT: null, T: null };
    bomb = createBombState();
    bombBeepTimer = 0.8;

    // Reset players at spawns (authentic CS2 rule: dead players lose ALL gear & weapons!)
    const ctList = players.filter(p => p.team === 'CT');
    const tList = players.filter(p => p.team === 'T');
    const resetSide = (list, teamKey) => {
      const defPistol = teamKey === 'CT' ? 'usp' : 'glock';
      const defAngle = teamKey === 'CT' ? Math.PI / 2 : -Math.PI / 2;
      list.forEach((p, i) => {
        const sp = MapData.spawns[teamKey][i % MapData.spawns[teamKey].length];
        const lostGear = !p.alive; // Died last round -> must re-buy everything!
        p.x = sp.x; p.y = sp.y; p.spawnPos = { x: sp.x, y: sp.y };
        p.vx = 0; p.vy = 0;
        p.angle = defAngle;
        p.hp = 100; p.alive = true; p.hasBomb = false;
        p.flashTime = 0; p.reloading = false; p.spread = 0;
        p.elev = 0;

        if (lostGear) {
          p.primary = null;
          p.pistol = makeWeaponInstance(defPistol);
          p.armor = 0;
          p.helmet = false;
          p.hasKit = false;
          p.nades = { smoke: 0, flash: 0, he: 0, molly: 0 };
        } else {
          if (!p.pistol) p.pistol = makeWeaponInstance(defPistol);
          else { p.pistol.clip = p.pistol.def.mag; p.pistol.reserve = p.pistol.def.reserve; }
          if (p.primary) { p.primary.clip = p.primary.def.mag; p.primary.reserve = p.primary.def.reserve; }
        }
        p.activeSlot = p.primary ? 1 : 2;
        p.ai = BotAI.createAIState();
      });
    };

    resetSide(ctList, 'CT');
    resetSide(tList, 'T');

    // Give C4 in Competitive / 2v2 / Demo mode (no bomb in DM, Rush, 1v1, or Practice!)
    rushTower = (!isDemo && gameMode === 'rush') ? createRushTower() : null;
    resetTrain();
    const isDm = !isDemo && gameMode === 'dm';
    const isRush = !isDemo && gameMode === 'rush';
    const isPractice = !isDemo && gameMode === 'practice';
    if (isDm || isRush || isPractice) {
      bomb.carrierId = null;
      bomb.planted = false;
      bomb.x = -9999;
      bomb.y = -9999;
      for (const p of players) {
        p.money = 16000;
        p.armor = isPractice && p.isBot ? 0 : 100;
        p.helmet = !(isPractice && p.isBot);
        p.hasBomb = false;
        p.respawnTimer = 0;
        p.spawnProtect = isPractice && p.isBot ? 0 : 1.5;
        if (!p.primary) {
          const dmGuns = p.team === 'CT'
            ? ['m4a1s', 'm4a4', 'aug', 'famas', 'awp', 'ssg08', 'p90']
            : ['ak47', 'sg553', 'galil', 'awp', 'ssg08', 'p90'];
          const humanPrimary = (skinLoadout.favPrimary && WEAPONS[skinLoadout.favPrimary] && WEAPONS[skinLoadout.favPrimary].slot === 1)
            ? skinLoadout.favPrimary
            : (p.team === 'CT' ? 'm4a1s' : 'ak47');
          p.giveWeapon(p.isBot ? dmGuns[Math.floor(Math.random() * dmGuns.length)] : humanPrimary, true);
        }
        if (!p.isBot && skinLoadout.favPistol && WEAPONS[skinLoadout.favPistol] && WEAPONS[skinLoadout.favPistol].slot === 2) {
          p.giveWeapon(skinLoadout.favPistol, false);
        }
        if (isDm || (isPractice && p.isBot)) {
          const sp = pickSafeDmSpawn(p.team);
          p.x = sp.x; p.y = sp.y; p.spawnPos = { x: sp.x, y: sp.y };
        }
        MapData.resolveCircleMap(p, PLAYER_R);

      // Multi-level bridge elevation tracking (Skybridges):
      // Enter via ramp -> elev = 1 (on top). Walk off bridge -> elev = 0 (ground).
      // Walk under open side -> stays elev = 0 (hidden underneath!).
      if (MapData.bridges && MapData.bridges.length > 0) {
        if (MapData.isOnBridgeRamp(p.x, p.y)) p.elev = 1;
        else if (!MapData.getBridgeAt(p.x, p.y)) p.elev = 0;
      } else {
        p.elev = 0;
      }
      }
    } else {
      const cfg = getModeConfig();
      const shouldGiveBomb = isDemo || cfg.hasBomb;
      if (shouldGiveBomb) {
        const carrier = (!isDemo && chosenSide === 'T' && roundNum % 2 === 1)
          ? getMyPlayer()
          : tList[Math.floor(Math.random() * tList.length)];
        if (carrier) {
          carrier.hasBomb = true;
          bomb.carrierId = carrier.id;
          bomb.x = carrier.x;
          bomb.y = carrier.y;
        }
      } else {
        bomb.carrierId = null;
        bomb.planted = false;
        bomb.x = -9999;
        bomb.y = -9999;
      }

      // Bots buy equipment
      for (const p of players) {
        if (p.isBot) BotAI.botBuy(p, isDemo ? 3 : roundNum);
        if (isDemo && p.isBot && !p.primary) {
          p.money = 4500;
          BotAI.botBuy(p, 4);
        }
      }
    }

    BotAI.planRound(players);

    if (isDemo) {
      roundTimer = ROUND_TIME;
      phase = 'live';
      phaseTimer = 0;
      buyWindowTimer = 0;
    } else if (isDm) {
      roundTimer = DM_TIME;
      phase = 'live';
      phaseTimer = 0;
      buyWindowTimer = DM_TIME;
      showBanner('DEATHMATCH', `FIRST TO ${DM_KILL_GOAL} KILLS  ·  [B] SWAP GUN ANYWHERE`, 2.8, '#f5b942');
      renderBuyMenu();
      const me = getMyPlayer();
      if (me) specPlayerId = me.id;
    } else if (isPractice) {
      roundTimer = 99999;
      phase = 'live';
      phaseTimer = 0;
      buyWindowTimer = 99999;
      showBanner('PRACTICE MODE', '10 MOVING BOTS · NO SHOOT · [B] SWAP GUN ANYWHERE', 3.0, '#4ade80');
      renderBuyMenu();
      const me = getMyPlayer();
      if (me) specPlayerId = me.id;
    } else if (isRush) {
      roundTimer = RUSH_TIME;
      phase = 'live';
      phaseTimer = 0;
      buyWindowTimer = RUSH_TIME;
      showBanner('RUSH 3v3 · CENTRAL TOWER', 'BE THE LAST TEAM HOLDING THE TOWER', 3.0, '#f5b942');
      renderBuyMenu();
      const me = getMyPlayer();
      if (me) specPlayerId = me.id;
    } else {
      const cfg = getModeConfig();
      roundTimer = cfg.roundTime;
      phase = 'buy';
      phaseTimer = cfg.freezeTime;
      buyWindowTimer = cfg.buyWindow;
      const isHalfSwap = roundNum === cfg.halfRound + 1;
      const subText = isHalfSwap
        ? 'HALFTIME · SIDES SWAPPED'
        : (roundNum === 1
          ? (cfg.id === '1v1' ? 'PISTOL DUEL · NO BOMB' : 'PISTOL ROUND')
          : (cfg.id === '1v1' ? 'AIM DUEL · ELIMINATE OPPONENT' : 'PREPARE TO ENGAGE'));
      const bannerLabel = cfg.id === 'comp' ? `ROUND ${roundNum}` : `${cfg.label} · ROUND ${roundNum}`;
      showBanner(bannerLabel, subText, 2.5);
      renderBuyMenu();
      const me = getMyPlayer();
      if (me) specPlayerId = me.id;
    }
    updateTopHUD();
  }

  function swapSides() {
    for (const p of players) {
      p.team = p.team === 'CT' ? 'T' : 'CT';
      p.money = 800;
      p.armor = 0;
      p.helmet = false;
      p.hasKit = false;
      p.primary = null;
      p.pistol = makeWeaponInstance(p.team === 'T' ? 'glock' : 'usp');
      p.nades = { smoke: 0, flash: 0, he: 0, molly: 0 };
      p.activeSlot = 2;
    }
    chosenSide = chosenSide === 'CT' ? 'T' : 'CT';
    const tmpScore = scores.CT;
    scores.CT = scores.T;
    scores.T = tmpScore;
    lossStreak = { CT: 0, T: 0 };
  }

  function endRound(winner, reason) {
    if (phase === 'round_end') return;
    phase = 'round_end';
    phaseTimer = 4.2;

    if (mode === 'menu') {
      phaseTimer = 2.0;
      return;
    }

    scores[winner]++;
    roundWinners.push(winner);
    const loser = winner === 'CT' ? 'T' : 'CT';
    lossStreak[winner] = 0;
    lossStreak[loser] = Math.min(4, lossStreak[loser] + 1);

    // Award Round MVP to top performer on winning team
    let mvpPlayer = null;
    let mvpScore = -1;
    for (const p of players) {
      if (p.team !== winner) continue;
      const rs = roundStats[p.id] || { kills: 0, damage: 0, obj: 0 };
      const score = rs.kills * 100 + rs.obj * 150 + rs.damage * 0.5;
      if (score > mvpScore) {
        mvpScore = score;
        mvpPlayer = p;
      }
    }
    if (mvpPlayer && mvpScore > 0) {
      mvpPlayer.mvps++;
      if (mode === 'playing' && mvpPlayer.id === myPlayerId && gameMode !== 'practice') {
        const ms = getModeStats(gameMode);
        const prevTier = getRankTier(ms.mvps);
        ms.mvps = (ms.mvps || 0) + 1;
        profile.mvps = (profile.mvps || 0) + 1;
        saveProfile(profile);
        updateMenuRankCard();
        const nextTier = getRankTier(ms.mvps);
        if (nextTier.name !== prevTier.name) {
          showUnlockToast(`🏅 ${getModeConfig().label} RANK UP: ${nextTier.name} (★ ${ms.mvps})`);
        }
      }
    }

    const winReward = reason === 'BOMB DETONATED' || reason === 'BOMB DEFUSED' ? 3500 : 3250;
    const loseReward = 1400 + lossStreak[loser] * 500;

    for (const p of players) {
      const bonus = p.team === winner ? winReward : loseReward;
      p.money = Math.min(16000, p.money + bonus);
    }

    const me = getMyPlayer();
    const isWin = me && me.team === winner;
    Audio.playRoundWin(isWin);

    const title = winner === 'CT' ? 'COUNTER-TERRORISTS WIN' : 'TERRORISTS WIN';
    const sub = mvpPlayer && mvpScore > 0 ? `${reason} · MVP: ${mvpPlayer.name}` : reason;
    const color = winner === 'CT' ? '#5ea8f5' : '#e8a84b';
    showBanner(title, sub, 3.8, color);
    closeBuyMenu();
    updateTopHUD();
  }

  function showBanner(title, sub, dur = 2.5, color = '#ffffff') {
    ui.bannerTitle.textContent = title;
    ui.bannerTitle.style.color = color;
    ui.bannerSub.textContent = sub;
    ui.centerBanner.classList.remove('hidden');
    bannerTimer = dur;
  }

  function addKillfeed(killerName, killerTeam, victimName, victimTeam, wpnShort, isHS, isWallbang, isMyKill) {
    killfeedItems.unshift({
      killerName, killerTeam, victimName, victimTeam, wpnShort, isHS, isWallbang, isMyKill,
      expires: time + 6.0,
    });
    if (killfeedItems.length > 5) killfeedItems.pop();
    renderKillfeed();
  }

  function renderKillfeed() {
    ui.killfeed.innerHTML = killfeedItems.map(k => {
      const kCls = k.killerTeam === 'CT' ? 'kf-ct' : 'kf-t';
      const vCls = k.victimTeam === 'CT' ? 'kf-ct' : 'kf-t';
      const hs = k.isHS ? '<span class="kf-hs">✦HS</span>' : '';
      const wb = k.isWallbang ? '<span class="kf-wb">WB</span>' : '';
      return `<div class="kf-entry ${k.isMyKill ? 'my-kill' : ''}">
        <span class="${kCls}">${k.killerName}</span>
        <span class="kf-wpn">${k.wpnShort}</span>${wb}${hs}
        <span class="${vCls}">${k.victimName}</span>
      </div>`;
    }).join('');
  }

  function pushSoundRing(x, y, radius, color, team) {
    soundRings.push({ x, y, r: 8, maxR: radius, color, team, life: 0.55, maxLife: 0.55 });
  }

  function spawnParticles(x, y, count, color, speedMin, speedMax, sizeMin, sizeMax, life) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = speedMin + Math.random() * (speedMax - speedMin);
      particles.push({
        x, y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        r: sizeMin + Math.random() * (sizeMax - sizeMin),
        color,
        life: life * (0.65 + Math.random() * 0.55),
        maxLife: life,
      });
    }
  }

  function isHiddenByBridge(viewer, target) {
    if (!viewer || !target || !MapData.bridges || MapData.bridges.length === 0) return false;
    if ((viewer.elev || 0) === (target.elev || 0)) return false;
    return !!(MapData.getBridgeAt(target.x, target.y) || MapData.getBridgeAt(viewer.x, viewer.y));
  }

  function distAttenuation(x, y) {
    const v = getViewer();
    if (!v) return 0.16; // soft demo ambience
    const d = Math.hypot(x - v.x, y - v.y);
    return Math.max(0, 1 - d / 1100);
  }

  // Damage application with CS2 armor & helmet physics
  function applyDamage(victim, rawDmg, attacker, weaponShort, isHeadshot, isWallbang, killReward = 300) {
    if (!victim.alive) return;
    if (victim.spawnProtect > 0 && attacker && attacker.id !== victim.id) return; // Respawn shield!
    const defArmorPen = attacker && attacker.getActiveWeapon() ? attacker.getActiveWeapon().def.armorPen : 0.7;
    let dmg = rawDmg;

    if (victim.armor > 0 && (!isHeadshot || victim.helmet)) {
      const hpDmg = dmg * defArmorPen;
      const armorLoss = (dmg - hpDmg) * 0.5;
      victim.armor = Math.max(0, victim.armor - armorLoss);
      dmg = hpDmg;
    }
    dmg = Math.round(dmg);
    const actualDmg = Math.min(victim.hp, dmg);
    victim.hp = Math.max(0, victim.hp - dmg);

    // Track damage & assists
    if (attacker && attacker.team !== victim.team && actualDmg > 0) {
      attacker.damageDealt += actualDmg;
      if (roundStats[attacker.id]) roundStats[attacker.id].damage += actualDmg;
      const prev = victim.damagedBy[attacker.id] || { dmg: 0, time: 0 };
      victim.damagedBy[attacker.id] = { dmg: prev.dmg + actualDmg, time };
    }

    if (victim.id === myPlayerId) {
      damageFlash = Math.min(1, damageFlash + 0.55);
      cam.shake = Math.min(10, cam.shake + 4);
      padRumble(0.55, 0.85, 140);
    }
    if (attacker && attacker.id === myPlayerId) {
      hitmarkerTimer = 0.16;
      hitmarkerHeadshot = isHeadshot;
      if (isHeadshot) Audio.playHeadshot();
    }

    spawnParticles(victim.x, victim.y, isHeadshot ? 11 : 6, '#b91c1c', 45, 165, 2, 4.5, 0.35);

    if (victim.hp <= 0) {
      victim.alive = false;
      victim.deaths++;
      if (mode === 'playing' && (gameMode === 'dm' || gameMode === 'rush' || gameMode === 'practice')) {
        victim.respawnTimer = gameMode === 'practice' ? 0.08 : (gameMode === 'rush' ? RUSH_RESPAWN_TIME : DM_RESPAWN_TIME);
      }
      const drops = [];
      for (let bi = 0; bi < 7; bi++) {
        drops.push({ ox: (Math.random() - 0.5) * 24, oy: (Math.random() - 0.5) * 24, r: 2.2 + Math.random() * 5.8 });
      }
      decals.push({ x: victim.x, y: victim.y, r: 16 + Math.random() * 6, kind: 'blood', drops });
      decals.push({ x: victim.x, y: victim.y, r: 22, kind: victim.team === 'CT' ? 'corpse_ct' : 'corpse_t', flip: Math.random() < 0.5, rot: (Math.random() - 0.5) * 0.45 });

      // Credit assists (teammates who dealt >= 30 dmg within last 6s)
      for (const [aidStr, info] of Object.entries(victim.damagedBy)) {
        const aid = Number(aidStr);
        if (attacker && aid === attacker.id) continue;
        if (info.dmg >= 30 && time - info.time <= 6.5) {
          const assister = players.find(pl => pl.id === aid);
          if (assister && assister.team !== victim.team) assister.assists++;
        }
      }

      // Drop C4 if carrying
      if (victim.hasBomb) {
        victim.hasBomb = false;
        bomb.carrierId = null;
        bomb.x = victim.x;
        bomb.y = victim.y;
      }

      const isMyKill = attacker && attacker.id === myPlayerId;
      if (attacker && attacker.team !== victim.team) {
        attacker.kills++;
        if (roundStats[attacker.id]) roundStats[attacker.id].kills++;
        if (isHeadshot) attacker.headshots++;
        attacker.money = Math.min(16000, attacker.money + killReward);
        // Deathmatch / Rush / Practice bonus: heal-on-kill (NO free clip refill — real reloading required!)
        if (mode === 'playing' && (gameMode === 'dm' || gameMode === 'rush' || gameMode === 'practice')) {
          attacker.hp = Math.min(100, attacker.hp + (isHeadshot ? 40 : 25));
          const aw = attacker.getActiveWeapon();
          if (aw && !aw.def.melee) aw.reserve = Math.max(aw.reserve, aw.def.reserve);
          attacker.money = 16000;
          if (gameMode === 'dm' && attacker.kills >= DM_KILL_GOAL) {
            setTimeout(() => { if (mode === 'playing') openMatchOver(); }, 50);
          }
        }
        if (isMyKill) {
          Audio.playKill();
          // Live persistent kill tracking & instant skin/knife unlock check (skipped in Practice vs passive bots!)
          if (gameMode !== 'practice') {
            const ms = getModeStats(gameMode);
            ms.kills = (ms.kills || 0) + 1;
            const prevKills = profile.totalKills || 0;
            profile.totalKills = prevKills + 1;
            saveProfile(profile);
            const unlocked = Skins.getNewlyUnlocked(prevKills, profile.totalKills);
            if (unlocked.length > 0) {
              const first = unlocked[0];
              Audio.playCaseWin(true);
              showUnlockToast(
                first.kind === 'knife'
                  ? `★ KNIFE UNLOCKED: ${first.item.name.toUpperCase()}`
                  : `🔓 SKIN UNLOCKED: ${first.item.name.toUpperCase()} (${profile.totalKills} KILLS)`
              );
            }
          }
        }
      }

      addKillfeed(
        attacker ? attacker.name : 'WORLD',
        attacker ? attacker.team : victim.team,
        victim.name,
        victim.team,
        weaponShort,
        isHeadshot,
        isWallbang,
        isMyKill
      );

      // Update enemy ping for opposite team
      if (attacker && attacker.team !== victim.team) {
        lastHeardEnemy = { x: attacker.x, y: attacker.y, time };
        teamIntel[victim.team] = { x: attacker.x, y: attacker.y, time };
      }

      updateTopHUD();
    }
  }

  // Shoot weapon / knife slash
  function fireWeapon(p) {
    const wObj = p.getActiveWeapon();
    if (!wObj || p.reloading || p.fireTimer > 0) return;
    const def = wObj.def;

    if (def.zeus) {
      if (p.zeusCooldown > 0) return;
      p.fireTimer = def.fireRate;
      p.zeusCooldown = def.recharge || 20;
      p.lastShotTime = time;
      p.spawnProtect = 0;
      Audio.playShot('zeus', distAttenuation(p.x, p.y));
      const muzzleX = p.x + Math.cos(p.angle) * 20;
      const muzzleY = p.y + Math.sin(p.angle) * 20;
      const rayHit = MapData.raycast(muzzleX, muzzleY, p.angle, def.range);
      const endDist = rayHit ? rayHit.dist : def.range;
      let hitTarget = null;
      let hitDist = endDist;
      for (const other of players) {
        if (!other.alive || other.team === p.team) continue;
        if (isHiddenByBridge(p, other)) continue;
        const fx = other.x - muzzleX;
        const fy = other.y - muzzleY;
        const proj = fx * Math.cos(p.angle) + fy * Math.sin(p.angle);
        if (proj < 0 || proj > hitDist) continue;
        const perp = Math.abs(-fx * Math.sin(p.angle) + fy * Math.cos(p.angle));
        if (perp <= PLAYER_R + 10) {
          hitDist = proj;
          hitTarget = other;
        }
      }
      const ex = muzzleX + Math.cos(p.angle) * hitDist;
      const ey = muzzleY + Math.sin(p.angle) * hitDist;
      // Electric lightning arc tracer + sparks!
      tracers.push({ x1: muzzleX, y1: muzzleY, x2: ex, y2: ey, life: 0.24, maxLife: 0.24, color: '#38bdf8', width: 3.5 });
      tracers.push({ x1: muzzleX, y1: muzzleY, x2: ex, y2: ey, life: 0.16, maxLife: 0.16, color: '#e0f2fe', width: 1.8 });
      spawnParticles(ex, ey, 14, '#38bdf8', 50, 220, 2, 4.5, 0.35);
      effects.push({ x: ex, y: ey, r: 6, maxR: 38, color: 'rgba(56,189,248,0.9)', width: 3.5, life: 0.26, maxLife: 0.26 });
      if (hitTarget) {
        applyDamage(hitTarget, def.damage, p, 'ZEUS x27', false, false, def.killReward);
        if (p.id === myPlayerId) {
          cam.shake = Math.min(9, cam.shake + 5);
          padRumble(0.7, 0.9, 180);
        }
      }
      return;
    }

    if (def.melee) {
      p.fireTimer = def.fireRate;
      Audio.playShot('knife', distAttenuation(p.x, p.y));
      // Check close enemy in arc
      for (const other of players) {
        if (!other.alive || other.team === p.team) continue;
        const dx = other.x - p.x, dy = other.y - p.y;
        const d = Math.hypot(dx, dy);
        if (d <= def.range + PLAYER_R) {
          const ang = Math.atan2(dy, dx);
          let diff = ang - p.angle;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          if (Math.abs(diff) < 0.9) {
            applyDamage(other, def.damage, p, 'KNIFE', false, false, def.killReward);
          }
        }
      }
      return;
    }

    if (wObj.clip <= 0) {
      if (wObj.reserve > 0) startReload(p);
      return;
    }

    wObj.clip--;
    p.fireTimer = def.fireRate;
    p.lastShotTime = time;
    p.spawnProtect = 0; // Shooting immediately drops spawn protection

    const speed = Math.hypot(p.vx, p.vy);
    const moveFactor = Math.min(1, speed / 210);
    const scopeAcc = p.scopeLevel > 0 ? 0.12 : 1.0;
    const totalSpread = (def.spreadBase + def.spreadMove * moveFactor + p.spread) * scopeAcc;
    p.spread = Math.min(def.spreadMax, p.spread + def.spreadShot);
    if (def.sniper && p.scopeLevel > 0) p.scopeLevel = 0; // Bolt-action unscope on shot!

    if (p.id === myPlayerId) {
      cam.shake = Math.min(9, cam.shake + (def.sniper ? 6.5 : (def.pellets ? 3.8 : 1.7)));
      padRumble(def.sniper ? 0.65 : (def.pellets ? 0.5 : 0.18), def.sniper ? 0.85 : (def.pellets ? 0.6 : 0.22), def.sniper ? 140 : 65);
    }

    const att = distAttenuation(p.x, p.y);
    Audio.playShot(def.sound, p.id === myPlayerId ? 1 : att);
    pushSoundRing(p.x, p.y, def.sound.includes('silenced') ? 140 : 320, p.team === 'CT' ? 'rgba(94,168,245,0.7)' : 'rgba(232,168,75,0.7)', p.team);

    const enemyTeam = p.team === 'CT' ? 'T' : 'CT';
    teamIntel[enemyTeam] = { x: p.x, y: p.y, time };
    const viewer = getViewer();
    if (viewer && p.team !== viewer.team) {
      lastHeardEnemy = { x: p.x, y: p.y, time };
    }

    const muzzleX = p.x + Math.cos(p.angle) * (PLAYER_R + def.length * 0.65);
    const muzzleY = p.y + Math.sin(p.angle) * (PLAYER_R + def.length * 0.65);
    spawnParticles(muzzleX, muzzleY, def.pellets ? 7 : 4, '#ffd166', 45, 165, 2.2, 5.2, 0.09);
    // Warm radial muzzle light bloom illuminating nearby floor & walls!
    muzzleLights.push({ x: muzzleX, y: muzzleY, r: def.sniper ? 140 : (def.pellets ? 115 : 85), life: 0.075, maxLife: 0.075 });
    // Eject spinning brass/red-shotgun shell casing perpendicular to barrel!
    if (shells.length < 140 && !def.melee && !def.zeus) {
      const ejAng = p.angle + Math.PI * 0.55 + (Math.random() - 0.5) * 0.45;
      const ejSpd = 65 + Math.random() * 65;
      shells.push({
        x: p.x + Math.cos(p.angle) * 10,
        y: p.y + Math.sin(p.angle) * 10,
        vx: Math.cos(ejAng) * ejSpd,
        vy: Math.sin(ejAng) * ejSpd,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 24,
        life: 9.0,
        clinked: false,
        col: def.pellets ? '#dc2626' : (def.sniper ? '#facc15' : '#eab308'),
        len: def.pellets ? 5.6 : (def.sniper ? 6.2 : 4.2),
      });
    }

    const pellets = def.pellets || 1;
    const pSpread = def.pelletSpread || 0;
    for (let k = 0; k < pellets; k++) {
      const fanOff = pellets > 1 ? ((k / (pellets - 1)) - 0.5) * pSpread * 1.3 + (Math.random() - 0.5) * pSpread * 0.5 : 0;
      const shotAngle = p.angle + (Math.random() - 0.5) * 2 * totalSpread + fanOff;
      const trace = MapData.traceBullet(muzzleX, muzzleY, shotAngle, def.range);
      const dx = Math.cos(shotAngle), dy = Math.sin(shotAngle);

      let hitEnemy = null;
      let hitT = trace.dist;
      for (const other of players) {
        if (!other.alive || other.team === p.team) continue;
        if (isHiddenByBridge(p, other)) continue;
        const fx = other.x - muzzleX;
        const fy = other.y - muzzleY;
        const proj = fx * dx + fy * dy;
        if (proj < 0 || proj > hitT) continue;
        const perp2 = (fx * fx + fy * fy) - proj * proj;
        if (perp2 <= (PLAYER_R + 3) ** 2) {
          hitT = proj;
          hitEnemy = other;
        }
      }

      const endX = muzzleX + dx * hitT;
      const endY = muzzleY + dy * hitT;

      let woodCount = 0;
      for (const wh of trace.woodHits) {
        if (wh.dist < hitT) {
          woodCount++;
          spawnParticles(wh.x, wh.y, pellets > 1 ? 2 : 5, '#b07b46', 40, 140, 2, 3.5, 0.28);
          if (att > 0.2 && k === 0) Audio.playWallHit(true);
        }
      }

      tracers.push({
        x1: muzzleX, y1: muzzleY, x2: endX, y2: endY,
        life: def.sniper ? 0.28 : 0.085,
        maxLife: def.sniper ? 0.28 : 0.085,
        color: def.sniper ? '#fff5cc' : '#ffe39a',
        width: def.sniper ? 3.2 : (pellets > 1 ? 1.2 : 1.7),
      });

      if (hitEnemy) {
        const isWallbang = woodCount > 0;
        const precision = Math.max(0, 1 - totalSpread / 0.14);
        const hsChance = p.isBot
          ? (BotAI.DIFF_CFG[difficulty]?.hsChance || 0.2) * (0.6 + precision * 0.5)
          : 0.12 + precision * 0.36;
        const isHS = Math.random() < hsChance && !def.sniper && !def.pellets;
        let dmg = def.damage;
        if (isHS) dmg *= def.hsMult;
        if (isWallbang) dmg *= 0.56;
        applyDamage(hitEnemy, dmg, p, def.short, isHS, isWallbang, def.killReward);
      } else if (trace.obs && (pellets === 1 || k % 2 === 0)) {
        const isTechMap = ['train', 'nuke', 'cache', 'overpass', 'vertigo', 'skybridges'].includes(MapData.id);
        spawnParticles(endX, endY, pellets > 1 ? 2 : 5, isTechMap ? '#fef08a' : '#e5d5b5', 45, 160, 1.5, 3.2, 0.24);
        if (isTechMap) spawnParticles(endX, endY, 2, '#f59e0b', 70, 220, 1.0, 2.2, 0.16);
        if (att > 0.28 && k === 0) Audio.playWallHit(false);
      }
    }

    // Auto-reload if empty
    if (wObj.clip === 0 && wObj.reserve > 0 && p.id === myPlayerId) {
      startReload(p);
    }
  }

  function startReload(p) {
    const wObj = p.getActiveWeapon();
    if (!wObj || wObj.def.melee || p.reloading) return;
    if (wObj.clip >= wObj.def.mag || wObj.reserve <= 0) return;
    p.reloading = true;
    p.scopeLevel = 0;
    p.reloadTimer = wObj.def.reload;
    if (p.id === myPlayerId) Audio.playReload();
  }

  function getGrenadeThrowSpeed(kind, isLob = false) {
    const base = kind === 'smoke' ? 460 : (kind === 'molly' ? 485 : 535);
    return isLob ? base * 0.56 : base;
  }

  function simulateGrenadeBounce(px, py, angle, speed, pvx, pvy, fuse) {
    const pts = [];
    let x = px + Math.cos(angle) * (PLAYER_R + 10);
    let y = py + Math.sin(angle) * (PLAYER_R + 10);
    let vx = Math.cos(angle) * speed + pvx * 0.3;
    let vy = Math.sin(angle) * speed + pvy * 0.3;
    const step = 0.03;
    let bounces = 0;
    pts.push({ x, y });
    for (let t = 0; t < fuse; t += step) {
      const nx = x + vx * step;
      const ny = y + vy * step;
      let hitX = false, hitY = false;
      for (const o of MapData.obstacles) {
        if (nx > o.x - 5 && nx < o.x + o.w + 5 && y > o.y - 5 && y < o.y + o.h + 5) hitX = true;
        if (x > o.x - 5 && x < o.x + o.w + 5 && ny > o.y - 5 && ny < o.y + o.h + 5) hitY = true;
      }
      if (hitX) { vx = -vx * 0.6; bounces++; } else x = nx;
      if (hitY) { vy = -vy * 0.6; bounces++; } else y = ny;
      vx *= Math.pow(0.28, step);
      vy *= Math.pow(0.28, step);
      pts.push({ x, y });
      if (bounces >= 3 && Math.hypot(vx, vy) < 40) break;
    }
    return pts;
  }

  function throwGrenade(p, kind, isLob = false) {
    if (!p.nades[kind] || p.nades[kind] <= 0) return;
    p.nades[kind]--;
    const speed = getGrenadeThrowSpeed(kind, isLob);
    const tx = p.x + Math.cos(p.angle) * (PLAYER_R + 10);
    const ty = p.y + Math.sin(p.angle) * (PLAYER_R + 10);
    projectiles.push({
      kind,
      ownerId: p.id,
      ownerTeam: p.team,
      x: tx,
      y: ty,
      vx: Math.cos(p.angle) * speed + p.vx * 0.3,
      vy: Math.sin(p.angle) * speed + p.vy * 0.3,
      spin: 0,
      spinSpeed: isLob ? 6 : 15,
      trail: [],
      fuse: kind === 'flash' ? 1.15 : (kind === 'he' ? 1.3 : (kind === 'smoke' ? 1.15 : 0.95)),
    });
    if (p.id === myPlayerId) Audio.playPinPull();
    if (p.activeSlot === 4 && p.nades[kind] === 0) {
      p.equipSlot(p.primary ? 1 : 2);
    }
  }

  function detonateGrenade(g) {
    const att = distAttenuation(g.x, g.y);
    if (g.kind === 'smoke') {
      Audio.playSmokePop();
      effects.push({ x: g.x, y: g.y, r: 10, maxR: 120, color: 'rgba(226,232,240,0.55)', width: 4, life: 0.45, maxLife: 0.45 });
      smokes.push({ x: g.x, y: g.y, radius: 14, targetRadius: 112, life: 16.5, maxLife: 16.5, active: true });
      spawnParticles(g.x, g.y, 16, '#cbd5e1', 35, 115, 6, 12, 0.7);
      // Extinguish overlapping mollies with steam hiss!
      for (const m of mollies) {
        if (Math.hypot(m.x - g.x, m.y - g.y) < 135) {
          m.life = 0;
          Audio.playSteamHiss(Math.max(0.2, att));
          spawnParticles(m.x, m.y, 20, '#f1f5f9', 30, 120, 6, 13, 0.85);
        }
      }
    } else if (g.kind === 'he') {
      Audio.playExplosion(Math.max(0.25, att));
      if (att > 0.2) cam.shake = Math.min(13, cam.shake + 10 * att);
      effects.push({ x: g.x, y: g.y, r: 8, maxR: 175, color: 'rgba(251,146,60,0.9)', width: 6, life: 0.34, maxLife: 0.34 });
      effects.push({ x: g.x, y: g.y, r: 4, maxR: 110, color: 'rgba(255,247,237,0.95)', width: 4, life: 0.22, maxLife: 0.22 });
      spawnParticles(g.x, g.y, 32, '#f97316', 70, 310, 3, 9, 0.58);
      spawnParticles(g.x, g.y, 18, '#fde047', 50, 210, 2, 5, 0.35);
      spawnParticles(g.x, g.y, 20, '#374151', 30, 160, 6, 13, 0.82);
      decals.push({ x: g.x, y: g.y, r: 38, kind: 'scorch' });
      const owner = players.find(pl => pl.id === g.ownerId);
      for (const pl of players) {
        if (!pl.alive) continue;
        const dx = pl.x - g.x, dy = pl.y - g.y;
        const d = Math.hypot(dx, dy);
        if (d < 185 && MapData.hasLineOfSight(g.x, g.y, pl.x, pl.y)) {
          const falloff = 1 - d / 185;
          const dmg = falloff * 96;
          // HE blast knockback
          if (d > 1) {
            pl.vx += (dx / d) * 260 * falloff;
            pl.vy += (dy / d) * 260 * falloff;
          }
          if (pl.team !== g.ownerTeam || pl.id === g.ownerId) {
            applyDamage(pl, pl.id === g.ownerId ? dmg * 0.45 : dmg, owner, 'HE', false, false, 300);
          }
        }
      }
    } else if (g.kind === 'flash') {
      effects.push({ x: g.x, y: g.y, r: 8, maxR: 220, color: 'rgba(255,255,255,0.92)', width: 7, life: 0.24, maxLife: 0.24 });
      let myBlind = 0;
      for (const pl of players) {
        if (!pl.alive) continue;
        const d = Math.hypot(pl.x - g.x, pl.y - g.y);
        if (d > 580 || !MapData.hasLineOfSight(g.x, g.y, pl.x, pl.y, smokes)) continue;
        const angToFlash = Math.atan2(g.y - pl.y, g.x - pl.x);
        let diff = angToFlash - pl.angle;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        const facing = Math.abs(diff) < 1.35 ? 1.0 : 0.3;
        const blindDur = (1 - d / 650) * 3.1 * facing;
        if (blindDur > 0.2) {
          pl.flashTime = Math.max(pl.flashTime, blindDur);
          if (pl.id === myPlayerId) myBlind = Math.max(myBlind, blindDur / 3.0);
        }
      }
      Audio.playFlashPop(myBlind);
      spawnParticles(g.x, g.y, 18, '#ffffff', 45, 240, 4, 11, 0.28);
    } else if (g.kind === 'molly') {
      // Extinguish immediately if inside active smoke
      const inSmoke = smokes.some(s => Math.hypot(s.x - g.x, s.y - g.y) < s.radius + 20);
      if (inSmoke) {
        Audio.playSteamHiss(Math.max(0.2, att));
        spawnParticles(g.x, g.y, 16, '#e2e8f0', 30, 100, 5, 11, 0.65);
      } else {
        Audio.playMollyPop();
        effects.push({ x: g.x, y: g.y, r: 8, maxR: 88, color: 'rgba(249,115,22,0.8)', width: 4, life: 0.3, maxLife: 0.3 });
        decals.push({ x: g.x, y: g.y, r: 30, kind: 'scorch' });
        mollies.push({ x: g.x, y: g.y, radius: 30, targetRadius: 80, life: 7.2, maxLife: 7.2, ownerId: g.ownerId, ownerTeam: g.ownerTeam });
      }
    }
  }

  // Player human input
  function getHumanInput(p, dt) {
    const input = {
      moveX: 0, moveY: 0,
      walk: !!(keys['ShiftLeft'] || keys['ShiftRight']),
      fire: false,
      reload: false,
      use: !!keys['KeyE'],
      throwNade: null,
      aimAngle: p.angle,
    };

    if (buyMenuOpen || scoreboardOpen || skinsMenuOpen) {
      mouse.justPressed = false;
      mouse.rightJustPressed = false;
      return input;
    }

    if (keys['KeyW'] || keys['ArrowUp']) input.moveY -= 1;
    if (keys['KeyS'] || keys['ArrowDown']) input.moveY += 1;
    if (keys['KeyA'] || keys['ArrowLeft']) input.moveX -= 1;
    if (keys['KeyD'] || keys['ArrowRight']) input.moveX += 1;
    if (touchState.moveActive) {
      input.moveX += touchState.moveX;
      input.moveY += touchState.moveY;
    }
    if (gamepadState.connected && (gamepadState.moveX !== 0 || gamepadState.moveY !== 0)) {
      input.moveX += gamepadState.moveX;
      input.moveY += gamepadState.moveY;
    }
    if (gamepadState.walk) input.walk = true;
    const mLen = Math.hypot(input.moveX, input.moveY);
    if (mLen > 1) { input.moveX /= mLen; input.moveY /= mLen; }
    else if (mLen > 0 && !gamepadState.connected) { input.moveX /= mLen; input.moveY /= mLen; }

    // In mobile Landscape mode, moving with the left joystick also steers your aim smoothly!
    const isUltraCleanLandscape = document.body.classList.contains('force-landscape') ||
      (document.body.classList.contains('touch-mode') && document.body.classList.contains('mob-clean') && window.innerWidth > window.innerHeight && window.innerWidth <= 960);
    const padAimPreferred = gamepadState.connected && gamepadState.hasAimed && gamepadState.lastStickAimMs >= gamepadState.lastMouseMoveMs;
    if (padAimPreferred) {
      input.aimAngle = gamepadState.aimAngle;
    } else if (touchState.aimActive || (document.body.classList.contains('touch-mode') && touchState.hasAimed && !isUltraCleanLandscape)) {
      input.aimAngle = touchState.aimAngle;
    } else if (touchState.moveActive && Math.hypot(touchState.moveX, touchState.moveY) > 0.14) {
      touchState.hasAimed = true;
      touchState.aimAngle = Math.atan2(touchState.moveY, touchState.moveX);
      input.aimAngle = touchState.aimAngle;
    } else if (document.body.classList.contains('touch-mode') && touchState.hasAimed) {
      input.aimAngle = touchState.aimAngle;
    } else {
      const worldMx = cam.x + (mouse.x - viewW / 2) / cam.zoom;
      const worldMy = cam.y + (mouse.y - viewH / 2) / cam.zoom;
      input.aimAngle = Math.atan2(worldMy - p.y, worldMx - p.x);
    }

    if (touchState.useHold || gamepadState.useHold) input.use = true;
    if (touchState.reloadTap || gamepadState.reloadJust) {
      input.reload = true;
      touchState.reloadTap = false;
    }

    const trigDown = mouse.down || touchState.fireHold || touchState.aimFire || gamepadState.fireHold;
    const trigJust = mouse.justPressed || touchState.fireJust || gamepadState.fireJust;
    const scopeJust = mouse.rightJustPressed || touchState.scopeTap || gamepadState.scopeJust;

    if (p.activeSlot === 4) {
      if (trigJust) {
        input.throwNade = p.selectedNade;
        input.throwLob = false;
      } else if (mouse.rightJustPressed || gamepadState.scopeJust) {
        input.throwNade = p.selectedNade;
        input.throwLob = true;
      }
    } else {
      const wObj = p.getActiveWeapon();
      if (wObj) {
        input.fire = wObj.def.auto ? trigDown : trigJust;
        // Right-click / mobile ZOOM / Gamepad L2 toggle for AWP / SSG 08 (2 zoom levels) and AUG / SG 553 (1 zoom level)
        if (scopeJust && (wObj.def.sniper || wObj.def.scoped) && !p.reloading) {
          const maxLv = wObj.def.sniper ? 2 : 1;
          p.scopeLevel = (p.scopeLevel + 1) % (maxLv + 1);
          Audio.playScopeClick(p.scopeLevel);
        }
      }
    }

    touchState.fireJust = false;
    touchState.scopeTap = false;
    gamepadState.fireJust = false;
    gamepadState.scopeJust = false;
    gamepadState.reloadJust = false;
    mouse.justPressed = false;
    mouse.rightJustPressed = false;
    return input;
  }

  // Update simulation step
  function update(dt) {
    time += dt;
    pollGamepad();
    damageFlash = Math.max(0, damageFlash - dt * 2.2);
    hitmarkerTimer = Math.max(0, hitmarkerTimer - dt);
    cam.shake = Math.max(0, cam.shake - dt * 24);
    footstepCooldown = Math.max(0, footstepCooldown - dt);

    if (bannerTimer > 0) {
      bannerTimer -= dt;
      if (bannerTimer <= 0) ui.centerBanner.classList.add('hidden');
    }
    if (unlockToastTimer > 0) {
      unlockToastTimer -= dt;
      if (unlockToastTimer <= 0) {
        const toast = document.getElementById('unlockToast');
        if (toast) toast.classList.add('hidden');
      }
    }

    // Expire killfeed entries
    if (killfeedItems.length > 0 && killfeedItems[killfeedItems.length - 1].expires < time) {
      killfeedItems = killfeedItems.filter(k => k.expires >= time);
      renderKillfeed();
    }

    // Stop simulation while on the Match Over screen (prevents repeated openMatchOver calls!)
    if (mode === 'match_over') return;

    // Phase timers
    if (phase === 'buy') {
      phaseTimer -= dt;
      buyWindowTimer = Math.max(0, buyWindowTimer - dt);
      if (phaseTimer <= 0) {
        phase = 'live';
      }
    } else if (phase === 'live') {
      buyWindowTimer = Math.max(0, buyWindowTimer - dt);
      if (!bomb.planted) {
        if (mode === 'playing' && gameMode === 'rush' && rushTower) {
          // Central Tower capture logic
          let ctIn = 0, tIn = 0;
          for (const pl of players) {
            if (!pl.alive) continue;
            if (Math.hypot(pl.x - rushTower.x, pl.y - rushTower.y) <= rushTower.r) {
              if (pl.team === 'CT') ctIn++; else tIn++;
            }
          }
          rushTower.ctIn = ctIn;
          rushTower.tIn = tIn;
          rushTower.contested = ctIn > 0 && tIn > 0;
          if (ctIn > 0 && tIn === 0) {
            rushTower.progress = Math.min(100, rushTower.progress + (34 + (ctIn - 1) * 14) * dt);
            if (rushTower.progress >= 100 && rushTower.owner !== 'CT') {
              rushTower.owner = 'CT';
              Audio.playPlant();
              effects.push({ x: rushTower.x, y: rushTower.y, r: 18, maxR: rushTower.r * 1.45, color: 'rgba(56,189,248,0.9)', width: 8, life: 0.55, maxLife: 0.55 });
              showBanner('TOWER CAPTURED', 'CT HOLDS THE CENTRAL TOWER', 2.0, '#38bdf8');
            }
          } else if (tIn > 0 && ctIn === 0) {
            rushTower.progress = Math.max(-100, rushTower.progress - (34 + (tIn - 1) * 14) * dt);
            if (rushTower.progress <= -100 && rushTower.owner !== 'T') {
              rushTower.owner = 'T';
              Audio.playPlant();
              effects.push({ x: rushTower.x, y: rushTower.y, r: 18, maxR: rushTower.r * 1.45, color: 'rgba(251,146,60,0.9)', width: 8, life: 0.55, maxLife: 0.55 });
              showBanner('TOWER CAPTURED', 'T HOLDS THE CENTRAL TOWER', 2.0, '#fb923c');
            }
          }
          if (rushTower.owner === 'CT') rushTower.ctTime += dt;
          else if (rushTower.owner === 'T') rushTower.tTime += dt;

          if (!rushTower.overtime) {
            roundTimer = Math.max(0, roundTimer - dt);
            if (roundTimer <= 0) {
              if (rushTower.owner && !rushTower.contested) openMatchOver();
              else {
                rushTower.overtime = true;
                showBanner('OVERTIME!', 'CAPTURE THE TOWER TO WIN', 2.6, '#facc15');
              }
            }
          } else if (rushTower.owner && !rushTower.contested) {
            openMatchOver();
          }
        } else {
          roundTimer -= dt;
          if (roundTimer <= 0) {
            if (mode === 'playing' && gameMode === 'dm') openMatchOver();
            else if (!getModeConfig().hasBomb) {
              const ctHp = players.filter(p => p.team === 'CT' && p.alive).reduce((s, p) => s + p.hp, 0);
              const tHp = players.filter(p => p.team === 'T' && p.alive).reduce((s, p) => s + p.hp, 0);
              endRound(tHp > ctHp ? 'T' : 'CT', 'TIME EXPIRED · HP ADVANTAGE');
            } else {
              endRound('CT', 'TIME EXPIRED');
            }
          }
        }
      } else {
        bomb.timer -= dt;
        const urgency = Math.max(0, Math.min(1, 1 - bomb.timer / BOMB_TIME));
        bombBeepTimer -= dt;
        if (bombBeepTimer <= 0 && !bomb.exploded) {
          Audio.playBombBeep(urgency);
          bombBeepTimer = Math.max(0.11, 0.95 - urgency * 0.82);
        }
        if (bomb.timer <= 0 && !bomb.exploded) {
          bomb.exploded = true;
          Audio.playExplosion(1);
          cam.shake = 16;
          effects.push({ x: bomb.x, y: bomb.y, r: 16, maxR: 420, color: 'rgba(251,146,60,0.95)', width: 10, life: 0.65, maxLife: 0.65 });
          effects.push({ x: bomb.x, y: bomb.y, r: 10, maxR: 280, color: 'rgba(254,240,138,0.95)', width: 7, life: 0.45, maxLife: 0.45 });
          spawnParticles(bomb.x, bomb.y, 48, '#f97316', 80, 420, 6, 18, 1.1);
          spawnParticles(bomb.x, bomb.y, 26, '#fbbf24', 50, 320, 4, 12, 0.85);
          decals.push({ x: bomb.x, y: bomb.y, r: 90, kind: 'scorch' });
          for (const pl of players) {
            if (!pl.alive) continue;
            const d = Math.hypot(pl.x - bomb.x, pl.y - bomb.y);
            if (d < 420) applyDamage(pl, (1 - d / 460) * 260, null, 'C4', false, false);
          }
          endRound('T', 'BOMB DETONATED');
        }
      }
    } else if (phase === 'round_end') {
      phaseTimer -= dt;
      if (phaseTimer <= 0) {
        const cfg = getModeConfig();
        if (mode === 'menu') {
          startRound(true);
        } else if (scores.CT >= cfg.winRounds || scores.T >= cfg.winRounds) {
          openMatchOver();
        } else {
          roundNum++;
          if (roundNum === cfg.halfRound + 1) swapSides();
          startRound(false);
        }
      }
    }

    // Update players
    const isDmActive = mode === 'playing' && gameMode === 'dm';
    const isRushActive = mode === 'playing' && gameMode === 'rush';
    const isPracticeActive = mode === 'playing' && gameMode === 'practice';
    const isDuelActive = mode === 'playing' && gameMode === '1v1';
    const isRespawnMode = isDmActive || isRushActive || isPracticeActive;
    const botCtx = { players, smokes, bomb, difficulty, time, phase, lastHeardEnemy, intel: teamIntel, roundTimer, isDm: isDmActive, isRush: isRushActive, isPractice: isPracticeActive, isDuel: isDuelActive, rushTower };
    let plantingThisFrame = null;
    let defusingThisFrame = null;

    for (const p of players) {
      if (!p.alive) {
        if (isRespawnMode && p.respawnTimer > 0) {
          p.respawnTimer -= dt;
          if (p.respawnTimer <= 0) respawnPlayerDm(p);
        }
        continue;
      }

      p.fireTimer = Math.max(0, p.fireTimer - dt);
      if (p.zeusCooldown > 0) p.zeusCooldown = Math.max(0, p.zeusCooldown - dt);
      p.flashTime = Math.max(0, p.flashTime - dt);
      p.spawnProtect = Math.max(0, p.spawnProtect - dt);
      p.spread = Math.max(0, p.spread - dt * 0.24);

      if (p.reloading) {
        p.reloadTimer -= dt;
        if (p.reloadTimer <= 0) {
          const wObj = p.getActiveWeapon();
          if (wObj && !wObj.def.melee) {
            const need = wObj.def.mag - wObj.clip;
            const take = Math.min(need, wObj.reserve);
            wObj.clip += take;
            wObj.reserve -= take;
          }
          p.reloading = false;
        }
      }

      const inp = p.isBot ? BotAI.updateBot(p, dt, botCtx) : getHumanInput(p, dt);
      p.angle = inp.aimAngle;

      // Freeze during buy phase
      if (phase === 'buy') {
        p.vx = 0; p.vy = 0;
        continue;
      }

      // Check planting / defusing action
      let lockedByBomb = false;
      if (phase === 'live' && inp.use) {
        if (p.team === 'T' && p.hasBomb && !bomb.planted && MapData.getSiteAt(p.x, p.y)) {
          lockedByBomb = true;
          plantingThisFrame = p;
          bomb.planterId = p.id;
          bomb.plantProgress += dt / PLANT_TIME;
          if (bomb.plantProgress >= 1) {
            bomb.planted = true;
            bomb.site = MapData.getSiteAt(p.x, p.y);
            bomb.x = p.x;
            bomb.y = p.y;
            bomb.carrierId = null;
            bomb.timer = BOMB_TIME;
            bomb.plantProgress = 0;
            bomb.planterId = null;
            p.hasBomb = false;
            p.plants++;
            if (roundStats[p.id]) roundStats[p.id].obj++;
            p.money = Math.min(16000, p.money + 300);
            for (const t of players) if (t.team === 'T') t.money = Math.min(16000, t.money + 800);
            Audio.playPlant();
            showBanner(`BOMB PLANTED — SITE ${bomb.site}`, `${BOMB_TIME} SECONDS TO DETONATION`, 2.4, '#f87171');
            for (const pl of players) if (pl.isBot) pl.ai.path = []; // Immediate retake/post-plant repath
          }
        } else if (!defusingThisFrame && p.team === 'CT' && bomb.planted && !bomb.exploded && Math.hypot(p.x - bomb.x, p.y - bomb.y) < 58) {
          lockedByBomb = true;
          defusingThisFrame = p;
          bomb.defuserId = p.id;
          const dur = p.hasKit ? DEFUSE_TIME_KIT : DEFUSE_TIME_BASE;
          bomb.defuseProgress += dt / dur;
          if (bomb.defuseProgress >= 1) {
            bomb.defuseProgress = 0;
            bomb.defuserId = null;
            p.defuses++;
            if (roundStats[p.id]) roundStats[p.id].obj++;
            Audio.playDefuse();
            endRound('CT', 'BOMB DEFUSED');
          }
        }
      }

      if (lockedByBomb) {
        p.vx = 0; p.vy = 0;
        continue;
      }

      // Movement speed based on equipped weapon, walk & scope
      const wObj = p.getActiveWeapon();
      const baseSpeed = wObj ? wObj.def.moveSpeed : 240;
      const scopeSlow = p.scopeLevel > 0 ? 0.56 : 1.0;
      const maxSpeed = (inp.walk ? baseSpeed * 0.56 : baseSpeed) * scopeSlow;
      const targetVx = inp.moveX * maxSpeed;
      const targetVy = inp.moveY * maxSpeed;
      const accel = 13.5;
      p.vx += (targetVx - p.vx) * Math.min(1, accel * dt);
      p.vy += (targetVy - p.vy) * Math.min(1, accel * dt);

      const prevX = p.x;
      const prevY = p.y;
      const prevBridge = (MapData.bridges && MapData.bridges.length > 0 && p.elev === 1)
        ? MapData.getBridgeAt(prevX, prevY)
        : null;
      const wasOnRamp = (MapData.bridges && MapData.bridges.length > 0)
        ? MapData.isOnBridgeRamp(prevX, prevY)
        : false;

      p.x += p.vx * dt;
      p.y += p.vy * dt;
      MapData.resolveCircleMap(p, PLAYER_R);

      // Multi-level bridge elevation + SOLID SIDE GUARDRAILS (Skybridges):
      // - Enter/exit ONLY through the end ramps!
      // - When ON TOP (elev=1), side guardrails block jumping/walking off the sides.
      // - When ON GROUND (elev=0), players walk freely underneath & stay hidden from above.
      if (MapData.bridges && MapData.bridges.length > 0) {
        if (prevBridge && p.elev === 1) {
          if (prevBridge.orient === 'v') {
            if (p.y > prevBridge.y + 4 && p.y < prevBridge.y + prevBridge.h - 4) {
              p.x = Math.max(prevBridge.x + PLAYER_R, Math.min(prevBridge.x + prevBridge.w - PLAYER_R, p.x));
            }
          } else {
            if (p.x > prevBridge.x + 4 && p.x < prevBridge.x + prevBridge.w - 4) {
              p.y = Math.max(prevBridge.y + PLAYER_R, Math.min(prevBridge.y + prevBridge.h - PLAYER_R, p.y));
            }
          }
        }
        const nowRamp = MapData.isOnBridgeRamp(p.x, p.y);
        const nowBridge = MapData.getBridgeAt(p.x, p.y);
        if (nowRamp && !wasOnRamp && !prevBridge) {
          // Entered bridge through a ramp -> ascend to top deck!
          p.elev = 1;
        } else if (nowRamp && p.elev === 1) {
          p.elev = 1;
        } else if (!nowBridge && !nowRamp) {
          p.elev = 0;
        }
      } else {
        p.elev = 0;
      }

      // Footsteps & sound ripples
      const spd = Math.hypot(p.vx, p.vy);
      if (spd > 130 && !inp.walk) {
        p.stepDist += spd * dt;
        if (p.stepDist > 62) {
          p.stepDist = 0;
          let stepSurface = '';
          let isWoodStep = (MapData.id === 'house' || MapData.id === 'office');
          if (MapData.floorZones) {
            for (const fz of MapData.floorZones) {
              if (p.x >= fz.x && p.x <= fz.x + fz.w && p.y >= fz.y && p.y <= fz.y + fz.h) {
                if (fz.kind === 'water') stepSurface = 'water';
                else if (fz.kind === 'steel' || fz.kind === 'rail') stepSurface = 'metal';
                else if (fz.kind === 'parquet') isWoodStep = true;
              }
            }
          }
          if ((p.elev || 0) > 0) stepSurface = 'metal';
          if (p.id === myPlayerId && footstepCooldown <= 0) {
            Audio.playFootstep(isWoodStep, stepSurface);
            footstepCooldown = 0.22;
          }
          // Subtle running dust puff / water splash ring at feet
          if (stepSurface === 'water') {
            effects.push({ x: p.x, y: p.y + 8, r: 4, maxR: 20, color: 'rgba(186, 245, 255, 0.45)', width: 1.8, life: 0.45, maxLife: 0.45 });
          } else {
            spawnParticles(p.x, p.y + 10, 1, isWoodStep ? '#b48a62' : '#d6c3a0', 10, 26, 1.8, 3.2, 0.26);
          }
          pushSoundRing(p.x, p.y, 130, p.team === 'CT' ? 'rgba(94,168,245,0.28)' : 'rgba(232,168,75,0.28)', p.team);
        }
      }

      // Pick up dropped C4 (only in modes that have a bomb!)
      const allowBomb = mode === 'menu' || getModeConfig().hasBomb;
      if (allowBomb && p.team === 'T' && !bomb.planted && bomb.carrierId === null && Math.hypot(p.x - bomb.x, p.y - bomb.y) < 34) {
        p.hasBomb = true;
        bomb.carrierId = p.id;
      }
      if (p.hasBomb) {
        bomb.x = p.x;
        bomb.y = p.y;
      }

      // Throw grenade
      if (inp.throwNade) {
        throwGrenade(p, inp.throwNade, !!inp.throwLob);
      } else if (inp.fire) {
        fireWeapon(p);
      }
      if (inp.reload) startReload(p);
    }

    if (!plantingThisFrame) { bomb.planterId = null; bomb.plantProgress = 0; }
    if (!defusingThisFrame) { bomb.defuserId = null; bomb.defuseProgress = 0; }

    // Player-to-player soft separation
    for (let i = 0; i < players.length; i++) {
      const a = players[i];
      if (!a.alive) continue;
      for (let j = i + 1; j < players.length; j++) {
        const b = players[j];
        if (!b.alive) continue;
        const dx = b.x - a.x, dy = b.y - a.y;
        const d = Math.hypot(dx, dy);
        const minD = PLAYER_R * 2 - 2;
        if (d > 0.01 && d < minD) {
          const push = (minD - d) * 0.5;
          a.x -= (dx / d) * push; a.y -= (dy / d) * push;
          b.x += (dx / d) * push; b.y += (dy / d) * push;
        }
      }
    }

    // Elimination round win check (disabled in Deathmatch, Rush 3v3, & Practice!)
    if (phase === 'live' && !(mode === 'playing' && (gameMode === 'dm' || gameMode === 'rush' || gameMode === 'practice'))) {
      const ctAlive = players.some(p => p.team === 'CT' && p.alive);
      const tAlive = players.some(p => p.team === 'T' && p.alive);
      if (!tAlive && !bomb.planted) endRound('CT', 'ENEMY ELIMINATED');
      else if (!ctAlive) endRound('T', 'ENEMY ELIMINATED');
    }

    // Update Live Express Train Hazard on DE_TRAIN (every 30s, instant kill on rails!)
    if (MapData.id === 'train' && phase === 'live') {
      if (!trainState.active) {
        trainState.timer -= dt;
        if (trainState.timer <= TRAIN_WARN_TIME && !trainState.warned) {
          trainState.warned = true;
          Audio.playTrainHorn();
          showBanner('⚠ EXPRESS TRAIN!', 'CLEAR THE TRACKS NOW — 3 SECONDS!', 2.8, '#ef4444');
        }
        if (trainState.timer <= 0) {
          trainState.active = true;
          trainState.x = 0;
          trainState.warned = false;
          trainState.timer = TRAIN_INTERVAL;
          cam.shake = Math.max(cam.shake, 7);
        }
      } else {
        trainState.x += TRAIN_SPEED * dt;
        cam.shake = Math.max(cam.shake, 3.2);
        const tailX = trainState.x - TRAIN_LEN;
        const headX = trainState.x;
        // Instant kill anyone on the rails!
        for (const pl of players) {
          if (!pl.alive) continue;
          if (Math.abs(pl.y - TRAIN_Y) < (TRAIN_H / 2 + PLAYER_R - 4) && pl.x >= tailX && pl.x <= headX) {
            applyDamage(pl, 9999, null, 'TRAIN', false, false, 0);
            spawnParticles(pl.x, pl.y, 16, '#ef4444', 60, 260, 3, 7, 0.5);
          }
        }
        if (tailX > MapData.W + 120) {
          trainState.active = false;
        }
      }
    }

    // Update grenades (enhanced bounce physics, spin & trails)
    for (let i = projectiles.length - 1; i >= 0; i--) {
      const g = projectiles[i];
      g.fuse -= dt;
      g.spin += g.spinSpeed * dt;
      g.trail.push({ x: g.x, y: g.y });
      if (g.trail.length > 9) g.trail.shift();

      const nx = g.x + g.vx * dt;
      const ny = g.y + g.vy * dt;
      let hitX = false, hitY = false;
      for (const o of MapData.obstacles) {
        if (nx > o.x - 5 && nx < o.x + o.w + 5 && g.y > o.y - 5 && g.y < o.y + o.h + 5) hitX = true;
        if (g.x > o.x - 5 && g.x < o.x + o.w + 5 && ny > o.y - 5 && ny < o.y + o.h + 5) hitY = true;
      }
      const bounced = hitX || hitY;
      if (hitX) g.vx = -g.vx * 0.6; else g.x = nx;
      if (hitY) g.vy = -g.vy * 0.6; else g.y = ny;
      if (bounced && Math.hypot(g.vx, g.vy) > 65) {
        g.spinSpeed = -g.spinSpeed * 0.8;
        spawnParticles(g.x, g.y, 3, '#fde68a', 20, 80, 1.5, 2.5, 0.16);
        Audio.playGrenadeBounce(g.kind, distAttenuation(g.x, g.y));
      }
      g.vx *= Math.pow(0.28, dt);
      g.vy *= Math.pow(0.28, dt);

      if (g.fuse <= 0) {
        detonateGrenade(g);
        projectiles.splice(i, 1);
      }
    }

    // Update ejected brass shell casings (bounce, slow down, settle with crisp clink!)
    for (let i = shells.length - 1; i >= 0; i--) {
      const sh = shells[i];
      sh.life -= dt;
      if (sh.life <= 0) { shells.splice(i, 1); continue; }
      if (Math.abs(sh.vx) > 4 || Math.abs(sh.vy) > 4) {
        sh.x += sh.vx * dt;
        sh.y += sh.vy * dt;
        sh.rot += sh.vrot * dt;
        sh.vx *= Math.pow(0.06, dt);
        sh.vy *= Math.pow(0.06, dt);
        sh.vrot *= Math.pow(0.08, dt);
        if (!sh.clinked && Math.hypot(sh.vx, sh.vy) < 42) {
          sh.clinked = true;
          if (Math.random() < 0.32) Audio.playShellClink(distAttenuation(sh.x, sh.y));
        }
      }
    }
    for (let i = muzzleLights.length - 1; i >= 0; i--) {
      muzzleLights[i].life -= dt;
      if (muzzleLights[i].life <= 0) muzzleLights.splice(i, 1);
    }

    // Expanding shockwaves / flash halos
    for (let i = effects.length - 1; i >= 0; i--) {
      const ef = effects[i];
      ef.life -= dt;
      ef.r = ef.maxR * (1 - ef.life / ef.maxLife);
      if (ef.life <= 0) effects.splice(i, 1);
    }

    // Update smokes
    for (let i = smokes.length - 1; i >= 0; i--) {
      const s = smokes[i];
      s.life -= dt;
      if (s.life > 2.0) s.radius = Math.min(s.targetRadius, s.radius + dt * 210);
      else s.radius = Math.max(0, s.targetRadius * (s.life / 2.0));
      if (s.life <= 0) smokes.splice(i, 1);
    }

    // Update mollies (spreading fire DPS + rising embers)
    for (let i = mollies.length - 1; i >= 0; i--) {
      const m = mollies[i];
      m.life -= dt;
      if (m.targetRadius && m.radius < m.targetRadius) {
        m.radius = Math.min(m.targetRadius, m.radius + dt * 85);
      }
      const owner = players.find(pl => pl.id === m.ownerId);
      for (const pl of players) {
        if (!pl.alive) continue;
        if (Math.hypot(pl.x - m.x, pl.y - m.y) < m.radius) {
          const tick = 38 * dt;
          pl.hp = Math.max(0, pl.hp - tick);
          if (owner && owner.team !== pl.team) {
            owner.damageDealt += tick;
            if (roundStats[owner.id]) roundStats[owner.id].damage += tick;
            const prev = pl.damagedBy[owner.id] || { dmg: 0, time: 0 };
            pl.damagedBy[owner.id] = { dmg: prev.dmg + tick, time };
          }
          if (pl.hp <= 0.5) applyDamage(pl, 20, owner, 'MOLLY', false, false, 300);
        }
      }
      if (Math.random() < 0.62) {
        spawnParticles(m.x + (Math.random() - 0.5) * m.radius * 1.45, m.y + (Math.random() - 0.5) * m.radius * 1.45, 1, Math.random() < 0.45 ? '#f97316' : '#fef08a', 12, 58, 2.5, 6.5, 0.38);
      }
      if (m.life <= 0) mollies.splice(i, 1);
    }

    // Tracers, particles, sound rings
    for (let i = tracers.length - 1; i >= 0; i--) {
      tracers[i].life -= dt;
      if (tracers[i].life <= 0) tracers.splice(i, 1);
    }
    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.x += pt.vx * dt; pt.y += pt.vy * dt;
      pt.vx *= 0.92; pt.vy *= 0.92;
      pt.life -= dt;
      if (pt.life <= 0) particles.splice(i, 1);
    }
    for (let i = soundRings.length - 1; i >= 0; i--) {
      const sr = soundRings[i];
      sr.life -= dt;
      sr.r = sr.maxR * (1 - sr.life / sr.maxLife);
      if (sr.life <= 0) soundRings.splice(i, 1);
    }

    // Update camera
    updateCamera(dt);

    // Update HUD & overlays
    if (mode === 'playing') {
      updateHUD();
      const me = getMyPlayer();
      const blindAlpha = me && me.alive ? Math.min(0.95, me.flashTime * 0.48) : 0;
      flashOverlay.style.opacity = blindAlpha.toFixed(3);
      damageOverlay.style.opacity = (damageFlash * 0.65).toFixed(3);
    } else {
      flashOverlay.style.opacity = '0';
      damageOverlay.style.opacity = '0';
    }
  }

  function updateCamera(dt) {
    if (mode === 'menu') {
      // Smooth scenic pan clamped inside map bounds so no black border shows
      cam.zoom = Math.max(viewW / 1560, viewH / 1360) * 1.06;
      const halfW = viewW / (2 * cam.zoom);
      const halfH = viewH / (2 * cam.zoom);
      const maxOffX = Math.max(0, MapData.W / 2 - halfW);
      const maxOffY = Math.max(0, MapData.H / 2 - halfH);
      const targetX = MapData.W / 2 + Math.sin(time * 0.14) * maxOffX;
      const targetY = MapData.H / 2 + Math.cos(time * 0.11) * maxOffY;
      cam.x += (targetX - cam.x) * Math.min(1, dt * 1.6);
      cam.y += (targetY - cam.y) * Math.min(1, dt * 1.6);
      return;
    }

    const v = getViewer();
    if (!v) return;
    const fitZoom = Math.min(viewW / MapData.W, viewH / MapData.H) * 0.96;
    let leadX = 0, leadY = 0;
    const isHumanAlive = v.id === myPlayerId && v.alive;
    let scopeZoomBoost = 1.0;
    if (isHumanAlive && !buyMenuOpen && !skinsMenuOpen && v.scopeLevel > 0) {
      const maxLead = v.scopeLevel === 2 ? 420 : 250;
      scopeZoomBoost = v.scopeLevel === 2 ? 2.15 : 1.48;
      const nx = (mouse.x - viewW / 2) / (viewW / 2);
      const ny = (mouse.y - viewH / 2) / (viewH / 2);
      leadX = nx * maxLead;
      leadY = ny * maxLead;
    }
    const targetZoom = fitZoom * scopeZoomBoost;
    cam.zoom += (targetZoom - cam.zoom) * Math.min(1, dt * 6);
    const halfViewW = viewW / (2 * cam.zoom);
    const halfViewH = viewH / (2 * cam.zoom);
    let tx = v.scopeLevel > 0 ? v.x + leadX : MapData.W / 2;
    let ty = v.scopeLevel > 0 ? v.y + leadY : MapData.H / 2;
    if (halfViewW * 2 < MapData.W) tx = Math.max(halfViewW, Math.min(MapData.W - halfViewW, tx));
    else tx = MapData.W / 2;
    if (halfViewH * 2 < MapData.H) ty = Math.max(halfViewH, Math.min(MapData.H - halfViewH, ty));
    else ty = MapData.H / 2;
    cam.x += (tx - cam.x) * Math.min(1, dt * 9);
    cam.y += (ty - cam.y) * Math.min(1, dt * 9);
  }

  // Render full tactical scene
  function render() {
    ctx.save();
    ctx.fillStyle = '#0f1216';
    ctx.fillRect(0, 0, viewW, viewH);

    const shakeX = cam.shake > 0 ? (Math.random() - 0.5) * cam.shake * 2 : 0;
    const shakeY = cam.shake > 0 ? (Math.random() - 0.5) * cam.shake * 2 : 0;

    ctx.translate(viewW / 2 + shakeX, viewH / 2 + shakeY);
    ctx.scale(cam.zoom, cam.zoom);
    ctx.translate(-cam.x, -cam.y);

    // 1. Pre-rendered map canvas (with baked AO, 2.5D walls, textured zones, trees & props!)
    ctx.drawImage(MapData.getStaticCanvas(), 0, 0);

    // 1b. Live Animated Water Caustics, Rolling Ripples & Shoreline Foam!
    if (MapData.floorZones) {
      for (const z of MapData.floorZones) {
        if (z.kind !== 'water') continue;
        ctx.save();
        ctx.beginPath(); ctx.rect(z.x, z.y, z.w, z.h); ctx.clip();
        // Soft animated caustic light bands drifting across the water surface
        const step = 46;
        for (let wy = z.y + 10; wy < z.y + z.h; wy += 28) {
          const drift = ((time * 22) + wy * 0.7) % step;
          for (let wx = z.x - step + drift; wx < z.x + z.w + step; wx += step) {
            const wave = Math.sin(time * 2.1 + wx * 0.04 + wy * 0.05);
            if (wave > 0.15) {
              ctx.fillStyle = `rgba(186, 245, 255, ${(wave - 0.15) * 0.24})`;
              ctx.beginPath();
              ctx.ellipse(wx, wy + Math.sin(time * 1.6 + wx * 0.05) * 3, 18 + wave * 8, 2.8, 0.08, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }
        // Subtle pulsing white shoreline foam lip along top & bottom edges
        const foam = 0.22 + Math.sin(time * 2.8 + z.x * 0.02) * 0.09;
        ctx.strokeStyle = `rgba(224, 247, 255, ${foam})`;
        ctx.lineWidth = 3;
        ctx.strokeRect(z.x + 2, z.y + 2, z.w - 4, z.h - 4);
        ctx.restore();
      }
    }

    // 2. Floor decals (organic multi-droplet blood splatters, scorch craters, brass shells, fallen pixel corpses!)
    const A = window.CSAssets;
    for (const d of decals) {
      ctx.save();
      if ((d.kind === 'corpse_ct' || d.kind === 'corpse_t') && A) {
        const cImg = A.get(d.kind === 'corpse_ct' ? 'ct_dead' : 't_dead');
        if (cImg) {
          ctx.translate(d.x, d.y);
          ctx.rotate(d.rot || 0);
          if (d.flip) ctx.scale(-1, 1);
          ctx.globalAlpha = 0.94;
          const cw = 46;
          const ch = cw * (cImg.height / cImg.width);
          ctx.drawImage(cImg, -cw / 2, -ch / 2, cw, ch);
          ctx.restore();
          continue;
        }
      }
      if (d.kind === 'blood' && d.drops) {
        ctx.fillStyle = 'rgba(128, 18, 18, 0.56)';
        ctx.beginPath(); ctx.ellipse(d.x, d.y, d.r * 0.85, d.r * 0.65, 0.3, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(105, 14, 14, 0.62)';
        for (const dr of d.drops) {
          ctx.beginPath(); ctx.arc(d.x + dr.ox, d.y + dr.oy, dr.r, 0, Math.PI * 2); ctx.fill();
        }
      } else if (d.kind === 'scorch') {
        const sg = ctx.createRadialGradient(d.x, d.y, 4, d.x, d.y, d.r);
        sg.addColorStop(0, 'rgba(14, 12, 10, 0.72)');
        sg.addColorStop(0.55, 'rgba(28, 22, 16, 0.42)');
        sg.addColorStop(1, 'rgba(28, 22, 16, 0)');
        ctx.fillStyle = sg;
        ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.fillStyle = 'rgba(135, 22, 22, 0.45)';
        ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }

    // 2b. Settled & bouncing brass shell casings on the floor!
    if (shells.length > 0) {
      for (const sh of shells) {
        ctx.save();
        ctx.translate(sh.x, sh.y);
        ctx.rotate(sh.rot);
        ctx.globalAlpha = Math.min(0.92, sh.life / 1.5);
        ctx.fillStyle = '#0f1216';
        ctx.fillRect(-sh.len / 2 - 0.5, -1.6, sh.len + 1, 3.2);
        ctx.fillStyle = sh.col;
        ctx.fillRect(-sh.len / 2, -1.1, sh.len, 2.2);
        ctx.fillStyle = 'rgba(255,255,255,0.55)';
        ctx.fillRect(-sh.len / 2 + 0.5, -0.9, sh.len * 0.55, 0.8);
        ctx.restore();
      }
    }

    // 3. Molotov fire puddles
    for (const m of mollies) {
      const a = Math.min(1, m.life / 1.5);
      const grad = ctx.createRadialGradient(m.x, m.y, 6, m.x, m.y, m.radius);
      grad.addColorStop(0, `rgba(254, 240, 138, ${0.85 * a})`);
      grad.addColorStop(0.5, `rgba(249, 115, 22, ${0.72 * a})`);
      grad.addColorStop(1, `rgba(185, 28, 28, 0)`);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.radius * (0.94 + Math.sin(time * 16) * 0.04), 0, Math.PI * 2);
      ctx.fill();
    }

    // 4. Dropped or planted C4 Bomb / Rush Central Tower
    if (mode === 'playing' && gameMode === 'rush' && rushTower) {
      drawRushTower();
    } else if (mode === 'playing' && gameMode === 'practice') {
      // No bomb in Practice mode
    } else if (!bomb.carrierId || bomb.planted) {
      drawBomb();
    }

    // 4b. Express Train Hazard on DE_TRAIN (rails warning + booming locomotive & cars!)
    if (MapData.id === 'train') {
      drawExpressTrain();
    }

    // 5. Grenade bounce trajectory preview when holding slot 4
    const meForPreview = mode === 'playing' ? getMyPlayer() : null;
    if (meForPreview && meForPreview.alive && meForPreview.activeSlot === 4 && !buyMenuOpen && meForPreview.nades[meForPreview.selectedNade] > 0) {
      const kind = meForPreview.selectedNade;
      const fuse = kind === 'flash' ? 1.15 : (kind === 'he' ? 1.3 : (kind === 'smoke' ? 1.15 : 0.95));
      const pts = simulateGrenadeBounce(meForPreview.x, meForPreview.y, meForPreview.angle, getGrenadeThrowSpeed(kind, false), meForPreview.vx, meForPreview.vy, fuse);
      const col = kind === 'smoke' ? 'rgba(203,213,225,0.65)' : (kind === 'flash' ? 'rgba(255,255,255,0.75)' : (kind === 'he' ? 'rgba(251,146,60,0.7)' : 'rgba(239,68,68,0.7)'));
      ctx.save();
      ctx.strokeStyle = col;
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      pts.forEach((pt, idx) => idx === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y));
      ctx.stroke();
      ctx.setLineDash([]);
      const end = pts[pts.length - 1];
      ctx.strokeStyle = col;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(end.x, end.y, kind === 'smoke' ? 42 : 24, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 5b. Flying grenades with motion ribbons & spin
    for (const g of projectiles) {
      const col = g.kind === 'smoke' ? '#cbd5e1' : (g.kind === 'flash' ? '#f8fafc' : (g.kind === 'he' ? '#65a30d' : '#ea580c'));
      if (g.trail && g.trail.length > 1) {
        ctx.save();
        ctx.strokeStyle = g.kind === 'molly' ? 'rgba(249,115,22,0.45)' : 'rgba(255,255,255,0.32)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        g.trail.forEach((pt, idx) => idx === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y));
        ctx.stroke();
        ctx.restore();
      }
      ctx.save();
      ctx.translate(g.x, g.y);
      ctx.rotate(g.spin || 0);
      const nImg = A && A.get(g.kind === 'smoke' ? 'nade_smoke' : (g.kind === 'flash' ? 'nade_flash' : (g.kind === 'he' ? 'nade_he' : null)));
      if (nImg) {
        ctx.drawImage(nImg, -9, -11, 18, 22);
      } else {
        ctx.fillStyle = col;
        ctx.fillRect(-4, -5.5, 8, 11);
        ctx.strokeStyle = '#111';
        ctx.lineWidth = 1.2;
        ctx.strokeRect(-4, -5.5, 8, 11);
      }
      ctx.restore();
    }

    // 5c. Expanding detonation shockwave rings
    for (const ef of effects) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, ef.life / ef.maxLife);
      ctx.strokeStyle = ef.color;
      ctx.lineWidth = ef.width * (ef.life / ef.maxLife);
      ctx.beginPath();
      ctx.arc(ef.x, ef.y, ef.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

  function drawExpressTrain() {
    ctx.save();
    const warning = !trainState.active && trainState.timer <= TRAIN_WARN_TIME;
    const flash = Math.sin(time * 18) > 0;
    // (Real ballast gravel, wooden sleepers & steel rails are baked underneath walls on static canvas!)

    // Flashing red hazard strip & countdown right on the tracks before arrival
    if (warning || trainState.active) {
      ctx.fillStyle = flash ? 'rgba(239, 68, 68, 0.24)' : 'rgba(250, 204, 21, 0.16)';
      ctx.fillRect(60, TRAIN_Y - 45, MapData.W - 120, 90);
      // Crossing beacons along the track
      for (let bx = 200; bx < MapData.W - 120; bx += 280) {
        ctx.fillStyle = flash ? '#ef4444' : '#facc15';
        ctx.beginPath(); ctx.arc(bx, TRAIN_Y - 50, 7, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(bx, TRAIN_Y + 50, 7, 0, Math.PI * 2); ctx.fill();
      }
    }

    // Track timer label inside a crisp dark pill centered on open mid track!
    ctx.font = '800 12px "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    const nextSec = Math.max(0, Math.ceil(trainState.timer));
    const lbl = trainState.active
      ? '🚄 EXPRESS TRAIN!'
      : (warning ? `⚠ TRAIN IN ${nextSec}s — CLEAR TRACKS!` : `RAILWAY · TRAIN IN ${nextSec}s`);
    const tw = ctx.measureText(lbl).width + 18;
    const lx = MapData.W / 2 - 14;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.82)';
    ctx.beginPath(); ctx.roundRect(lx - tw / 2, TRAIN_Y - 70, tw, 22, 6); ctx.fill();
    ctx.fillStyle = (warning || trainState.active) ? (flash ? '#f87171' : '#facc15') : '#e2e8f0';
    ctx.fillText(lbl, lx, TRAIN_Y - 55);

    // Draw moving 4-car freight train (head locomotive + 3 armored cargo cars)
    if (trainState.active) {
      const headX = trainState.x;
      // Glowing headlight cone forward
      const cone = ctx.createLinearGradient(headX, TRAIN_Y, headX + 260, TRAIN_Y);
      cone.addColorStop(0, 'rgba(254, 240, 138, 0.55)');
      cone.addColorStop(1, 'rgba(254, 240, 138, 0)');
      ctx.fillStyle = cone;
      ctx.beginPath();
      ctx.moveTo(headX, TRAIN_Y - 30);
      ctx.lineTo(headX + 260, TRAIN_Y - 68);
      ctx.lineTo(headX + 260, TRAIN_Y + 68);
      ctx.lineTo(headX, TRAIN_Y + 30);
      ctx.closePath();
      ctx.fill();

      const cars = [
        { off: 0, len: 185, fill: '#991b1b', top: '#b91c1c', stripe: '#facc15' },
        { off: 198, len: 175, fill: '#334155', top: '#475569', stripe: '#94a3b8' },
        { off: 386, len: 175, fill: '#1e3a5f', top: '#2563eb', stripe: '#60a5fa' },
        { off: 574, len: 186, fill: '#3f3f46', top: '#52525b', stripe: '#fb923c' },
      ];
      for (const c of cars) {
        const cx = headX - c.off - c.len;
        const cy = TRAIN_Y - TRAIN_H / 2;
        ctx.fillStyle = 'rgba(0,0,0,0.45)';
        ctx.fillRect(cx + 4, cy + 8, c.len, TRAIN_H);
        ctx.fillStyle = c.fill;
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 3;
        ctx.fillRect(cx, cy, c.len, TRAIN_H);
        ctx.strokeRect(cx, cy, c.len, TRAIN_H);
        ctx.fillStyle = c.top;
        ctx.fillRect(cx + 8, cy + 8, c.len - 16, TRAIN_H - 16);
        ctx.fillStyle = c.stripe;
        ctx.fillRect(cx + 12, TRAIN_Y - 5, c.len - 24, 10);
      }
      // Dual headlights on locomotive nose
      ctx.fillStyle = '#fef08a';
      ctx.beginPath(); ctx.arc(headX - 4, TRAIN_Y - 22, 6, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(headX - 4, TRAIN_Y + 22, 6, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  function drawRushTower() {
    if (!rushTower) return;
    const tw = rushTower;
    const pulse = 0.5 + 0.5 * Math.sin(time * 4.5);
    const col = tw.contested ? '#facc15' : (tw.owner === 'CT' ? '#38bdf8' : (tw.owner === 'T' ? '#fb923c' : '#cbd5e1'));
    const fill = tw.contested ? 'rgba(250,204,21,0.14)' : (tw.owner === 'CT' ? 'rgba(56,189,248,0.13)' : (tw.owner === 'T' ? 'rgba(251,146,60,0.13)' : 'rgba(226,232,240,0.08)'));
    ctx.save();
    ctx.translate(tw.x, tw.y);

    // Outer capture zone
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.arc(0, 0, tw.r, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = col;
    ctx.lineWidth = tw.contested ? 4.5 : 3;
    ctx.setLineDash([12, 8]);
    ctx.beginPath();
    ctx.arc(0, 0, tw.r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Capture progress arc
    const pct = Math.abs(tw.progress) / 100;
    if (pct > 0.01) {
      ctx.strokeStyle = tw.progress >= 0 ? '#38bdf8' : '#fb923c';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.arc(0, 0, tw.r + 6, -Math.PI / 2, -Math.PI / 2 + pct * Math.PI * 2);
      ctx.stroke();
    }

    // Central tower base & beacon
    ctx.fillStyle = 'rgba(15,23,42,0.88)';
    ctx.strokeStyle = col;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Inner animated halo
    ctx.strokeStyle = col;
    ctx.globalAlpha = 0.25 + pulse * 0.45;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, 14 + pulse * 10, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;

    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(0, 0, 8, 0, Math.PI * 2);
    ctx.fill();

    // Label
    ctx.font = '800 13px "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#0f172a';
    ctx.fillText(tw.contested ? '⚔ CONTESTED!' : (tw.owner ? `TOWER · ${tw.owner}` : 'CENTRAL TOWER'), 1, -tw.r - 12);
    ctx.fillStyle = col;
    ctx.fillText(tw.contested ? '⚔ CONTESTED!' : (tw.owner ? `TOWER · ${tw.owner}` : 'CENTRAL TOWER'), 0, -tw.r - 13);

    ctx.restore();
  }

  function drawBridges(viewer) {
    if (!MapData.bridges || MapData.bridges.length === 0) return;
    for (const b of MapData.bridges) {
      const viewerUnder = viewer && (viewer.elev || 0) === 0 && MapData.pointInRect(viewer.x, viewer.y, b);
      ctx.save();
      ctx.globalAlpha = viewerUnder ? 0.36 : 0.96;

      // Riveted steel/concrete bridge deck with industrial truss bracing!
      const dg = ctx.createLinearGradient(b.x, b.y, b.orient === 'v' ? b.x + b.w : b.x, b.orient === 'v' ? b.y : b.y + b.h);
      dg.addColorStop(0, '#44505e'); dg.addColorStop(0.5, '#596678'); dg.addColorStop(1, '#3d4754');
      ctx.fillStyle = dg;
      ctx.fillRect(b.x, b.y, b.w, b.h);
      const metImg = window.CSAssets && window.CSAssets.get('tile_metal');
      if (metImg) {
        ctx.globalAlpha = (viewerUnder ? 0.36 : 0.96) * 0.32;
        ctx.fillStyle = ctx.createPattern(metImg, 'repeat');
        ctx.fillRect(b.x + 8, b.y + 8, b.w - 16, b.h - 16);
        ctx.globalAlpha = viewerUnder ? 0.36 : 0.96;
      }

      // Cross-truss structural plate seams
      ctx.strokeStyle = 'rgba(18, 24, 32, 0.42)';
      ctx.lineWidth = 2;
      if (b.orient === 'v') {
        for (let py = b.y + 24; py < b.y + b.h - 12; py += 44) {
          ctx.beginPath(); ctx.moveTo(b.x + 10, py); ctx.lineTo(b.x + b.w - 10, py); ctx.stroke();
        }
      } else {
        for (let px = b.x + 24; px < b.x + b.w - 12; px += 44) {
          ctx.beginPath(); ctx.moveTo(px, b.y + 10); ctx.lineTo(px, b.y + b.h - 10); ctx.stroke();
        }
      }

      // Dashed amber safety lane center stripe
      ctx.strokeStyle = 'rgba(245, 185, 66, 0.72)';
      ctx.lineWidth = 3.5;
      ctx.setLineDash([20, 16]);
      ctx.beginPath();
      if (b.orient === 'v') {
        ctx.moveTo(b.x + b.w / 2, b.y + 24);
        ctx.lineTo(b.x + b.w / 2, b.y + b.h - 24);
      } else {
        ctx.moveTo(b.x + 24, b.y + b.h / 2);
        ctx.lineTo(b.x + b.w - 24, b.y + b.h / 2);
      }
      ctx.stroke();
      ctx.setLineDash([]);

      // Solid armored steel side guardrails with lit top cap & hazard bolts!
      if (b.orient === 'v') {
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(b.x, b.y, 12, b.h);
        ctx.fillRect(b.x + b.w - 12, b.y, 12, b.h);
        ctx.fillStyle = '#64748b';
        ctx.fillRect(b.x + 2, b.y, 3, b.h);
        ctx.fillRect(b.x + b.w - 5, b.y, 3, b.h);
      } else {
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(b.x, b.y, b.w, 12);
        ctx.fillRect(b.x, b.y + b.h - 12, b.w, 12);
        ctx.fillStyle = '#64748b';
        ctx.fillRect(b.x, b.y + 2, b.w, 3);
        ctx.fillRect(b.x, b.y + b.h - 5, b.w, 3);
      }

      // Clean subtle beveled metallic entry/exit ramps (NO awkward raw cyan square!)
      for (const r of (b.ramps || [])) {
        ctx.fillStyle = 'rgba(148, 163, 184, 0.34)';
        ctx.fillRect(r.x, r.y, r.w, r.h);
        ctx.strokeStyle = 'rgba(245, 185, 66, 0.55)';
        ctx.lineWidth = 2;
        ctx.strokeRect(r.x + 2, r.y + 2, r.w - 4, r.h - 4);
      }
      ctx.restore();
    }
  }

    // 6. Multi-layer Players (elev 0 UNDER bridges -> Bridge Decks -> elev 1 ON TOP of bridges!)
    const viewer = getViewer();
    for (const p of players) {
      if (!p.alive || (p.elev || 0) !== 0) continue;
      if (mode === 'playing' && viewer && p.team !== viewer.team) {
        if (isHiddenByBridge(viewer, p)) continue;
        if (!MapData.hasLineOfSight(viewer.x, viewer.y, p.x, p.y, smokes)) continue;
      }
      drawPlayer(p, viewer);
    }

    // 6b. Render upper Bridge Decks over ground players!
    drawBridges(viewer);

    // 6c. Render upper-level players ON TOP of bridges!
    for (const p of players) {
      if (!p.alive || (p.elev || 0) === 0) continue;
      if (mode === 'playing' && viewer && p.team !== viewer.team) {
        if (isHiddenByBridge(viewer, p)) continue;
        if (!MapData.hasLineOfSight(viewer.x, viewer.y, p.x, p.y, smokes)) continue;
      }
      drawPlayer(p, viewer);
    }

    // 7. Bullet tracers
    for (const t of tracers) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, t.life / t.maxLife);
      ctx.strokeStyle = t.color;
      ctx.lineWidth = t.width;
      ctx.beginPath();
      ctx.moveTo(t.x1, t.y1);
      ctx.lineTo(t.x2, t.y2);
      ctx.stroke();
      ctx.restore();
    }

    // 8. Particles
    for (const pt of particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 8b. Dynamic additive radial muzzle-light flashes!
    if (muzzleLights.length > 0) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (const ml of muzzleLights) {
        const a = Math.max(0, ml.life / ml.maxLife);
        const mg = ctx.createRadialGradient(ml.x, ml.y, 2, ml.x, ml.y, ml.r);
        mg.addColorStop(0, `rgba(255, 224, 130, ${0.42 * a})`);
        mg.addColorStop(0.45, `rgba(251, 146, 60, ${0.18 * a})`);
        mg.addColorStop(1, 'rgba(251, 146, 60, 0)');
        ctx.fillStyle = mg;
        ctx.beginPath(); ctx.arc(ml.x, ml.y, ml.r, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }

    // 9. Smoke clouds
    for (const s of smokes) {
      const a = Math.min(0.95, s.life / 2.2);
      ctx.save();
      for (let k = 0; k < 5; k++) {
        const ox = Math.cos(k * 1.25 + time * 0.35) * s.radius * 0.24;
        const oy = Math.sin(k * 1.25 + time * 0.3) * s.radius * 0.24;
        const g = ctx.createRadialGradient(s.x + ox, s.y + oy, 6, s.x + ox, s.y + oy, s.radius * 0.88);
        g.addColorStop(0, `rgba(218, 224, 232, ${0.88 * a})`);
        g.addColorStop(0.65, `rgba(176, 184, 196, ${0.65 * a})`);
        g.addColorStop(1, `rgba(148, 163, 184, 0)`);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(s.x + ox, s.y + oy, s.radius * 0.92, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // 10. Plant / Defuse progress ring in world space
    if (bomb.planterId || bomb.defuserId) {
      const actor = players.find(pl => pl.id === (bomb.planterId || bomb.defuserId));
      const prog = bomb.planterId ? bomb.plantProgress : bomb.defuseProgress;
      if (actor && actor.alive) {
        ctx.save();
        ctx.strokeStyle = 'rgba(0,0,0,0.6)';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.arc(actor.x, actor.y, 26, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = bomb.planterId ? '#f59e0b' : '#38bdf8';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(actor.x, actor.y, 26, -Math.PI / 2, -Math.PI / 2 + prog * Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }

    ctx.restore();

    // 11. Tactical Vision Cone / Fog-of-War overlay (screen space)
    if (mode === 'playing' && viewer) {
      renderFogOfWar(viewer, shakeX, shakeY);
    }

    // 12. Dynamic CS2 Crosshair
    if (mode === 'playing' && !buyMenuOpen && !scoreboardOpen) {
      drawCrosshair();
    }

    // 13. Radar Minimap
    if (mode === 'playing') {
      renderRadar(viewer);
    }
  }

  function drawBomb() {
    ctx.save();
    const c4Img = window.CSAssets && window.CSAssets.get('bomb_c4');
    if (bomb.planted) {
      const urgency = Math.max(0, Math.min(1, 1 - bomb.timer / BOMB_TIME));
      const pulse = Math.sin(time * (5 + urgency * 18)) > 0.25;
      if (pulse) {
        ctx.fillStyle = 'rgba(239, 68, 68, 0.35)';
        ctx.beginPath();
        ctx.arc(bomb.x, bomb.y, 26, 0, Math.PI * 2);
        ctx.fill();
      }
      if (c4Img) {
        ctx.drawImage(c4Img, bomb.x - 14, bomb.y - 16, 28, 32);
      } else {
        ctx.fillStyle = '#292d34';
        ctx.fillRect(bomb.x - 9, bomb.y - 6, 18, 12);
      }
      ctx.fillStyle = pulse ? '#ef4444' : '#7f1d1d';
      ctx.beginPath();
      ctx.arc(bomb.x + 2, bomb.y - 3, 3.2, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(bomb.x, bomb.y, 15 + Math.sin(time * 5) * 2, 0, Math.PI * 2);
      ctx.stroke();
      if (c4Img) {
        ctx.drawImage(c4Img, bomb.x - 12, bomb.y - 14, 24, 28);
      } else {
        ctx.fillStyle = '#ca8a04';
        ctx.fillRect(bomb.x - 8, bomb.y - 5, 16, 10);
      }
    }
    ctx.restore();
  }

  function drawPlayer(p, viewer) {
    const isMe = p.id === myPlayerId;
    const isCT = p.team === 'CT';
    const wObj = p.getActiveWeapon();

    ctx.save();
    ctx.translate(p.x, p.y);

    // Subtle ground shadow
    ctx.fillStyle = 'rgba(0,0,0,0.32)';
    ctx.beginPath();
    ctx.arc(3, 5, PLAYER_R + 1, 0, Math.PI * 2);
    ctx.fill();

    // Teammate highlight ring / me indicator (tinted with equipped skin rarity!) / DM spawn protection shield
    if (p.spawnProtect > 0) {
      ctx.strokeStyle = `rgba(56, 189, 248, ${0.45 + Math.sin(time * 18) * 0.35})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, PLAYER_R + 7, 0, Math.PI * 2);
      ctx.stroke();
    }
    if (isMe) {
      const actSkin = wObj
        ? (wObj.def.melee ? Skins.getKnifeSkin(skinLoadout.knife) : Skins.getWeaponSkin(skinLoadout.weapons[wObj.id] || 'default'))
        : null;
      const isSpecial = actSkin && actSkin.id !== 'default' && actSkin.id !== 'knife_default';
      const ringCol = isSpecial
        ? (actSkin.style === 'cosmic' ? `hsl(${(time * 130) % 360}, 95%, 62%)` : Skins.RARITIES[actSkin.rarity].color)
        : '#f5b942';
      ctx.save();
      if (isSpecial) {
        ctx.shadowColor = ringCol;
        ctx.shadowBlur = 10;
      }
      ctx.strokeStyle = ringCol;
      ctx.lineWidth = isSpecial ? 3.2 : 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, PLAYER_R + 4.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    } else if (viewer && p.team === viewer.team) {
      ctx.strokeStyle = isCT ? 'rgba(94,168,245,0.45)' : 'rgba(232,168,75,0.45)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, PLAYER_R + 3, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Check if player has a crisp pixel-art 4-way sprite loaded!
    const wCat = wObj ? (wObj.def.melee ? 'melee' : (wObj.def.slot === 2 ? 'pistol' : 'rifle')) : 'pistol';
    const isDef = bomb.defuserId === p.id;
    const charFrame = window.CSAssets ? window.CSAssets.getCharFrame(p.team, wCat, p.angle, isDef) : null;
    const hasCustomSkin = isMe && wObj && (
      wObj.def.melee
        ? (skinLoadout.knife && skinLoadout.knife !== 'knife_default')
        : ((skinLoadout.weapons[wObj.id] || 'default') !== 'default')
    );

    if (charFrame) {
      // Crisp 4-way pixel-art operator sprite with subtle walk bob & facing flip!
      const speed = Math.hypot(p.vx || 0, p.vy || 0);
      const bobY = speed > 25 ? Math.abs(Math.sin(time * 13 + p.id)) * 3.0 : 0;
      const drawH = 44;
      const drawW = drawH * (charFrame.img.width / charFrame.img.height);
      ctx.save();
      ctx.translate(0, -bobY - 4);
      if (charFrame.flipX) ctx.scale(-1, 1);
      ctx.drawImage(charFrame.img, -drawW / 2, -drawH / 2, drawW, drawH);
      ctx.restore();

      // Pixel C4 bomb badge on carrier
      if (p.hasBomb) {
        const c4i = window.CSAssets.get('bomb_c4');
        if (c4i) ctx.drawImage(c4i, -20, -24, 14, 17);
      }

      // Draw rotated sighting beam, ALWAYS-DISTINCT weapon silhouette + equipped skin, & pixel muzzle flash!
      ctx.save();
      ctx.rotate(p.angle);
      if (wObj && (wObj.def.sniper || wObj.def.scoped) && p.flashTime < 0.2) {
        const hit = MapData.raycast(p.x + Math.cos(p.angle) * 24, p.y + Math.sin(p.angle) * 24, p.angle, 900);
        ctx.strokeStyle = isCT ? 'rgba(120,190,255,0.28)' : 'rgba(255,100,80,0.28)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(24, 0);
        ctx.lineTo(24 + hit.dist, 0);
        ctx.stroke();
      }
      if (wObj) {
        if (wObj.def.melee) {
          const kSkin = isMe ? Skins.getKnifeSkin(skinLoadout.knife) : Skins.KNIFE_SKINS[0];
          if (isMe && kSkin.id !== 'knife_default') {
            ctx.save();
            ctx.shadowColor = Skins.RARITIES[kSkin.rarity].color;
            ctx.shadowBlur = 12;
            Skins.drawKnifeModel(ctx, kSkin, 1.38, time);
            ctx.restore();
          } else {
            Skins.drawKnifeModel(ctx, kSkin, 1.18, time);
          }
        } else {
          const wSkin = isMe
            ? Skins.getWeaponSkin(skinLoadout.weapons[wObj.id] || 'default')
            : Skins.WEAPON_SKINS[0];
          Skins.drawWeaponInHand(ctx, wObj.id, wSkin, time, isCT);
        }
      }
      // Crisp pixel muzzle flash when firing!
      if (time - (p.lastShotTime || -99) < 0.08 && wObj && !wObj.def.melee) {
        const mf = window.CSAssets.get(((Math.floor(time * 60) + p.id) % 2 === 0) ? 'fx_muzzle1' : 'fx_muzzle2');
        if (mf) ctx.drawImage(mf, 16, -12, 26, 24);
      }
      ctx.restore();
      ctx.restore();
    } else {
      ctx.rotate(p.angle);

      // AWP / Scout / Scoped rifle sighting beam
      if (wObj && (wObj.def.sniper || wObj.def.scoped) && p.flashTime < 0.2) {
        const hit = MapData.raycast(0 + p.x + Math.cos(p.angle) * 26, p.y + Math.sin(p.angle) * 26, p.angle, 900);
        ctx.save();
        ctx.strokeStyle = isCT ? 'rgba(120,190,255,0.22)' : 'rgba(255,100,80,0.22)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(26, 0);
        ctx.lineTo(26 + hit.dist, 0);
        ctx.stroke();
        ctx.restore();
      }

      // Weapon / Knife in hands with unmistakable silhouette & equipped CS2 skin!
      if (wObj) {
        if (wObj.def.melee) {
          const kSkin = isMe ? Skins.getKnifeSkin(skinLoadout.knife) : Skins.KNIFE_SKINS[0];
          if (isMe && kSkin.id !== 'knife_default') {
            ctx.save();
            ctx.shadowColor = Skins.RARITIES[kSkin.rarity].color;
            ctx.shadowBlur = 12;
            Skins.drawKnifeModel(ctx, kSkin, 1.4, time);
            ctx.restore();
          } else {
            Skins.drawKnifeModel(ctx, kSkin, 1.18, time);
          }
        } else {
          const wSkin = isMe
            ? Skins.getWeaponSkin(skinLoadout.weapons[wObj.id] || 'default')
            : Skins.WEAPON_SKINS[0];
          Skins.drawWeaponInHand(ctx, wObj.id, wSkin, time, isCT);
        }
      } else if (p.activeSlot === 4) {
        ctx.fillStyle = '#94a3b8';
        ctx.beginPath();
        ctx.arc(14, 0, 4.5, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.activeSlot === 5) {
        ctx.fillStyle = '#eab308';
        ctx.fillRect(10, -5, 10, 10);
      }

      // Upgraded Tactical Character Graphics (shoulders, vest, backpack/C4, headset, helmet & visor!)
      const bob = Math.hypot(p.vx || 0, p.vy || 0) > 25 ? Math.sin(time * 14 + p.id) * 1.15 : 0;
      ctx.save();
      ctx.translate(bob * 0.4, 0);

      // Rear tactical backpack (or glowing C4 bomb pack if carrying bomb!)
      ctx.fillStyle = p.hasBomb ? '#92400e' : (isCT ? '#0f1f33' : '#3a2713');
      ctx.strokeStyle = '#0a0d12';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(-14.5, -8.5, 8.5, 17, 3);
      ctx.fill();
      ctx.stroke();
      if (p.hasBomb) {
        ctx.fillStyle = Math.sin(time * 8) > 0 ? '#ef4444' : '#facc15';
        ctx.beginPath(); ctx.arc(-11, 0, 2.3, 0, Math.PI * 2); ctx.fill();
      }

      // Armored shoulder pads (pauldrons)
      const padCol = isCT ? '#1e3a5f' : '#6b4720';
      const padTrim = isCT ? '#38bdf8' : '#f59e0b';
      ctx.fillStyle = padCol;
      ctx.strokeStyle = '#0c1016';
      ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.ellipse(-1, -11.5, 8.5, 5.2, -0.18, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(-1, 11.5, 8.5, 5.2, 0.18, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Team accent shoulder stripes
      ctx.strokeStyle = padTrim;
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(-4, -13); ctx.lineTo(3, -12.5); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-4, 13); ctx.lineTo(3, 12.5); ctx.stroke();

      // Detailed shaded torso & Kevlar plate vest
      const vestGrad = ctx.createRadialGradient(-2, -3, 2, -1, 0, 14);
      vestGrad.addColorStop(0, isCT ? '#2d5785' : '#855828');
      vestGrad.addColorStop(1, isCT ? '#13263d' : '#422c13');
      ctx.fillStyle = vestGrad;
      ctx.beginPath();
      ctx.ellipse(-1, 0, 10.8, 12.8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#0b0e14';
      ctx.lineWidth = 1.8;
      ctx.stroke();

      // Headset ear cups (subtle tactical silhouette)
      ctx.fillStyle = '#181e27';
      ctx.fillRect(0.5, -10.8, 4.5, 3.2);
      ctx.fillRect(0.5, 7.6, 4.5, 3.2);

      // Shaded Helmet / Head with crisp specular rim highlight
      const helmGrad = ctx.createRadialGradient(0.5, -3.2, 1.2, 2, 0, 9.5);
      helmGrad.addColorStop(0, isCT ? '#7dd3fc' : '#fcd34d');
      helmGrad.addColorStop(0.45, isCT ? '#3b82f6' : '#d97706');
      helmGrad.addColorStop(1, isCT ? '#1d4ed8' : '#92400e');
      ctx.fillStyle = helmGrad;
      ctx.beginPath();
      ctx.arc(2, 0, 8.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#090c10';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Subtle helmet ridge seam
      ctx.strokeStyle = 'rgba(255,255,255,0.28)';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.arc(2, 0, 6.2, -1.9, -0.5);
      ctx.stroke();

      // Tactical goggles / visor facing indicator
      ctx.fillStyle = isCT ? '#0f172a' : '#27170a';
      ctx.beginPath();
      ctx.roundRect(6.2, -5.6, 4.6, 11.2, 2);
      ctx.fill();
      ctx.fillStyle = isCT ? '#bae6fd' : '#f59e0b';
      ctx.fillRect(7.4, -4.4, 2.6, 3.6);
      ctx.fillRect(7.4, 0.8, 2.6, 3.6);
      ctx.restore();

      ctx.restore();
    }

    // Overhead name & HP bar for teammates (or flashed icon)
    if (mode === 'playing' && viewer && p.team === viewer.team && !isMe) {
      ctx.save();
      ctx.font = '700 10px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(0,0,0,0.65)';
      ctx.fillRect(p.x - 18, p.y - 29, 36, 4);
      ctx.fillStyle = p.hp > 50 ? '#4ade80' : '#f87171';
      ctx.fillRect(p.x - 18, p.y - 29, 36 * (p.hp / 100), 4);
      ctx.fillStyle = 'rgba(255,255,255,0.88)';
      ctx.fillText(p.hasBomb ? `${p.name} [C4]` : p.name, p.x, p.y - 33);
      ctx.restore();
    }
    if (p.flashTime > 0.4) {
      ctx.save();
      ctx.fillStyle = '#fff';
      ctx.font = '900 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('✦', p.x, p.y - 20);
      ctx.restore();
    }
  }

  function renderFogOfWar(viewer, shakeX, shakeY) {
    if (fogCanvas.width !== viewW || fogCanvas.height !== viewH) {
      fogCanvas.width = viewW;
      fogCanvas.height = viewH;
    }
    fogCtx.clearRect(0, 0, viewW, viewH);
    fogCtx.fillStyle = 'rgba(8, 13, 22, 0.40)';
    fogCtx.fillRect(0, 0, viewW, viewH);

    // Cut out visibility polygon from viewer
    const rays = 240;
    const maxD = 1400;
    fogCtx.save();
    fogCtx.globalCompositeOperation = 'destination-out';
    fogCtx.translate(viewW / 2 + shakeX, viewH / 2 + shakeY);
    fogCtx.scale(cam.zoom, cam.zoom);
    fogCtx.translate(-cam.x, -cam.y);

    fogCtx.beginPath();
    for (let i = 0; i <= rays; i++) {
      const ang = (i / rays) * Math.PI * 2;
      const hit = MapData.raycast(viewer.x, viewer.y, ang, maxD);
      let d = hit.dist;
      // Stop slightly at smokes
      if (smokes.length > 0) {
        const dx = Math.cos(ang), dy = Math.sin(ang);
        for (const s of smokes) {
          if (!s.active || s.radius < 20) continue;
          const fx = s.x - viewer.x, fy = s.y - viewer.y;
          const proj = fx * dx + fy * dy;
          if (proj < 0 || proj > d) continue;
          const perp2 = (fx * fx + fy * fy) - proj * proj;
          if (perp2 < (s.radius * 0.72) ** 2) {
            d = Math.min(d, Math.max(0, proj - Math.sqrt(Math.max(0, (s.radius * 0.72) ** 2 - perp2))));
          }
        }
      }
      const px = viewer.x + Math.cos(ang) * d;
      const py = viewer.y + Math.sin(ang) * d;
      if (i === 0) fogCtx.moveTo(px, py);
      else fogCtx.lineTo(px, py);
    }
    fogCtx.closePath();
    const grad = fogCtx.createRadialGradient(viewer.x, viewer.y, 40, viewer.x, viewer.y, maxD);
    grad.addColorStop(0, 'rgba(0,0,0,1)');
    grad.addColorStop(0.82, 'rgba(0,0,0,0.98)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    fogCtx.fillStyle = grad;
    fogCtx.fill();
    fogCtx.restore();

    ctx.drawImage(fogCanvas, 0, 0);
  }

  function drawCrosshair() {
    const me = getMyPlayer();
    const wObjAct = me && me.alive ? me.getActiveWeapon() : null;

    // Authentic CS2 Sniper Scope Reticle Overlay when zoomed in!
    if (me && me.alive && me.scopeLevel > 0 && wObjAct && wObjAct.def.sniper) {
      const cx = mouse.x, cy = mouse.y;
      const lensR = me.scopeLevel === 2 ? Math.min(viewW, viewH) * 0.34 : Math.min(viewW, viewH) * 0.42;

      ctx.save();
      // Circular dark vignette mask outside the sniper lens
      ctx.fillStyle = 'rgba(4, 7, 11, 0.78)';
      ctx.beginPath();
      ctx.rect(0, 0, viewW, viewH);
      ctx.arc(cx, cy, lensR, 0, Math.PI * 2, true);
      ctx.fill('evenodd');

      // Crisp subtle glass tint inside lens
      const glass = ctx.createRadialGradient(cx, cy, lensR * 0.5, cx, cy, lensR);
      glass.addColorStop(0, 'rgba(56, 189, 248, 0.0)');
      glass.addColorStop(0.92, 'rgba(15, 23, 42, 0.14)');
      glass.addColorStop(1, 'rgba(0, 0, 0, 0.65)');
      ctx.fillStyle = glass;
      ctx.beginPath();
      ctx.arc(cx, cy, lensR, 0, Math.PI * 2);
      ctx.fill();

      // Thick black lens rim
      ctx.strokeStyle = '#05070a';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(cx, cy, lensR, 0, Math.PI * 2);
      ctx.stroke();

      // Razor-sharp mil-dot crosshair lines
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.92)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(cx - lensR, cy); ctx.lineTo(cx + lensR, cy);
      ctx.moveTo(cx, cy - lensR); ctx.lineTo(cx, cy + lensR);
      ctx.stroke();

      // Range tick marks
      ctx.lineWidth = 1.3;
      for (let t = 40; t < lensR - 20; t += 44) {
        ctx.beginPath();
        ctx.moveTo(cx - t, cy - 5); ctx.lineTo(cx - t, cy + 5);
        ctx.moveTo(cx + t, cy - 5); ctx.lineTo(cx + t, cy + 5);
        ctx.moveTo(cx - 5, cy - t); ctx.lineTo(cx + 5, cy - t);
        ctx.moveTo(cx - 5, cy + t); ctx.lineTo(cx + 5, cy + t);
        ctx.stroke();
      }

      // Glowing center precision dot
      ctx.fillStyle = me.fireTimer > 0 ? '#facc15' : '#ef4444';
      ctx.beginPath();
      ctx.arc(cx, cy, 2.8, 0, Math.PI * 2);
      ctx.fill();

      // Zoom badge
      ctx.fillStyle = 'rgba(255,255,255,0.82)';
      ctx.font = '800 12px Consolas, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`${me.scopeLevel === 2 ? '2X' : '1X'} SCOPE  ·  RMB`, cx, cy + lensR - 18);

      // Hitmarker X inside scope
      if (hitmarkerTimer > 0) {
        ctx.strokeStyle = hitmarkerHeadshot ? '#facc15' : '#ffffff';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(cx - 10, cy - 10); ctx.lineTo(cx - 4, cy - 4);
        ctx.moveTo(cx + 10, cy - 10); ctx.lineTo(cx + 4, cy - 4);
        ctx.moveTo(cx - 10, cy + 10); ctx.lineTo(cx - 4, cy + 4);
        ctx.moveTo(cx + 10, cy + 10); ctx.lineTo(cx + 4, cy + 4);
        ctx.stroke();
      }
      ctx.restore();
      return;
    }

    let gap = 5;
    if (me && me.alive) {
      const wObj = me.getActiveWeapon();
      const spd = Math.hypot(me.vx, me.vy);
      if (wObj) gap = 4 + (wObj.def.spreadBase + me.spread + (spd / 240) * wObj.def.spreadMove) * 140;
      if (me.scopeLevel > 0) gap = 3; // Tight crisp crosshair for AUG/SG553 scope!
    }
    gap = Math.min(28, Math.max(4, gap));
    const len = 7;

    ctx.save();
    ctx.translate(mouse.x, mouse.y);
    ctx.strokeStyle = 'rgba(0,0,0,0.85)';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(-gap - len, 0); ctx.lineTo(-gap, 0);
    ctx.moveTo(gap, 0); ctx.lineTo(gap + len, 0);
    ctx.moveTo(0, -gap - len); ctx.lineTo(0, -gap);
    ctx.moveTo(0, gap); ctx.lineTo(0, gap + len);
    ctx.stroke();

    ctx.strokeStyle = '#4ade80';
    ctx.lineWidth = 1.8;
    ctx.stroke();

    // Hitmarker X
    if (hitmarkerTimer > 0) {
      ctx.strokeStyle = hitmarkerHeadshot ? '#facc15' : '#ffffff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-8, -8); ctx.lineTo(-3, -3);
      ctx.moveTo(8, -8); ctx.lineTo(3, -3);
      ctx.moveTo(-8, 8); ctx.lineTo(-3, 3);
      ctx.moveTo(8, 8); ctx.lineTo(3, 3);
      ctx.stroke();
    }
    ctx.restore();
  }

  function renderRadar(viewer) {
    const rw = radarCanvas.width, rh = radarCanvas.height;
    const sx = rw / MapData.W, sy = rh / MapData.H;
    rctx.drawImage(MapData.getRadarCanvas(rw, rh), 0, 0);

    // Sound ripples
    for (const sr of soundRings) {
      if (viewer && sr.team === viewer.team) continue;
      rctx.save();
      rctx.globalAlpha = Math.max(0, sr.life / sr.maxLife) * 0.65;
      rctx.strokeStyle = '#f87171';
      rctx.lineWidth = 1.5;
      rctx.beginPath();
      rctx.arc(sr.x * sx, sr.y * sy, sr.r * sx, 0, Math.PI * 2);
      rctx.stroke();
      rctx.restore();
    }

    // Smokes on radar
    for (const s of smokes) {
      rctx.fillStyle = 'rgba(203, 213, 225, 0.58)';
      rctx.beginPath();
      rctx.arc(s.x * sx, s.y * sy, s.radius * sx, 0, Math.PI * 2);
      rctx.fill();
    }

    // Live Express Train track & train on radar (DE_TRAIN)
    if (MapData.id === 'train') {
      const warning = !trainState.active && trainState.timer <= TRAIN_WARN_TIME;
      rctx.save();
      rctx.fillStyle = warning ? 'rgba(239,68,68,0.45)' : 'rgba(148,163,184,0.28)';
      rctx.fillRect(60 * sx, (TRAIN_Y - 40) * sy, (MapData.W - 120) * sx, 80 * sy);
      if (trainState.active) {
        rctx.fillStyle = '#ef4444';
        rctx.fillRect((trainState.x - TRAIN_LEN) * sx, (TRAIN_Y - 38) * sy, TRAIN_LEN * sx, 76 * sy);
      }
      rctx.restore();
    }

    // Bomb or Rush Central Tower on radar
    if (mode === 'playing' && gameMode === 'rush' && rushTower) {
      const tw = rushTower;
      rctx.save();
      rctx.strokeStyle = tw.contested ? '#facc15' : (tw.owner === 'CT' ? '#38bdf8' : (tw.owner === 'T' ? '#fb923c' : '#e2e8f0'));
      rctx.lineWidth = 2;
      rctx.beginPath();
      rctx.arc(tw.x * sx, tw.y * sy, tw.r * sx, 0, Math.PI * 2);
      rctx.stroke();
      rctx.fillStyle = rctx.strokeStyle;
      rctx.beginPath();
      rctx.arc(tw.x * sx, tw.y * sy, 4.2, 0, Math.PI * 2);
      rctx.fill();
      rctx.restore();
    } else if (mode === 'playing' && gameMode === 'practice') {
      // No bomb dot on radar in Practice mode
    } else if (bomb.planted || (viewer && viewer.team === 'T') || !bomb.carrierId) {
      rctx.fillStyle = bomb.planted ? '#ef4444' : '#facc15';
      rctx.beginPath();
      rctx.arc(bomb.x * sx, bomb.y * sy, bomb.planted ? 4.5 : 3.5, 0, Math.PI * 2);
      rctx.fill();
    }

    // Teammates & spotted enemies
    const team = viewer ? viewer.team : 'CT';
    const allies = players.filter(p => p.alive && p.team === team);
    for (const p of players) {
      if (!p.alive) continue;
      if (p.team === team) {
        rctx.fillStyle = p.id === myPlayerId ? '#f5b942' : (team === 'CT' ? '#5ea8f5' : '#e8a84b');
        rctx.beginPath();
        rctx.arc(p.x * sx, p.y * sy, p.id === myPlayerId ? 4 : 3.2, 0, Math.PI * 2);
        rctx.fill();
      } else {
        // Enemy visible if ANY alive teammate has LOS (and not hidden by bridge over/under!)
        const spotted = allies.some(a => !isHiddenByBridge(a, p) && MapData.hasLineOfSight(a.x, a.y, p.x, p.y, smokes));
        if (spotted) {
          rctx.fillStyle = '#ef4444';
          rctx.beginPath();
          rctx.arc(p.x * sx, p.y * sy, 3.6, 0, Math.PI * 2);
          rctx.fill();
        }
      }
    }

    // Viewer FOV wedge
    if (viewer && viewer.alive) {
      rctx.save();
      rctx.translate(viewer.x * sx, viewer.y * sy);
      rctx.rotate(viewer.angle);
      rctx.fillStyle = 'rgba(255,255,255,0.14)';
      rctx.beginPath();
      rctx.moveTo(0, 0);
      rctx.arc(0, 0, 26, -0.55, 0.55);
      rctx.closePath();
      rctx.fill();
      rctx.restore();
    }
  }

  // HUD Updates
  function formatTime(sec) {
    const s = Math.max(0, Math.ceil(sec));
    return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  }

  function updateTopHUD() {
    if (mode === 'playing' && gameMode === 'practice') {
      const me = getMyPlayer();
      ui.ctScore.textContent = me ? me.kills : 0;
      ui.tScore.textContent = players.filter(p => p.isBot && p.alive).length;
    } else if (mode === 'playing' && gameMode === 'rush' && rushTower) {
      ui.ctScore.textContent = `${Math.floor(rushTower.ctTime)}s`;
      ui.tScore.textContent = `${Math.floor(rushTower.tTime)}s`;
    } else if (mode === 'playing' && gameMode === 'dm') {
      const ctKills = players.filter(p => p.team === 'CT').reduce((s, p) => s + p.kills, 0);
      const tKills = players.filter(p => p.team === 'T').reduce((s, p) => s + p.kills, 0);
      ui.ctScore.textContent = ctKills;
      ui.tScore.textContent = tKills;
    } else {
      ui.ctScore.textContent = scores.CT;
      ui.tScore.textContent = scores.T;
    }
    ui.ctPips.innerHTML = players.filter(p => p.team === 'CT')
      .map(p => `<div class="pip ct ${p.alive ? '' : 'dead'} ${p.id === myPlayerId ? 'me' : ''}">${p.alive ? (p.id === myPlayerId ? '★' : 'C') : '✕'}</div>`).join('');
    const showBombPip = mode === 'menu' || getModeConfig().hasBomb;
    ui.tPips.innerHTML = players.filter(p => p.team === 'T')
      .map(p => `<div class="pip t ${p.alive ? '' : 'dead'} ${p.id === myPlayerId ? 'me' : ''}">${p.alive ? ((showBombPip && p.hasBomb) ? 'B' : (p.id === myPlayerId ? '★' : 'T')) : '✕'}</div>`).join('');
  }

  function updateHUD() {
    const me = getMyPlayer();
    const viewer = getViewer();
    if (!me || !viewer) return;

    // Timer & phase
    if (gameMode === 'practice') {
      const hsPct = me.kills > 0 ? Math.round((me.headshots / me.kills) * 100) : 0;
      ui.roundTimer.textContent = '∞';
      ui.roundTimer.classList.remove('planted');
      ui.phaseLabel.textContent = `PRACTICE · ${me.kills} KILLS · ${hsPct}% HS`;
      updateTopHUD();
    } else if (gameMode === 'rush' && rushTower) {
      ui.roundTimer.textContent = rushTower.overtime ? 'OT!' : formatTime(roundTimer);
      ui.roundTimer.classList.toggle('planted', rushTower.contested || rushTower.overtime);
      ui.phaseLabel.textContent = rushTower.contested
        ? '⚔ CONTESTED'
        : (rushTower.owner ? `TOWER: ${rushTower.owner}` : 'TOWER: NEUTRAL');
      updateTopHUD();
    } else if (gameMode === 'dm') {
      ui.roundTimer.textContent = formatTime(roundTimer);
      ui.roundTimer.classList.remove('planted');
      ui.phaseLabel.textContent = `DM · ${me.kills}/${DM_KILL_GOAL} KILLS`;
    } else if (bomb.planted) {
      ui.roundTimer.textContent = formatTime(bomb.timer);
      ui.roundTimer.classList.add('planted');
      ui.phaseLabel.textContent = `C4 · SITE ${bomb.site}`;
    } else if (phase === 'buy') {
      ui.roundTimer.textContent = formatTime(phaseTimer);
      ui.roundTimer.classList.remove('planted');
      ui.phaseLabel.textContent = 'BUY PHASE';
    } else {
      const cfg = getModeConfig();
      ui.roundTimer.textContent = formatTime(roundTimer);
      ui.roundTimer.classList.remove('planted');
      ui.phaseLabel.textContent = `${cfg.id === 'comp' ? 'ROUND' : cfg.label + ' · R'} ${roundNum} / ${cfg.winRounds * 2 - 2}`;
    }

    const onBridge = MapData.getBridgeAt && MapData.getBridgeAt(viewer.x, viewer.y);
    const elevTag = onBridge ? ((viewer.elev || 0) === 1 ? '  ▲ ON BRIDGE' : '  ▼ UNDER BRIDGE') : '';
    ui.calloutLabel.textContent = MapData.getCallout(viewer.x, viewer.y) + elevTag;

    // Close buy menu immediately if player dies or buy window ends
    if (buyMenuOpen && (!me.alive || !canPlayerBuy(me))) {
      closeBuyMenu();
    }

    // Buy prompt
    const canBuy = canPlayerBuy(me);
    if (canBuy && !buyMenuOpen && me.alive) {
      ui.buyPrompt.classList.remove('hidden');
      ui.buyPromptTime.textContent = (gameMode === 'dm' || gameMode === 'rush' || gameMode === 'practice') ? 'SWAP GUN' : `${Math.ceil(buyWindowTimer)}s left`;
    } else {
      ui.buyPrompt.classList.add('hidden');
    }
    if (buyMenuOpen) {
      ui.buyTimerBadge.textContent = gameMode === 'dm' ? 'DM FREE' : (gameMode === 'rush' ? 'RUSH FREE' : (gameMode === 'practice' ? 'PRACTICE' : `${Math.ceil(buyWindowTimer)}s`));
      ui.buyMoney.textContent = `$${me.money}`;
    }

    // Plant / Defuse action prompt
    let prompt = '';
    if (me.alive && phase === 'live') {
      if (me.team === 'T' && me.hasBomb && !bomb.planted && MapData.getSiteAt(me.x, me.y)) {
        prompt = bomb.planterId === me.id ? 'PLANTING C4...' : 'HOLD [E] TO PLANT C4';
      } else if (me.team === 'CT' && bomb.planted && Math.hypot(me.x - bomb.x, me.y - bomb.y) < 58) {
        prompt = bomb.defuserId === me.id
          ? `DEFUSING${me.hasKit ? ' (KIT)' : ''}...`
          : `HOLD [E] TO DEFUSE${me.hasKit ? ' (5s)' : ' (10s)'}`;
      }
    }
    if (prompt) {
      ui.actionPrompt.textContent = prompt;
      ui.actionPrompt.classList.remove('hidden');
    } else {
      ui.actionPrompt.classList.add('hidden');
    }

    // Spectator / Respawn indicator
    if (!me.alive && viewer) {
      ui.specBanner.classList.remove('hidden');
      ui.specName.textContent = gameMode === 'dm'
        ? `RESPAWNING IN ${Math.max(0.1, me.respawnTimer).toFixed(1)}s...`
        : `SPECTATING ${viewer.name}`;
    } else {
      ui.specBanner.classList.add('hidden');
    }

    // Stats card (show viewed player)
    ui.hpValue.textContent = Math.ceil(viewer.hp);
    ui.hpBarFill.style.width = `${Math.max(0, viewer.hp)}%`;
    ui.hpBarFill.style.background = viewer.hp > 50 ? '#4ade80' : (viewer.hp > 25 ? '#facc15' : '#f87171');
    ui.armorValue.textContent = Math.ceil(viewer.armor);
    ui.armorIcon.textContent = viewer.helmet ? '⛨' : '◈';
    ui.moneyValue.textContent = `$${me.money}`;

    // Active weapon & slots
    const wObj = viewer.getActiveWeapon();
    if (viewer.activeSlot === 4) {
      const u = UTILITY[viewer.selectedNade];
      ui.weaponName.textContent = u ? u.name : 'GRENADE';
      ui.ammoClip.textContent = viewer.nades[viewer.selectedNade] || 0;
      ui.ammoReserve.textContent = 'UTL';
    } else if (viewer.activeSlot === 5) {
      ui.weaponName.textContent = 'C4 EXPLOSIVE';
      ui.ammoClip.textContent = '1';
      ui.ammoReserve.textContent = 'SITE';
    } else if (wObj) {
      if (wObj.def.melee && viewer.id === myPlayerId) {
        const kSkin = Skins.getKnifeSkin(skinLoadout.knife);
        ui.weaponName.textContent = kSkin.name;
        ui.weaponName.style.color = Skins.RARITIES[kSkin.rarity].color;
      } else if (viewer.id === myPlayerId && !viewer.reloading) {
        const wSkin = Skins.getWeaponSkin(skinLoadout.weapons[wObj.id] || 'default');
        ui.weaponName.textContent = wSkin.id === 'default' ? wObj.def.name : `${wObj.def.name} | ${wSkin.name}`;
        ui.weaponName.style.color = wSkin.id === 'default' ? '#98a2b3' : Skins.RARITIES[wSkin.rarity].color;
      } else {
        ui.weaponName.textContent = viewer.reloading ? 'RELOADING...' : wObj.def.name;
        ui.weaponName.style.color = '#98a2b3';
      }
      if (wObj.def.zeus) {
        const ready = (viewer.zeusCooldown || 0) <= 0;
        ui.ammoClip.textContent = ready ? '⚡' : `${Math.ceil(viewer.zeusCooldown)}s`;
        ui.ammoClip.style.color = ready ? '#38bdf8' : '#fb923c';
        ui.ammoReserve.textContent = ready ? 'READY' : 'CHARGE';
      } else {
        ui.ammoClip.textContent = wObj.def.melee ? '—' : wObj.clip;
        ui.ammoClip.style.color = wObj.def.melee
          ? ''
          : (viewer.reloading ? '#facc15' : (wObj.clip === 0 ? '#ef4444' : (wObj.clip <= Math.ceil(wObj.def.mag * 0.25) ? '#fb923c' : '')));
        ui.ammoReserve.textContent = wObj.def.melee ? '—' : (viewer.reloading ? 'RELOAD' : wObj.reserve);
      }
    }

    const chips = [];
    if (viewer.primary) chips.push(`<span class="slot-chip ${viewer.activeSlot === 1 ? 'active' : ''}">1 ${viewer.primary.def.short}</span>`);
    if (viewer.pistol) chips.push(`<span class="slot-chip ${viewer.activeSlot === 2 ? 'active' : ''}">2 ${viewer.pistol.def.short}</span>`);
    chips.push(`<span class="slot-chip ${viewer.activeSlot === 3 ? 'active' : ''}">3 KNIFE</span>`);
    if (viewer.totalNades() > 0) chips.push(`<span class="slot-chip ${viewer.activeSlot === 4 ? 'active' : ''}">4 UTIL(${viewer.totalNades()})</span>`);
    if (viewer.hasBomb) chips.push(`<span class="slot-chip ${viewer.activeSlot === 5 ? 'active' : ''}">5 C4</span>`);
    if (viewer.zeus) {
      const zCd = Math.ceil(viewer.zeusCooldown || 0);
      chips.push(`<span class="slot-chip ${viewer.activeSlot === 6 ? 'active' : ''}">6 ZEUS${zCd > 0 ? `(${zCd}s)` : ''}</span>`);
    }
    ui.slotsRow.innerHTML = chips.join('');

    // Auto-enable clean mobile combat HUD (hide radar & bottom bars after buying so map is HUGE!)
    const mobMiniEl = document.getElementById('mobMiniStats');
    const isTouch = document.body.classList.contains('touch-mode');
    const autoClean = isTouch && mode === 'playing' && !buyMenuOpen && phase === 'live' && (mobHudForceShow === false);
    document.body.classList.toggle('mob-clean', autoClean);
    if (mobMiniEl) {
      mobMiniEl.classList.toggle('hidden', !autoClean);
      if (autoClean) {
        const hpEl = document.getElementById('mobHpVal');
        const amEl = document.getElementById('mobAmmoVal');
        if (hpEl) hpEl.textContent = `❤ ${Math.max(0, Math.round(viewer.hp))}`;
        if (amEl) {
          const aw = viewer.getActiveWeapon();
          amEl.textContent = !aw ? '—' : (aw.def.zeus ? ((viewer.zeusCooldown || 0) <= 0 ? '⚡ RDY' : `⚡ ${Math.ceil(viewer.zeusCooldown)}s`) : (aw.def.melee ? 'KNIFE' : (viewer.reloading ? 'RELOAD' : `${aw.clip}/${aw.reserve}`)));
        }
      }
    }
  }

  function canPlayerBuy(p) {
    if (!p || !p.alive || mode !== 'playing') return false;
    if (gameMode === 'dm' || gameMode === 'rush' || gameMode === 'practice') return true;
    if (phase === 'buy') return true;
    if (phase === 'live' && buyWindowTimer > 0) {
      return Math.hypot(p.x - p.spawnPos.x, p.y - p.spawnPos.y) < 230;
    }
    return false;
  }

  let buyPadCol = 0;
  let buyPadRow = 0;

  function getBuyColBtns() {
    if (!buyGridEl) return [];
    return Array.from(buyGridEl.querySelectorAll('.buy-col'))
      .map(col => Array.from(col.querySelectorAll('.buy-item')))
      .filter(arr => arr.length > 0);
  }

  function applyBuyPadFocus(showPreview = true) {
    const cols = getBuyColBtns();
    if (!cols.length) return null;
    buyGridEl.querySelectorAll('.buy-item.pad-focus').forEach(el => el.classList.remove('pad-focus'));
    buyPadCol = ((buyPadCol % cols.length) + cols.length) % cols.length;
    const colBtns = cols[buyPadCol];
    buyPadRow = Math.max(0, Math.min(colBtns.length - 1, buyPadRow));
    const btn = colBtns[buyPadRow];
    if (btn) {
      btn.classList.add('pad-focus');
      try { btn.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch (_) {}
      if (showPreview) {
        updateBuyHoverPreview((btn.dataset.kind || 'wpn') === 'wpn' ? btn.dataset.buy : null);
      }
    }
    return btn;
  }

  function moveBuyPadFocus(dCol, dRow) {
    const cols = getBuyColBtns();
    if (!cols.length) return;
    if (dCol !== 0) {
      buyPadCol = (buyPadCol + dCol + cols.length) % cols.length;
      buyPadRow = Math.min(buyPadRow, cols[buyPadCol].length - 1);
    }
    if (dRow !== 0) {
      const len = cols[buyPadCol].length;
      buyPadRow = (buyPadRow + dRow + len) % len;
    }
    applyBuyPadFocus(true);
  }

  function openBuyMenu() {
    const me = getMyPlayer();
    if (!canPlayerBuy(me)) return;
    buyMenuOpen = true;
    buyMenuEl.classList.remove('hidden');
    canvas.classList.add('show-cursor');
    renderBuyMenu();
    if (gamepadState.connected) applyBuyPadFocus(true);
  }

  function closeBuyMenu() {
    buyMenuOpen = false;
    buyMenuEl.classList.add('hidden');
    if (mode === 'playing') canvas.classList.remove('show-cursor');
  }

  function updateBuyHoverPreview(wpnId) {
    if (!buyPreviewBarEl || !buyPreviewCanvas) return;
    const def = wpnId ? WEAPONS[wpnId] : null;
    if (!def) {
      buyHoverWeaponId = null;
      buyPreviewBarEl.classList.add('hidden');
      return;
    }
    buyHoverWeaponId = wpnId;
    const skinId = skinLoadout.weapons[wpnId] || 'default';
    const skinObj = Skins.getWeaponSkin(skinId);
    const rar = Skins.RARITIES[skinObj.rarity] || { label: 'DEFAULT', color: '#94a3b8' };
    document.getElementById('bpWeaponName').textContent = def.name;
    document.getElementById('bpPrice').textContent = `$${def.cost}`;
    const skEl = document.getElementById('bpSkinName');
    skEl.textContent = `Equipped Skin: ${skinObj.name}`;
    skEl.style.color = rar.color;
    const rarEl = document.getElementById('bpRarity');
    rarEl.textContent = rar.label;
    rarEl.style.color = rar.color;
    rarEl.style.borderColor = `${rar.color}88`;
    rarEl.style.background = `${rar.color}22`;
    document.getElementById('bpStats').textContent = `DMG ${def.damage}  ·  MAG ${def.mag}/${def.reserve}  ·  RPM ${Math.round(60 / def.fireRate)}  ·  SPD ${def.moveSpeed}`;
    buyPreviewBarEl.classList.remove('hidden');
    Skins.renderPreview(buyPreviewCanvas, wpnId, skinObj, false, time, (getMyPlayer()?.team || chosenSide) === 'CT');
  }

  function renderBuyMenu() {
    const me = getMyPlayer();
    if (!me) return;
    ui.buySideLabel.textContent = me.team === 'CT' ? 'COUNTER-TERRORIST' : 'TERRORIST';
    ui.buyMoney.textContent = `$${me.money}`;

    const cols = getBuyColumns(me.team);
    buyGridEl.innerHTML = cols.map(col => {
      const itemsHtml = col.items.map(item => {
        const isGear = item.kind === 'gear';
        const isNade = item.kind === 'nade';
        let owned = false;
        let cost = item.cost;

        if (isGear) {
          if (item.id === 'kevlar') owned = me.armor >= 95;
          else if (item.id === 'helmet') {
            owned = me.armor >= 95 && me.helmet;
            if (me.armor >= 95 && !me.helmet) cost = 350;
          } else if (item.id === 'kit') owned = me.hasKit;
        } else if (isNade) {
          owned = (me.nades[item.id] || 0) >= item.max;
        } else {
          owned = (me.primary && me.primary.id === item.id) || (me.pistol && me.pistol.id === item.id);
        }

        const disabled = owned || me.money < cost;
        const kind = item.kind || 'wpn';
        let iconHtml = '';
        if (kind === 'wpn' && WEAPONS[item.id]) {
          iconHtml = `<canvas class="buy-item-icon-cv" width="110" height="44" data-wpn-icon="${item.id}"></canvas>`;
        } else if (kind === 'nade' && item.id === 'molly') {
          iconHtml = `<svg class="buy-item-svg" viewBox="0 0 28 28" aria-hidden="true"><path d="M13 3c2 2 4 4 3 7 1-1 2.5-1.5 2.5-1.5s.5 3.5-2.5 5.5c-2.8 1.8-6.5-.2-5.5-4.5C11 7.5 13 6 13 3z" fill="#fb923c"/><path d="M13.6 6.2c1 1.2 2 2.4 1.2 4.2-.8 1.8-2.6 1.2-2.4-.8.2-1.4 1-2.2 1.2-3.4z" fill="#fef08a"/><rect x="11.5" y="11" width="5" height="4" rx="1" fill="#7c2d12"/><path d="M9.5 15h9l1.8 4.2V25a2 2 0 0 1-2 2h-8.6a2 2 0 0 1-2-2v-5.8L9.5 15z" fill="#92400e" stroke="#451a03" stroke-width="1.3"/><path d="M8.5 20.5h11V24a1.5 1.5 0 0 1-1.5 1.5h-8A1.5 1.5 0 0 1 8.5 24v-3.5z" fill="#ea580c" opacity="0.72"/></svg>`;
        } else {
          const iconSrc = window.CSAssets ? window.CSAssets.getWeaponIconSrc(item.id, kind) : null;
          iconHtml = iconSrc ? `<img class="buy-item-icon" src="${iconSrc}" alt="" />` : '';
        }
        return `<button class="buy-item ${owned ? 'owned' : ''} ${disabled && !owned ? 'unavail' : ''}" data-buy="${item.id}" data-kind="${kind}" data-disabled="${disabled ? '1' : '0'}">
          <div class="buy-item-top">
            <span class="buy-item-name-wrap">${iconHtml}<span>${item.name}</span></span>
            <span class="buy-item-price">${owned ? 'OWNED' : `$${cost}`}</span>
          </div>
          <span class="buy-item-desc">${item.desc || ''}</span>
        </button>`;
      }).join('');
      return `<div class="buy-col"><div class="buy-col-title">${col.title}</div>${itemsHtml}</div>`;
    }).join('');

    buyGridEl.querySelectorAll('canvas[data-wpn-icon]').forEach(cv => {
      const wid = cv.dataset.wpnIcon;
      const sk = Skins.getWeaponSkin(skinLoadout.weapons[wid] || 'default');
      Skins.renderMiniWeaponIcon(cv, wid, sk);
    });

    buyGridEl.querySelectorAll('.buy-item').forEach(btn => {
      btn.addEventListener('click', () => {
        if (btn.dataset.disabled === '1') return;
        buyItem(btn.dataset.buy, btn.dataset.kind);
      });
      if ((btn.dataset.kind || 'wpn') === 'wpn') {
        btn.addEventListener('mouseenter', () => updateBuyHoverPreview(btn.dataset.buy));
      } else {
        btn.addEventListener('mouseenter', () => updateBuyHoverPreview(null));
      }
    });
    if (buyHoverWeaponId && WEAPONS[buyHoverWeaponId]) {
      updateBuyHoverPreview(buyHoverWeaponId);
    } else {
      updateBuyHoverPreview(null);
    }
    if (buyMenuOpen && gamepadState.connected) {
      applyBuyPadFocus(false);
    }
  }

  function buyItem(id, kind) {
    const me = getMyPlayer();
    if (!canPlayerBuy(me)) return;

    if (kind === 'gear') {
      const u = UTILITY[id];
      if (!u) return;
      if (id === 'kevlar' && me.money >= 650 && me.armor < 95) {
        me.money -= 650; me.armor = 100;
      } else if (id === 'helmet') {
        const cost = me.armor >= 95 && !me.helmet ? 350 : 1000;
        if (me.money >= cost && !(me.armor >= 95 && me.helmet)) {
          me.money -= cost; me.armor = 100; me.helmet = true;
        }
      } else if (id === 'kit' && me.team === 'CT' && !me.hasKit && me.money >= 400) {
        me.money -= 400; me.hasKit = true;
      }
    } else if (kind === 'nade') {
      const u = UTILITY[id];
      if (u && (me.nades[id] || 0) < u.max && me.money >= u.cost) {
        me.money -= u.cost;
        me.nades[id] = (me.nades[id] || 0) + 1;
        me.selectedNade = id;
      }
    } else {
      const w = WEAPONS[id];
      if (w && me.money >= w.cost) {
        me.money -= w.cost;
        me.giveWeapon(id, true);
        // Save player's favorite equipped primary/pistol so it auto-equips across matches & reloads!
        if (w.slot === 1) skinLoadout.favPrimary = id;
        else if (w.slot === 2) skinLoadout.favPistol = id;
        saveSkinLoadout();
      }
    }
    Audio.playBuy();
    renderBuyMenu();
    updateHUD();
  }

  function autoBuy() {
    const me = getMyPlayer();
    if (!canPlayerBuy(me)) return;
    BotAI.botBuy(me, roundNum);
    me.equipSlot(me.primary ? 1 : 2);
    Audio.playBuy();
    renderBuyMenu();
    updateHUD();
  }

  function buildStatsTable(showStatus) {
    const roundsPlayed = Math.max(1, scores.CT + scores.T);
    const makeTable = (team, title, cls) => {
      const rows = players
        .filter(p => p.team === team)
        .sort((a, b) => (b.kills * 100 + b.damageDealt * 0.2) - (a.kills * 100 + a.damageDealt * 0.2))
        .map(p => {
          const adr = Math.round(p.damageDealt / roundsPlayed);
          const hs = p.kills > 0 ? Math.round((p.headshots / p.kills) * 100) : 0;
          const mvp = p.mvps > 0 ? `<span class="mvp-tag">★${p.mvps}</span>` : '';
          const statusCell = showStatus ? `<td>${p.alive ? 'ALIVE' : 'DEAD'}</td>` : '';
          const moneyCell = showStatus ? `<td>$${p.money}</td>` : '';
          return `<tr class="${p.id === myPlayerId ? 'me' : ''} ${showStatus && !p.alive ? 'dead' : ''}">
            <td>${p.name}${showStatus && p.hasBomb ? ' [C4]' : ''}${mvp}</td>
            ${statusCell}
            <td>${p.kills}</td>
            <td>${p.assists}</td>
            <td>${p.deaths}</td>
            <td>${adr}</td>
            <td>${hs}%</td>
            ${moneyCell}
          </tr>`;
        }).join('');
      const stTh = showStatus ? '<th>STATUS</th>' : '';
      const mnTh = showStatus ? '<th>$</th>' : '';
      return `<div class="${cls}">${title}</div>
        <table class="sb-table">
          <thead><tr><th>PLAYER</th>${stTh}<th>K</th><th>A</th><th>D</th><th>ADR</th><th>HS%</th>${mnTh}</tr></thead>
          <tbody>${rows}</tbody>
        </table>`;
    };
    return makeTable('CT', 'COUNTER-TERRORISTS', 'sb-ct-title') + makeTable('T', 'TERRORISTS', 'sb-t-title');
  }

  function renderScoreboard() {
    const sbMap = document.getElementById('sbMapName');
    if (sbMap) sbMap.textContent = MapData.name || 'DE_DUST2';
    ui.sbScoreText.textContent = `CT ${scores.CT} : ${scores.T} T`;
    ui.sbRoundText.textContent = `ROUND ${roundNum}`;
    ui.sbTables.innerHTML = buildStatsTable(true);
  }

  function updateMenuRankCard() {
    const isPractice = gameMode === 'practice';
    const ms = isPractice ? null : getModeStats(gameMode);
    const mvps = ms ? (ms.mvps || 0) : 0;
    const tier = getRankTier(mvps);
    const next = getNextRankTier(mvps);
    const badge = document.getElementById('menuRankBadge');
    const nameEl = document.getElementById('menuRankName');
    const metaEl = document.getElementById('menuRankMeta');
    const eloEl = document.getElementById('menuRankElo');
    if (!badge) return;
    if (isPractice) {
      badge.textContent = 'PR';
      badge.style.color = '#4ade80';
      badge.style.borderColor = '#4ade80';
      badge.style.background = 'rgba(74,222,128,0.15)';
      nameEl.textContent = 'PRACTICE · UNRANKED';
      nameEl.style.color = '#4ade80';
      metaEl.textContent = `10 moving passive bots · 🎯 ${profile.totalKills || 0} total kills`;
      eloEl.textContent = 'AIM';
      return;
    }
    const mInfo = RANK_MODES.find(m => m.id === gameMode) || RANK_MODES[0];
    badge.textContent = tier.code;
    badge.style.color = tier.color;
    badge.style.borderColor = tier.color;
    badge.style.background = `${tier.color}26`;
    nameEl.textContent = `${mInfo.label.toUpperCase()} · ${tier.name}`;
    nameEl.style.color = tier.color;
    const modeKills = ms.kills || 0;
    metaEl.textContent = next
      ? `${ms.wins}W · ${ms.losses}L · 🎯 ${modeKills} kills · Next: ${next.name} (${mvps}/${next.min})`
      : `${ms.wins}W · ${ms.losses}L · 🎯 ${modeKills} kills · MAX RANK!`;
    eloEl.textContent = `★ ${mvps}`;
  }

  function openRankings(modeTab) {
    if (modeTab && RANK_MODES.some(m => m.id === modeTab)) selectedRankMode = modeTab;
    else if (!modeTab && RANK_MODES.some(m => m.id === gameMode)) selectedRankMode = gameMode;
    const ms = getModeStats(selectedRankMode);
    const mLabel = (RANK_MODES.find(m => m.id === selectedRankMode) || RANK_MODES[0]).label;
    const mvps = ms.mvps || 0;
    const tier = getRankTier(mvps);
    const next = getNextRankTier(mvps);
    const modeKills = ms.kills || 0;
    const modeDeaths = ms.deaths || 0;
    const kd = modeDeaths > 0 ? (modeKills / modeDeaths).toFixed(2) : modeKills.toFixed(2);
    const modeTabsHtml = `
      <div style="display:flex;gap:5px;margin-bottom:10px;" id="rankModeTabs">
        ${RANK_MODES.map(m => {
          const active = m.id === selectedRankMode;
          const mMvps = getModeStats(m.id).mvps || 0;
          const mt = getRankTier(mMvps);
          return `<button data-rmode="${m.id}" style="flex:1;padding:6px 4px;border-radius:7px;font-size:11px;font-weight:800;cursor:pointer;border:1px solid ${active ? mt.color : 'rgba(255,255,255,0.12)'};background:${active ? mt.color + '28' : 'rgba(15,23,42,0.55)'};color:${active ? '#fff' : '#94a3b8'};">
            ${m.label}<div style="font-size:9px;color:${mt.color};margin-top:1px;">${mt.code} · ★${mMvps}</div>
          </button>`;
        }).join('')}
      </div>
    `;
    const divisions = [
      { name: 'BRONZE 1–5', color: '#cd7f32', items: RANK_TIERS.slice(1, 6) },
      { name: 'ARGENT 1–5', color: '#94a3b8', items: RANK_TIERS.slice(6, 11) },
      { name: 'OR 1–5', color: '#fbbf24', items: RANK_TIERS.slice(11, 16) },
      { name: 'PLATINE 1–5', color: '#38bdf8', items: RANK_TIERS.slice(16, 21) },
      { name: 'DIAMANT 1–5', color: '#818cf8', items: RANK_TIERS.slice(21, 26) },
      { name: 'ÉLITE 1–5', color: '#c084fc', items: RANK_TIERS.slice(26, 31) },
      { name: 'CHAMPION 1–5', color: '#f97316', items: RANK_TIERS.slice(31, 36) },
      { name: 'UNREAL 1–5', color: '#f43f5e', items: RANK_TIERS.slice(36, 41) },
    ];
    const ladderHtml = divisions.map(div => `
      <div style="margin:6px 0;padding:6px 8px;border:1px solid ${div.color}44;border-radius:7px;background:rgba(15,23,42,0.5);">
        <div style="font-size:10px;font-weight:800;letter-spacing:0.08em;color:${div.color};margin-bottom:4px;">${div.name}</div>
        <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:4px;">
          ${div.items.map(t => {
            const reached = mvps >= t.min;
            const current = tier.name === t.name;
            return `<div style="text-align:center;padding:3px 2px;border-radius:5px;font-size:10px;border:1px solid ${current ? t.color : (reached ? t.color + '88' : 'rgba(255,255,255,0.08)')};background:${current ? t.color + '33' : (reached ? t.color + '16' : 'rgba(0,0,0,0.22)')};color:${reached ? '#fff' : '#64748b'};font-weight:${current ? '900' : '700'};">
              <div>${t.code}</div>
              <div style="font-size:9px;opacity:0.85;">★${t.min}</div>
            </div>`;
          }).join('')}
        </div>
      </div>
    `).join('');

    const masterTier = RANK_TIERS[RANK_TIERS.length - 3];
    const proTier = RANK_TIERS[RANK_TIERS.length - 2];
    const hackerTier = RANK_TIERS[RANK_TIERS.length - 1];
    const masterReached = mvps >= masterTier.min;
    const masterCurrent = tier.name === masterTier.name;
    const proReached = mvps >= proTier.min;
    const proCurrent = tier.name === proTier.name;
    const hackerReached = mvps >= hackerTier.min;
    const hackerCurrent = tier.name === hackerTier.name;
    const masterHtml = `
      <div style="margin:8px 0 4px;padding:10px 12px;border:1.5px solid ${masterTier.color}${masterCurrent ? '' : '88'};border-radius:8px;background:${masterCurrent ? 'linear-gradient(120deg, rgba(250,204,21,0.28), rgba(244,63,94,0.18))' : 'linear-gradient(120deg, rgba(250,204,21,0.12), rgba(15,23,42,0.6))'};display:flex;align-items:center;justify-content:space-between;">
        <div style="display:flex;align-items:center;gap:10px;">
          <span style="width:28px;height:28px;border-radius:6px;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:13px;color:#0f172a;background:${masterTier.color};">M</span>
          <div>
            <div style="font-size:13px;font-weight:900;letter-spacing:0.1em;color:${masterTier.color};">👑 MASTER</div>
            <div style="font-size:10px;color:${masterReached ? '#fde68a' : '#94a3b8'};">${masterReached ? 'MASTER UNLOCKED' : 'LEGENDARY RANK — SINGLE TIER'}</div>
          </div>
        </div>
        <div style="font-family:Consolas,monospace;font-size:13px;font-weight:900;color:${masterReached ? '#fff' : masterTier.color};">★ ${masterTier.min} MVPs</div>
      </div>
      <div style="margin:6px 0 4px;padding:11px 12px;border:1.5px solid ${proTier.color}${proCurrent ? '' : '99'};border-radius:8px;background:${proCurrent ? 'linear-gradient(120deg, rgba(34,211,238,0.34), rgba(168,85,247,0.25))' : 'linear-gradient(120deg, rgba(34,211,238,0.14), rgba(15,23,42,0.72))'};display:flex;align-items:center;justify-content:space-between;box-shadow:0 0 18px rgba(34,211,238,0.18);">
        <div style="display:flex;align-items:center;gap:10px;">
          <span style="width:32px;height:28px;border-radius:6px;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:11px;color:#0f172a;background:${proTier.color};">PRO</span>
          <div>
            <div style="font-size:14px;font-weight:900;letter-spacing:0.12em;color:${proTier.color};">⚡ PRO</div>
            <div style="font-size:10px;color:${proReached ? '#a5f3fc' : '#94a3b8'};">${proReached ? 'PRO UNLOCKED' : 'ELITE PRO RANK — SINGLE TIER'}</div>
          </div>
        </div>
        <div style="font-family:Consolas,monospace;font-size:13px;font-weight:900;color:${proReached ? '#fff' : proTier.color};">★ ${proTier.min.toLocaleString()} MVPs</div>
      </div>
      <div style="margin:6px 0 4px;padding:12px 12px;border:1.5px solid ${hackerTier.color}${hackerCurrent ? '' : 'aa'};border-radius:8px;background:${hackerCurrent ? 'linear-gradient(120deg, rgba(34,197,94,0.36), rgba(6,78,59,0.55))' : 'linear-gradient(120deg, rgba(34,197,94,0.16), rgba(5,15,10,0.86))'};display:flex;align-items:center;justify-content:space-between;box-shadow:0 0 22px rgba(74,222,128,0.24);">
        <div style="display:flex;align-items:center;gap:10px;">
          <span style="width:40px;height:28px;border-radius:6px;display:flex;align-items:center;justify-content:center;font-family:Consolas,monospace;font-weight:900;font-size:10px;color:#052e16;background:${hackerTier.color};">&gt;_</span>
          <div>
            <div style="font-family:Consolas,monospace;font-size:15px;font-weight:900;letter-spacing:0.14em;color:${hackerTier.color};">HACKER</div>
            <div style="font-size:10px;color:${hackerReached ? '#bbf7d0' : '#86efac'};">${hackerReached ? 'FINAL RANK UNLOCKED' : 'FINAL RANK — SINGLE TIER'}</div>
          </div>
        </div>
        <div style="font-family:Consolas,monospace;font-size:13px;font-weight:900;color:${hackerReached ? '#fff' : hackerTier.color};">★ ${hackerTier.min.toLocaleString()} MVPs</div>
      </div>
    `;

    // Build TOP 10 Leaderboard: YOU + 9 weaker rival bots (always below your MVP count)
    const totalKills = modeKills;
    const botRoster = ['ECHO', 'VEX', 'MIRA', 'ROOK', 'KAI', 'SABLE', 'NIX', 'ORIN', 'ZED'];
    const botPlayers = botRoster.map((nm, i) => {
      const bm = mvps <= 0 ? 0 : Math.max(0, Math.min(mvps - 1, Math.floor(mvps * (0.88 - i * 0.09))));
      return { name: nm, mvps: bm, kills: null, tier: getRankTier(bm), me: false };
    });
    const leaderboard = [{ name: 'YOU', mvps, kills: totalKills, tier, me: true }, ...botPlayers];
    leaderboard.sort((a, b) => b.mvps - a.mvps || (a.me ? -1 : 1));
    const myRankPos = leaderboard.findIndex(p => p.me) + 1;
    const top100 = leaderboard.slice(0, 10);
    const top100Rows = top100.map((p, i) => {
      const pos = i + 1;
      const medal = pos === 1 ? '🥇' : (pos === 2 ? '🥈' : (pos === 3 ? '🥉' : `#${pos}`));
      const rowBg = p.me
        ? 'background:rgba(250,204,21,0.20);outline:1px solid #facc15;'
        : (pos === 2 ? 'background:rgba(148,163,184,0.08);' : (pos === 3 ? 'background:rgba(205,127,50,0.08);' : ''));
      return `<tr style="${rowBg}" class="${p.me ? 'me' : ''}">
        <td style="font-weight:900;width:44px;text-align:center;">${medal}</td>
        <td style="font-weight:${p.me ? '900' : '600'};color:${p.me ? '#fde68a' : '#e2e8f0'};">${p.name}${p.me ? ' (YOU)' : ' <span style="font-size:9px;color:#64748b;font-weight:700;">[BOT]</span>'}</td>
        <td><span style="display:inline-block;padding:1px 6px;border-radius:4px;font-size:10px;font-weight:800;color:${p.tier.color};border:1px solid ${p.tier.color}88;background:${p.tier.color}20;">${p.tier.code} · ${p.tier.name}</span></td>
        <td style="font-family:Consolas,monospace;font-weight:700;color:${p.me ? '#e2e8f0' : '#64748b'};text-align:right;">${p.kills === null ? '—' : `🎯 ${p.kills}`}</td>
        <td style="font-family:Consolas,monospace;font-weight:900;color:${p.tier.color};text-align:right;">★ ${p.mvps}</td>
      </tr>`;
    }).join('');
    const top100Html = `
      <div style="display:flex;justify-content:space-between;align-items:center;font-size:11px;color:#cbd5e1;margin:2px 0 6px;">
        <span>TOP 100: <strong style="color:#4ade80;">10 / 100 PLAYERS</strong> (YOU + 9 BOTS)</span>
        <span>YOUR PLACE: <strong style="color:#facc15;">#${myRankPos} / 100</strong></span>
      </div>
      <div style="border:1px solid rgba(255,255,255,0.1);border-radius:8px;background:rgba(15,23,42,0.55);overflow:hidden;">
        <table class="sb-table" style="margin:0;">
          <thead style="background:#0f172a;">
            <tr><th style="width:44px;text-align:center;">#</th><th>PLAYER</th><th>RANK</th><th style="text-align:right;">KILLS</th><th style="text-align:right;">MVPs</th></tr>
          </thead>
          <tbody>${top100Rows}</tbody>
        </table>
      </div>
    `;

    const modeHist = profile.history.filter(h => (h.mode || 'comp') === selectedRankMode);
    const histRows = modeHist.length === 0
      ? `<div class="hist-empty">No ${mLabel} matches yet. Play ${mLabel} to earn MVPs and climb from Bronze 1 to Hacker!</div>`
      : `<table class="sb-table">
          <thead><tr><th>RESULT</th><th>MAP</th><th>SCORE</th><th>K/A/D</th><th>ADR</th><th>HS%</th><th>ELO</th></tr></thead>
          <tbody>${modeHist.slice(0, 6).map(h => `<tr>
            <td class="${h.won ? 'hist-win' : 'hist-loss'}">${h.won ? 'WIN' : 'LOSS'}</td>
            <td>${h.map || 'Dust II'}</td>
            <td>${h.score}</td>
            <td>${h.kills}/${h.assists}/${h.deaths}</td>
            <td>${h.adr}</td>
            <td>${h.hs}%</td>
            <td class="${h.delta >= 0 ? 'hist-win' : 'hist-loss'}">${h.delta >= 0 ? '+' : ''}${h.delta}</td>
          </tr>`).join('')}</tbody>
        </table>`;

    rankingsContentEl.innerHTML = `
      ${modeTabsHtml}
      <div class="ranks-summary" style="grid-template-columns:repeat(5,1fr);">
        <div class="m-stat"><div class="m-stat-val" style="color:${tier.color}">${tier.code}</div><div class="m-stat-lbl">${mLabel.toUpperCase()} · ${tier.name}</div></div>
        <div class="m-stat"><div class="m-stat-val" style="color:#facc15">★ ${mvps}</div><div class="m-stat-lbl">${next ? `NEXT: ★${next.min}` : 'MAX RANK'}</div></div>
        <div class="m-stat"><div class="m-stat-val" style="color:#38bdf8">🎯 ${totalKills}</div><div class="m-stat-lbl">${mLabel.toUpperCase()} KILLS</div></div>
        <div class="m-stat"><div class="m-stat-val" style="color:#4ade80">#${myRankPos}</div><div class="m-stat-lbl">TOP 100 POS</div></div>
        <div class="m-stat"><div class="m-stat-val">${ms.wins}-${ms.losses}</div><div class="m-stat-lbl">W / L</div></div>
      </div>
      <div class="ranks-sub">${mLabel.toUpperCase()} TOP 100 — 10 / 100 ACTIVE (MOST MVPs = #1)</div>
      ${top100Html}
      <div class="ranks-sub">43 MVP RANKS — BRONZE 1 TO HACKER</div>
      ${ladderHtml}
      ${masterHtml}
      <div class="ranks-sub">${mLabel.toUpperCase()} RECENT MATCHES</div>
      ${histRows}
    `;
    rankingsContentEl.querySelectorAll('#rankModeTabs button').forEach(btn => {
      btn.addEventListener('click', () => openRankings(btn.dataset.rmode));
    });
    rankingsOverlayEl.classList.remove('hidden');
  }

  function openMatchOver() {
    if (mode === 'match_over') return;
    mode = 'match_over';
    document.body.classList.remove('in-match');
    canvas.classList.add('show-cursor');
    hudEl.classList.add('hidden');
    closeBuyMenu();
    const me = getMyPlayer();
    if (gameMode === 'rush' && rushTower) {
      const winTeam = rushTower.owner || (rushTower.ctTime >= rushTower.tTime ? 'CT' : 'T');
      const won = me.team === winTeam;
      const hsPct = me.kills > 0 ? Math.round((me.headshots / me.kills) * 100) : 0;
      const kd = me.deaths > 0 ? (me.kills / me.deaths).toFixed(2) : me.kills.toFixed(2);
      const rawDelta = Math.round((won ? 170 : -110) * (difficulty === 'pro' ? 1.45 : (difficulty === 'easy' ? 0.7 : 1.0)) * 0.7);
      profile.elo = Math.max(500, profile.elo + rawDelta);
      const msRush = getModeStats('rush');
      if (won) {
        profile.wins++;
        profile.streak++;
        msRush.wins++;
        const winPlayers = players.filter(p => p.team === winTeam);
        const topMvp = [...winPlayers].sort((a, b) => (b.kills * 100 + b.damageDealt * 0.5) - (a.kills * 100 + a.damageDealt * 0.5))[0];
        if (topMvp && topMvp.id === me.id && (me.kills > 0 || me.damageDealt > 0)) {
          msRush.mvps = (msRush.mvps || 0) + 1;
          profile.mvps = (profile.mvps || 0) + 1;
        }
      } else { profile.losses++; profile.streak = 0; msRush.losses++; }
      msRush.deaths += me.deaths;
      profile.totalDeaths += me.deaths;
      profile.history.unshift({
        mode: 'rush',
        won,
        map: `3v3 Rush · ${MapData.label || 'Dust II'}`,
        score: `${Math.floor(rushTower.ctTime)}s-${Math.floor(rushTower.tTime)}s`,
        kills: me.kills, assists: me.assists, deaths: me.deaths,
        adr: Math.round(me.damageDealt / 6), hs: hsPct, delta: rawDelta, diff: difficulty,
        date: new Date().toLocaleDateString(),
      });
      if (profile.history.length > 30) profile.history.pop();
      saveProfile(profile);
      updateMenuRankCard();
      const tier = getRankTier(msRush.mvps);
      document.getElementById('matchOverBadge').textContent = 'RUSH 3v3 COMPLETE';
      document.getElementById('matchOverTitle').textContent = won ? 'TOWER SECURED!' : 'TOWER LOST';
      document.getElementById('matchOverTitle').style.color = won ? '#4ade80' : '#f87171';
      document.getElementById('matchOverScore').textContent = `LAST HOLDER: ${winTeam}  ·  CT ${Math.floor(rushTower.ctTime)}s — ${Math.floor(rushTower.tTime)}s T`;
      document.getElementById('matchRankUpdate').innerHTML = `<div class="ru-top"><span style="color:${tier.color}">${tier.name} · ${profile.elo.toLocaleString()}</span><span class="ru-delta ${rawDelta >= 0 ? 'pos' : 'neg'}">${rawDelta >= 0 ? '+' : ''}${rawDelta} ELO</span></div>`;
      document.getElementById('roundHistoryStrip').innerHTML = '';
      document.getElementById('matchOverStats').innerHTML = `
        <div class="m-stat"><div class="m-stat-val">${me.kills}</div><div class="m-stat-lbl">KILLS</div></div>
        <div class="m-stat"><div class="m-stat-val">${me.deaths}</div><div class="m-stat-lbl">DEATHS</div></div>
        <div class="m-stat"><div class="m-stat-val">${kd}</div><div class="m-stat-lbl">K/D</div></div>
        <div class="m-stat"><div class="m-stat-val">${Math.round(me.damageDealt)}</div><div class="m-stat-lbl">DMG</div></div>
        <div class="m-stat"><div class="m-stat-val">${hsPct}%</div><div class="m-stat-lbl">HS %</div></div>
        <div class="m-stat"><div class="m-stat-val">${winTeam}</div><div class="m-stat-lbl">HOLDER</div></div>
      `;
      document.getElementById('matchOverBoard').innerHTML = buildStatsTable(false);
      matchOverEl.classList.remove('hidden');
      return;
    }
    if (gameMode === 'dm') {
      const ranked = [...players].sort((a, b) => b.kills - a.kills || a.deaths - b.deaths);
      const place = ranked.findIndex(p => p.id === myPlayerId) + 1;
      const hsPct = me.kills > 0 ? Math.round((me.headshots / me.kills) * 100) : 0;
      const kd = me.deaths > 0 ? (me.kills / me.deaths).toFixed(2) : me.kills.toFixed(2);
      const msDm = getModeStats('dm');
      if (place === 1) {
        msDm.wins++;
        msDm.mvps = (msDm.mvps || 0) + 1;
        profile.mvps = (profile.mvps || 0) + 1;
        profile.wins++;
      } else {
        msDm.losses++;
        profile.losses++;
      }
      msDm.deaths += me.deaths;
      profile.totalDeaths += me.deaths;
      profile.history.unshift({
        mode: 'dm',
        won: place === 1,
        map: `DM · ${MapData.label || 'Dust II'}`,
        score: `#${place} (${me.kills}K)`,
        kills: me.kills, assists: me.assists, deaths: me.deaths,
        adr: Math.round(me.damageDealt / 6), hs: hsPct, delta: place === 1 ? 1 : 0, diff: difficulty,
        date: new Date().toLocaleDateString(),
      });
      if (profile.history.length > 30) profile.history.pop();
      saveProfile(profile);
      updateMenuRankCard();
      const top = ranked[0];
      document.getElementById('matchOverBadge').textContent = 'DEATHMATCH COMPLETE';
      document.getElementById('matchOverTitle').textContent = place === 1 ? '1ST PLACE!' : `#${place} FINISH`;
      document.getElementById('matchOverTitle').style.color = place === 1 ? '#facc15' : '#60a5fa';
      document.getElementById('matchOverScore').textContent = `WINNER: ${top.name} (${top.kills} KILLS)`;
      document.getElementById('matchRankUpdate').innerHTML = `<div class="ru-top"><span style="color:#f5b942">DM WARMUP · KILLS COUNT FOR SKINS</span><span class="ru-delta pos">🎯 ${profile.totalKills} TOTAL</span></div>`;
      document.getElementById('roundHistoryStrip').innerHTML = '';
      document.getElementById('matchOverStats').innerHTML = `
        <div class="m-stat"><div class="m-stat-val">${me.kills}</div><div class="m-stat-lbl">KILLS</div></div>
        <div class="m-stat"><div class="m-stat-val">${me.deaths}</div><div class="m-stat-lbl">DEATHS</div></div>
        <div class="m-stat"><div class="m-stat-val">${kd}</div><div class="m-stat-lbl">K/D</div></div>
        <div class="m-stat"><div class="m-stat-val">${Math.round(me.damageDealt)}</div><div class="m-stat-lbl">DMG</div></div>
        <div class="m-stat"><div class="m-stat-val">${hsPct}%</div><div class="m-stat-lbl">HS %</div></div>
        <div class="m-stat"><div class="m-stat-val">#${place}</div><div class="m-stat-lbl">RANK</div></div>
      `;
      document.getElementById('matchOverBoard').innerHTML = buildStatsTable(false);
      matchOverEl.classList.remove('hidden');
      return;
    }
    const cfg = getModeConfig();
    const roundsPlayed = Math.max(1, scores.CT + scores.T);
    const won = (me.team === 'CT' && scores.CT >= cfg.winRounds) || (me.team === 'T' && scores.T >= cfg.winRounds);
    const adr = Math.round(me.damageDealt / roundsPlayed);
    const hsPct = me.kills > 0 ? Math.round((me.headshots / me.kills) * 100) : 0;
    const kd = me.deaths > 0 ? (me.kills / me.deaths).toFixed(2) : me.kills.toFixed(2);

    // Update persistent ELO & match history
    const diffMult = difficulty === 'pro' ? 1.45 : (difficulty === 'easy' ? 0.7 : 1.0);
    const modeMult = cfg.eloMult;
    const perfBonus = Math.round((adr - 75) * 1.1 + me.mvps * 18);
    const rawDelta = won
      ? Math.max(60, Math.round((240 + perfBonus) * diffMult * modeMult))
      : Math.min(-40, Math.round((-190 + perfBonus * 0.4) * diffMult * modeMult));

    profile.elo = Math.max(500, profile.elo + rawDelta);
    const msMode = getModeStats(cfg.id);
    if (won) { profile.wins++; profile.streak++; msMode.wins++; }
    else { profile.losses++; profile.streak = 0; msMode.losses++; }
    // Note: totalKills & mvps are incremented live in-game for instant unlocks & rank-ups!
    msMode.deaths += me.deaths;
    profile.totalDeaths += me.deaths;
    if (adr > profile.bestAdr) profile.bestAdr = adr;
    profile.history.unshift({
      mode: cfg.id,
      won,
      map: cfg.id === 'comp' ? (MapData.label || 'Dust II') : `${cfg.label} · ${MapData.label || 'Dust II'}`,
      score: `${scores.CT}-${scores.T}`,
      kills: me.kills,
      assists: me.assists,
      deaths: me.deaths,
      adr,
      hs: hsPct,
      delta: rawDelta,
      diff: difficulty,
      date: new Date().toLocaleDateString(),
    });
    if (profile.history.length > 30) profile.history.pop();
    saveProfile(profile);
    updateMenuRankCard();

    const tier = getRankTier(msMode.mvps);
    const nextTier = getNextRankTier(msMode.mvps);
    const span = nextTier ? Math.max(1, nextTier.min - tier.min) : 1;
    const pct = nextTier ? Math.max(0, Math.min(100, ((msMode.mvps - tier.min) / span) * 100)) : 100;

    document.getElementById('matchOverBadge').textContent = cfg.matchBadge;
    document.getElementById('matchOverTitle').textContent = won ? 'VICTORY' : 'DEFEAT';
    document.getElementById('matchOverTitle').style.color = won ? '#4ade80' : '#f87171';
    document.getElementById('matchOverScore').textContent = `CT ${scores.CT}  —  ${scores.T} T`;

    document.getElementById('matchRankUpdate').innerHTML = `
      <div class="ru-top">
        <span style="color:${tier.color}">${cfg.label} · ${tier.name} · ★ ${msMode.mvps} MVPs</span>
        <span class="ru-delta ${rawDelta >= 0 ? 'pos' : 'neg'}">${nextTier ? `NEXT: ${nextTier.name} (★${nextTier.min})` : 'MAX RANK!'}</span>
      </div>
      <div class="ru-bar-track"><div class="ru-bar-fill" style="width:${pct}%;background:${tier.color}"></div></div>
    `;

    document.getElementById('roundHistoryStrip').innerHTML = roundWinners.map((w, i) =>
      `<span class="rs-chip ${w === 'CT' ? 'ct' : 't'} ${i === cfg.halfRound ? 'half' : ''}">${i + 1}</span>`
    ).join('');

    document.getElementById('matchOverStats').innerHTML = `
      <div class="m-stat"><div class="m-stat-val">${me.kills}</div><div class="m-stat-lbl">KILLS</div></div>
      <div class="m-stat"><div class="m-stat-val">${me.deaths}</div><div class="m-stat-lbl">DEATHS</div></div>
      <div class="m-stat"><div class="m-stat-val">${kd}</div><div class="m-stat-lbl">K/D</div></div>
      <div class="m-stat"><div class="m-stat-val">${adr}</div><div class="m-stat-lbl">ADR</div></div>
      <div class="m-stat"><div class="m-stat-val">${hsPct}%</div><div class="m-stat-lbl">HS %</div></div>
      <div class="m-stat"><div class="m-stat-val">★${me.mvps}</div><div class="m-stat-lbl">MVPs</div></div>
    `;
    document.getElementById('matchOverBoard').innerHTML = buildStatsTable(false);
    matchOverEl.classList.remove('hidden');
  }

  // Events
  function resize() {
    // If device physically rotated into true landscape, drop CSS fallback so it never double-rotates!
    if (window.innerWidth > window.innerHeight && document.body.classList.contains('force-landscape')) {
      document.body.classList.remove('force-landscape');
    }
    const forced = document.body.classList.contains('force-landscape');
    viewW = forced ? window.innerHeight : window.innerWidth;
    viewH = forced ? window.innerWidth : window.innerHeight;
    canvas.width = viewW;
    canvas.height = viewH;
    // Automatically re-fit full map camera when rotating phone between portrait & landscape!
    if (MapData && MapData.W && cam && mode === 'playing') {
      cam.zoom = Math.min(viewW / MapData.W, viewH / MapData.H) * 0.96;
      cam.x = MapData.W / 2;
      cam.y = MapData.H / 2;
    }
  }
  window.addEventListener('resize', resize);
  resize();

  window.addEventListener('keydown', (e) => {
    keys[e.code] = true;
    if (e.code === 'Tab') {
      e.preventDefault();
      if (mode === 'playing') {
        scoreboardOpen = true;
        renderScoreboard();
        scoreboardEl.classList.remove('hidden');
      }
      return;
    }
    if (mode !== 'playing') return;

    const me = getMyPlayer();
    if (e.code === 'KeyB') {
      if (buyMenuOpen) closeBuyMenu();
      else openBuyMenu();
    } else if (e.code === 'Escape') {
      if (skinsMenuOpen) closeSkinsMenu();
      else if (buyMenuOpen) closeBuyMenu();
    } else if (e.code === 'Space' && me && !me.alive) {
      cycleSpectator();
    } else if (me && me.alive && !buyMenuOpen) {
      if (e.code === 'Digit1' || e.code === 'Numpad1' || e.key === '1' || e.key === '&') me.equipSlot(1);
      else if (e.code === 'Digit2' || e.code === 'Numpad2' || e.key === '2' || e.key === 'é') me.equipSlot(2);
      else if (e.code === 'Digit3' || e.code === 'Numpad3' || e.key === '3' || e.key === '"') me.equipSlot(3);
      else if (e.code === 'Digit4' || e.code === 'Numpad4' || e.key === '4' || e.key === "'") me.equipSlot(4);
      else if (e.code === 'Digit5' || e.code === 'Numpad5' || e.key === '5' || e.key === '(') me.equipSlot(5);
      else if (e.code === 'Digit6' || e.code === 'Numpad6' || e.key === '6' || e.key === '-') me.equipSlot(6);
      else if (e.code === 'KeyR') startReload(me);
    }
  });

  // Mobile / Touch Controls State (unified Pointer Events: works on phones, tablets, & PC mouse!)
  let mobHudForceShow = false;
  const touchState = {
    moveActive: false, moveX: 0, moveY: 0,
    aimActive: false, hasAimed: false, aimAngle: 0, aimFire: false,
    fireHold: false, fireJust: false,
    useHold: false, reloadTap: false, scopeTap: false,
  };

  // Gamepad API Support (Stadia Controller, PS4 DualShock 4, PS5 DualSense, Xbox & generic USB/Bluetooth!)
  const padBadgeEl = document.getElementById('padBadge');
  const gamepadState = {
    connected: false,
    index: null,
    name: '',
    shortName: 'CONTROLLER',
    moveX: 0, moveY: 0,
    aimAngle: 0, hasAimed: false,
    fireHold: false, fireJust: false,
    scopeJust: false,
    useHold: false, reloadJust: false, walk: false,
    prevButtons: [],
    holdingScores: false,
    lastMouseMoveMs: 0,
    lastStickAimMs: 0,
    buyNavDir: '',
    buyNavNextMs: 0,
  };

  function detectGamepadLabel(gp) {
    const id = String((gp && gp.id) || '').toLowerCase();
    if (id.includes('stadia') || (id.includes('18d1') && id.includes('9400'))) {
      return { name: 'Google Stadia Controller', short: 'STADIA' };
    }
    if (id.includes('dualshock 4') || id.includes('wireless controller') || (id.includes('054c') && (id.includes('09cc') || id.includes('05c4')))) {
      return { name: 'PS4 DualShock 4', short: 'PS4' };
    }
    if (id.includes('dualsense') || (id.includes('054c') && id.includes('0ce6'))) {
      return { name: 'PS5 DualSense', short: 'PS5' };
    }
    if (id.includes('xbox') || id.includes('045e') || id.includes('xinput')) {
      return { name: 'Xbox Controller', short: 'XBOX' };
    }
    if (id.includes('nintendo') || id.includes('057e') || id.includes('pro controller')) {
      return { name: 'Nintendo Controller', short: 'SWITCH' };
    }
    const clean = (gp && gp.id ? gp.id.split('(')[0].trim().slice(0, 22) : '') || 'Controller';
    return { name: clean, short: 'PAD' };
  }

  function padRumble(weak, strong, ms) {
    if (!gamepadState.connected || gamepadState.index === null || !navigator.getGamepads) return;
    try {
      const gp = navigator.getGamepads()[gamepadState.index];
      const act = gp && gp.vibrationActuator;
      if (act && typeof act.playEffect === 'function') {
        act.playEffect('dual-rumble', {
          duration: ms || 80,
          weakMagnitude: Math.min(1, Math.max(0, weak || 0)),
          strongMagnitude: Math.min(1, Math.max(0, strong || 0)),
        }).catch(() => {});
      }
    } catch (_) {}
  }

  function setGamepadConnected(gp) {
    const label = detectGamepadLabel(gp);
    const wasConnected = gamepadState.connected && gamepadState.index === gp.index;
    gamepadState.connected = true;
    gamepadState.index = gp.index;
    gamepadState.name = label.name;
    gamepadState.shortName = label.short;
    if (padBadgeEl) {
      padBadgeEl.textContent = `🎮 ${label.short}`;
      padBadgeEl.classList.remove('hidden');
    }
    if (!wasConnected) {
      padTouchOverride = false;
      showUnlockToast(`🎮 ${label.name.toUpperCase()} CONNECTED`);
    }
    if (!padTouchOverride) document.body.classList.add('gamepad-active');
  }

  function clearGamepadConnected() {
    if (!gamepadState.connected) return;
    const prevName = gamepadState.name || 'Controller';
    gamepadState.connected = false;
    gamepadState.index = null;
    gamepadState.moveX = 0;
    gamepadState.moveY = 0;
    gamepadState.fireHold = false;
    gamepadState.fireJust = false;
    gamepadState.scopeJust = false;
    gamepadState.useHold = false;
    gamepadState.reloadJust = false;
    gamepadState.walk = false;
    gamepadState.prevButtons = [];
    if (gamepadState.holdingScores) {
      gamepadState.holdingScores = false;
      scoreboardOpen = false;
      scoreboardEl.classList.add('hidden');
    }
    if (padBadgeEl) padBadgeEl.classList.add('hidden');
    document.body.classList.remove('gamepad-active');
    showUnlockToast(`🎮 ${prevName.toUpperCase()} DISCONNECTED`);
  }

  window.addEventListener('gamepadconnected', (e) => {
    Audio.unlock();
    setGamepadConnected(e.gamepad);
  });
  window.addEventListener('gamepaddisconnected', (e) => {
    if (gamepadState.index === e.gamepad.index) clearGamepadConnected();
  });

  function padAxisWithDeadzone(val, dz = 0.16) {
    if (!Number.isFinite(val)) return 0;
    const abs = Math.abs(val);
    if (abs < dz) return 0;
    return Math.sign(val) * ((abs - dz) / (1 - dz));
  }

  function pollGamepad() {
    if (!navigator.getGamepads) return;
    let list;
    try { list = navigator.getGamepads(); } catch (_) { return; }
    if (!list) return;

    let gp = null;
    if (gamepadState.index !== null && list[gamepadState.index] && list[gamepadState.index].connected) {
      gp = list[gamepadState.index];
    } else {
      for (let i = 0; i < list.length; i++) {
        if (list[i] && list[i].connected) { gp = list[i]; break; }
      }
    }

    if (!gp) {
      if (gamepadState.connected) clearGamepadConnected();
      return;
    }
    if (!gamepadState.connected || gamepadState.index !== gp.index) {
      setGamepadConnected(gp);
    }

    const btnVal = (idx) => {
      const b = gp.buttons && gp.buttons[idx];
      if (!b) return 0;
      return typeof b === 'number' ? b : (b.value || (b.pressed ? 1 : 0));
    };
    const isDown = (idx, thresh = 0.32) => btnVal(idx) > thresh;
    const justPressed = (idx, thresh = 0.32) => isDown(idx, thresh) && !gamepadState.prevButtons[idx];

    // Left stick movement (standard + Stadia + DualShock 4)
    const lx = padAxisWithDeadzone(gp.axes[0] || 0, 0.16);
    const ly = padAxisWithDeadzone(gp.axes[1] || 0, 0.16);
    gamepadState.moveX = lx;
    gamepadState.moveY = ly;

    // Right stick aiming (with non-standard DualShock 4 fallback for older Linux/Firefox profiles)
    let rawRx = gp.axes[2] || 0;
    let rawRy = gp.axes[3] || 0;
    if (gp.mapping !== 'standard' && gp.axes.length >= 6 && Math.abs(rawRy) > 0.9 && Math.abs(gp.axes[5] || 0) < 0.85) {
      rawRy = gp.axes[5] || 0;
    }
    const rx = padAxisWithDeadzone(rawRx, 0.18);
    const ry = padAxisWithDeadzone(rawRy, 0.18);
    if (Math.hypot(rx, ry) > 0.12) {
      gamepadState.aimAngle = Math.atan2(ry, rx);
      gamepadState.hasAimed = true;
      gamepadState.lastStickAimMs = performance.now();
    } else if (Math.hypot(lx, ly) > 0.25 && !gamepadState.hasAimed) {
      gamepadState.aimAngle = Math.atan2(ly, lx);
    }

    const anyBtnJust = gp.buttons && gp.buttons.some((b, i) => (b && (b.pressed || b.value > 0.32)) && !gamepadState.prevButtons[i]);
    if (anyBtnJust) Audio.unlock();

    // Global modal / menu actions
    const rankingsOpen = rankingsOverlayEl && !rankingsOverlayEl.classList.contains('hidden');
    if (justPressed(1)) { // Circle / B -> close overlay, else switch to knife
      if (buyMenuOpen) closeBuyMenu();
      else if (skinsMenuOpen) closeSkinsMenu();
      else if (rankingsOpen) rankingsOverlayEl.classList.add('hidden');
      else if (mode === 'playing') {
        const me = getMyPlayer();
        if (me && me.alive) me.equipSlot(3);
      }
    } else if (mode === 'menu' && justPressed(0) && !skinsMenuOpen && !rankingsOpen) { // Cross / A -> PLAY
      startMatch();
    } else if (mode === 'match_over' && justPressed(0)) { // Cross / A -> REMATCH
      startMatch();
    } else if (mode === 'playing') {
      if (justPressed(9)) { // Options / Menu -> Main Menu
        returnToMenu();
      } else if (justPressed(3)) { // Triangle / Y -> Toggle Buy Menu
        if (buyMenuOpen) closeBuyMenu();
        else {
          const me = getMyPlayer();
          if (canPlayerBuy(me)) openBuyMenu();
        }
      }

      // Share / Select -> Hold Scoreboard
      const scoresDown = isDown(8);
      if (scoresDown && !gamepadState.holdingScores) {
        gamepadState.holdingScores = true;
        scoreboardOpen = true;
        renderScoreboard();
        scoreboardEl.classList.remove('hidden');
      } else if (!scoresDown && gamepadState.holdingScores) {
        gamepadState.holdingScores = false;
        scoreboardOpen = false;
        scoreboardEl.classList.add('hidden');
      }

      const me = getMyPlayer();
      if (buyMenuOpen) {
        // Controller navigation inside Buy Menu (D-Pad OR Left Stick with smooth repeat!)
        let navDir = '';
        let dCol = 0, dRow = 0;
        if (isDown(12) || ly < -0.55) { navDir = 'U'; dRow = -1; }
        else if (isDown(14) || ly > 0.55) { navDir = 'D'; dRow = 1; }
        else if (isDown(15) || lx < -0.55) { navDir = 'L'; dCol = -1; }
        else if (isDown(13) || lx > 0.55) { navDir = 'R'; dCol = 1; }

        const nowMs = performance.now();
        if (navDir) {
          if (navDir !== gamepadState.buyNavDir) {
            moveBuyPadFocus(dCol, dRow);
            gamepadState.buyNavDir = navDir;
            gamepadState.buyNavNextMs = nowMs + 280;
          } else if (nowMs >= gamepadState.buyNavNextMs) {
            moveBuyPadFocus(dCol, dRow);
            gamepadState.buyNavNextMs = nowMs + 155;
          }
        } else {
          gamepadState.buyNavDir = '';
        }

        if (justPressed(0)) { // Cross / A -> Buy selected item
          const btn = applyBuyPadFocus(false);
          if (btn && btn.dataset.disabled !== '1') {
            buyItem(btn.dataset.buy, btn.dataset.kind);
            applyBuyPadFocus(true);
          }
        }
        if (justPressed(2)) { // Square / X -> Auto Buy
          autoBuy();
          applyBuyPadFocus(true);
        }
      } else {
        gamepadState.buyNavDir = '';
      }

      if (me && me.alive && !buyMenuOpen && !skinsMenuOpen && !scoreboardOpen) {
        if (justPressed(5)) cycleWeaponDir(1);   // R1 -> Next weapon
        if (justPressed(4)) cycleWeaponDir(-1);  // L1 -> Prev weapon
        if (justPressed(2)) gamepadState.reloadJust = true; // Square / X -> Reload
        if (justPressed(12)) me.equipSlot(1);    // D-Pad Up -> Primary
        if (justPressed(13)) me.equipSlot(2);    // D-Pad Right -> Pistol
        if (justPressed(14)) me.equipSlot(3);    // D-Pad Down -> Knife
        if (justPressed(15)) {                   // D-Pad Left -> Zeus (6) / Grenades (4)
          if (me.zeus && me.activeSlot !== 6) me.equipSlot(6);
          else if (Object.values(me.nades).some(v => v > 0)) me.equipSlot(4);
          else if (me.zeus) me.equipSlot(6);
        }
        if (justPressed(11)) {                   // R3 -> Quick Scope / Zeus swap
          const wObj = me.getActiveWeapon();
          if (wObj && (wObj.def.sniper || wObj.def.scoped)) gamepadState.scopeJust = true;
          else if (me.zeus) me.equipSlot(me.activeSlot === 6 ? (me.primary ? 1 : 2) : 6);
        }
      } else if (me && !me.alive && justPressed(0)) {
        cycleSpectator();
      }
    }

    // Combat holds & trigger edges
    const r2Down = isDown(7, 0.30);
    const l2Down = isDown(6, 0.30);
    if (r2Down && !gamepadState.prevButtons[7]) gamepadState.fireJust = true;
    if (l2Down && !gamepadState.prevButtons[6]) gamepadState.scopeJust = true;
    gamepadState.fireHold = r2Down;
    gamepadState.useHold = isDown(0); // Cross / A -> Plant / Defuse C4 (E)
    gamepadState.walk = isDown(10);   // L3 -> Walk (Shift)

    // Save button snapshot for next frame edge detection
    const nextPrev = [];
    for (let i = 0; i < (gp.buttons ? gp.buttons.length : 0); i++) {
      nextPrev[i] = isDown(i, i === 6 || i === 7 ? 0.30 : 0.32);
    }
    gamepadState.prevButtons = nextPrev;
  }

  function cycleWeaponDir(dir) {
    const me = getMyPlayer();
    if (!me || !me.alive) return;
    const avail = [];
    if (me.primary) avail.push(1);
    if (me.pistol) avail.push(2);
    avail.push(3);
    if (Object.values(me.nades).some(v => v > 0)) avail.push(4);
    if (me.hasBomb) avail.push(5);
    if (me.zeus) avail.push(6);
    if (avail.length < 2) return;
    const idx = avail.indexOf(me.activeSlot);
    const next = avail[(idx + dir + avail.length) % avail.length];
    me.equipSlot(next);
  }

  // Auto-detect touch device & enable mobile controls (also toggleable via 📱 button)
  const isTouchDevice = ('ontouchstart' in window) || navigator.maxTouchPoints > 0 || (window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
  if (isTouchDevice) document.body.classList.add('touch-mode');
  let padTouchOverride = false;
  const hudTouchBtn = document.getElementById('hudTouchBtn');
  if (hudTouchBtn) {
    hudTouchBtn.addEventListener('click', () => {
      padTouchOverride = !padTouchOverride;
      if (padTouchOverride) {
        document.body.classList.remove('gamepad-active');
        document.body.classList.add('touch-mode');
      } else {
        document.body.classList.toggle('touch-mode');
      }
    });
  }

  function bindJoystick(padEl, thumbEl, onUpdate) {
    if (!padEl || !thumbEl) return;
    let activeId = null;
    const maxR = 38;
    const handlePoint = (clientX, clientY) => {
      const rect = padEl.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      let dx = clientX - cx;
      let dy = clientY - cy;
      // Inverse 90deg transform when CSS Force Landscape is active!
      if (document.body.classList.contains('force-landscape')) {
        const rx = dy;
        const ry = -dx;
        dx = rx;
        dy = ry;
      }
      const dist = Math.hypot(dx, dy);
      if (dist > maxR) {
        dx = (dx / dist) * maxR;
        dy = (dy / dist) * maxR;
      }
      thumbEl.style.transform = `translate(${dx}px, ${dy}px)`;
      onUpdate(true, dx / maxR, dy / maxR, Math.min(1, dist / maxR));
    };
    const endStick = (pointerId) => {
      if (activeId === null) return;
      if (pointerId !== undefined && pointerId !== activeId) return;
      activeId = null;
      thumbEl.style.transform = 'translate(0px, 0px)';
      onUpdate(false, 0, 0, 0);
    };
    padEl.addEventListener('pointerdown', (e) => {
      if (activeId !== null) return;
      activeId = e.pointerId;
      try { padEl.setPointerCapture(e.pointerId); } catch (_) {}
      Audio.unlock();
      handlePoint(e.clientX, e.clientY);
      e.preventDefault();
      e.stopPropagation();
    });
    padEl.addEventListener('pointermove', (e) => {
      if (e.pointerId !== activeId) return;
      handlePoint(e.clientX, e.clientY);
      e.preventDefault();
    });
    padEl.addEventListener('pointerup', (e) => endStick(e.pointerId));
    padEl.addEventListener('pointercancel', (e) => endStick(e.pointerId));
    padEl.addEventListener('lostpointercapture', (e) => endStick(e.pointerId));
  }

  bindJoystick(document.getElementById('joyMove'), document.getElementById('joyMoveThumb'), (active, nx, ny) => {
    touchState.moveActive = active;
    touchState.moveX = active ? nx : 0;
    touchState.moveY = active ? ny : 0;
  });

  bindJoystick(document.getElementById('joyAim'), document.getElementById('joyAimThumb'), (active, nx, ny, mag) => {
    touchState.aimActive = active && mag > 0.14;
    if (touchState.aimActive) {
      touchState.hasAimed = true;
      touchState.aimAngle = Math.atan2(ny, nx);
    }
    // Auto-fire smoothly when pushing the right aim stick past 76% edge!
    touchState.aimFire = active && mag > 0.76;
    if (touchState.aimFire && !touchState.fireHold) touchState.fireJust = true;
  });

  const bindHoldBtn = (id, onChange) => {
    const el = document.getElementById(id);
    if (!el) return;
    let activePtr = null;
    const start = (e) => {
      e.preventDefault();
      e.stopPropagation();
      activePtr = e.pointerId;
      try { el.setPointerCapture(e.pointerId); } catch (_) {}
      Audio.unlock();
      el.classList.add('active');
      onChange(true);
    };
    const stop = (e) => {
      if (activePtr !== null && e.pointerId !== undefined && e.pointerId !== activePtr) return;
      activePtr = null;
      el.classList.remove('active');
      onChange(false);
    };
    el.addEventListener('pointerdown', start);
    el.addEventListener('pointerup', stop);
    el.addEventListener('pointercancel', stop);
    el.addEventListener('lostpointercapture', stop);
  };

  bindHoldBtn('btnFireMob', (down) => {
    if (down && !touchState.fireHold) touchState.fireJust = true;
    touchState.fireHold = down;
  });
  bindHoldBtn('btnUseMob', (down) => { touchState.useHold = down; });
  bindHoldBtn('btnScoresMob', (down) => {
    if (mode !== 'playing') return;
    scoreboardOpen = down;
    if (down) { renderScoreboard(); scoreboardEl.classList.remove('hidden'); }
    else scoreboardEl.classList.add('hidden');
  });

  const btnReloadMob = document.getElementById('btnReloadMob');
  if (btnReloadMob) btnReloadMob.addEventListener('click', () => { Audio.unlock(); touchState.reloadTap = true; });
  const btnScopeMob = document.getElementById('btnScopeMob');
  if (btnScopeMob) btnScopeMob.addEventListener('click', () => { Audio.unlock(); touchState.scopeTap = true; });
  const btnPrevWpn = document.getElementById('btnPrevWpn');
  if (btnPrevWpn) btnPrevWpn.addEventListener('click', () => cycleWeaponDir(-1));
  const btnNextWpn = document.getElementById('btnNextWpn');
  if (btnNextWpn) btnNextWpn.addEventListener('click', () => cycleWeaponDir(1));
  const btnBuyMob = document.getElementById('btnBuyMob');
  if (btnBuyMob) btnBuyMob.addEventListener('click', () => {
    if (mode !== 'playing') return;
    if (buyMenuOpen) closeBuyMenu();
    else {
      const me = getMyPlayer();
      if (canPlayerBuy(me)) openBuyMenu();
    }
  });

  const btnHudMob = document.getElementById('btnHudMob');
  if (btnHudMob) {
    btnHudMob.addEventListener('click', () => {
      mobHudForceShow = !mobHudForceShow;
      updateHUD();
    });
  }

  const btnOrientMob = document.getElementById('btnOrientMob');
  if (btnOrientMob) {
    btnOrientMob.addEventListener('click', () => {
      const willForce = !document.body.classList.contains('force-landscape');
      document.body.classList.toggle('force-landscape', willForce);
      resize();
      // Best-effort non-blocking fullscreen (never stalls CSS 90° Landscape rotation!)
      try {
        if (willForce && !document.fullscreenElement && document.documentElement.requestFullscreen) {
          document.documentElement.requestFullscreen().catch(() => {});
        } else if (!willForce && document.fullscreenElement && document.exitFullscreen) {
          document.exitFullscreen().catch(() => {});
        }
      } catch (_) {}
    });
  }

  // Update camera fit cleanly on mobile screen rotation
  window.addEventListener('orientationchange', () => setTimeout(() => {
    resize();
    if (mode === 'playing') cam.zoom = Math.min(viewW / MapData.W, viewH / MapData.H) * 0.96;
  }, 150));

  // Mouse scroll wheel cycles through available weapons smoothly!
  window.addEventListener('wheel', (e) => {
    if (mode !== 'playing' || buyMenuOpen || skinsMenuOpen) return;
    cycleWeaponDir(e.deltaY > 0 ? 1 : -1);
  }, { passive: true });

  // Clickable HUD weapon slot chips
  if (ui.slotsRow) {
    ui.slotsRow.addEventListener('click', (e) => {
      if (mode !== 'playing') return;
      const chip = e.target.closest('.slot-chip');
      const me = getMyPlayer();
      if (!chip || !me || !me.alive) return;
      const slot = parseInt(chip.textContent.trim(), 10);
      if (slot >= 1 && slot <= 6) me.equipSlot(slot);
    });
  }

  window.addEventListener('keyup', (e) => {
    keys[e.code] = false;
    if (e.code === 'Tab') {
      scoreboardOpen = false;
      scoreboardEl.classList.add('hidden');
    }
  });

  canvas.addEventListener('mousemove', (e) => {
    const r = canvas.getBoundingClientRect();
    mouse.x = e.clientX - r.left;
    mouse.y = e.clientY - r.top;
    gamepadState.lastMouseMoveMs = performance.now();
  });

  canvas.addEventListener('mousedown', (e) => {
    Audio.unlock();
    if (e.button === 0) {
      mouse.down = true;
      mouse.justPressed = true;
      const me = getMyPlayer();
      if (mode === 'playing' && me && !me.alive) cycleSpectator();
    } else if (e.button === 2) {
      mouse.rightJustPressed = true;
    }
  });

  window.addEventListener('mouseup', (e) => {
    if (e.button === 0) mouse.down = false;
  });

  canvas.addEventListener('contextmenu', e => e.preventDefault());

  function cycleSpectator() {
    const alive = players.filter(p => p.alive);
    if (!alive.length) return;
    const idx = alive.findIndex(p => p.id === specPlayerId);
    specPlayerId = alive[(idx + 1) % alive.length].id;
  }

  function updateMenuLabels() {
    const playBtn = document.getElementById('playBtn');
    const sub = document.getElementById('menuSubtitle');
    const cfg = getModeConfig();
    if (gameMode === 'practice') {
      playBtn.textContent = `PLAY PRACTICE`;
      sub.textContent = `${MapData.name}  ·  PRACTICE  ·  10 MOVING BOTS (NO SHOOT)`;
    } else if (gameMode === 'dm') {
      playBtn.textContent = `PLAY DEATHMATCH`;
      sub.textContent = `${MapData.name}  ·  DEATHMATCH  ·  FIRST TO ${DM_KILL_GOAL}`;
    } else if (gameMode === 'rush') {
      playBtn.textContent = `PLAY 3V3 RUSH`;
      sub.textContent = `${MapData.name}  ·  RUSH 3v3  ·  HOLD CENTRAL TOWER`;
    } else if (gameMode === '2v2') {
      playBtn.textContent = `PLAY 2V2 ${MapData.label.toUpperCase()}`;
      sub.textContent = `${MapData.name}  ·  WINGMAN 2v2  ·  FIRST TO ${cfg.winRounds}`;
    } else if (gameMode === '1v1') {
      playBtn.textContent = `PLAY 1V1 ${MapData.label.toUpperCase()}`;
      sub.textContent = `${MapData.name}  ·  DUEL 1v1  ·  NO BOMB  ·  FIRST TO ${cfg.winRounds}`;
    } else {
      playBtn.textContent = `PLAY ${MapData.label.toUpperCase()}`;
      sub.textContent = `${MapData.name}  ·  5v5  ·  FIRST TO ${cfg.winRounds}`;
    }
  }

  // Game Mode selector
  document.querySelectorAll('#modeSelector .seg-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#modeSelector .seg-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      gameMode = btn.dataset.mode;
      updateMenuLabels();
      updateMenuRankCard();
    });
  });

  // Map selector — immediately previews live skirmish on chosen map!
  document.querySelectorAll('#mapSelector .seg-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#mapSelector .seg-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      MapData.setMap(btn.dataset.map);
      updateMenuLabels();
      if (mode === 'menu') setupRoster(true);
    });
  });

  // Menu buttons
  document.querySelectorAll('#sideSelector .seg-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#sideSelector .seg-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      chosenSide = btn.dataset.side;
    });
  });

  document.querySelectorAll('#diffSelector .seg-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#diffSelector .seg-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      difficulty = btn.dataset.diff;
    });
  });

  function startMatch() {
    Audio.unlock();
    mode = 'playing';
    document.body.classList.add('in-match');
    menuOverlay.classList.add('hidden');
    matchOverEl.classList.add('hidden');
    hudEl.classList.remove('hidden');
    canvas.classList.remove('show-cursor');
    setupRoster(false);
    cam.zoom = Math.min(viewW / MapData.W, viewH / MapData.H) * 0.96;
    cam.x = MapData.W / 2;
    cam.y = MapData.H / 2;
  }

  function skinSwatchCss(skin) {
    if (skin.style === 'cosmic') return `linear-gradient(115deg, #ff4df0, #6366f1, #22d3ee, #facc15, #ff4df0)`;
    if (skin.stops) return `linear-gradient(120deg, ${skin.stops.join(', ')})`;
    if (skin.style === 'stripes') return `linear-gradient(115deg, ${skin.c1} 0% 34%, ${skin.accent} 34% 52%, ${skin.c2} 52% 100%)`;
    if (skin.style === 'pinstripe') return `linear-gradient(180deg, ${skin.c1} 0% 38%, ${skin.accent} 38% 58%, ${skin.c2} 58% 100%)`;
    if (skin.style === 'prism') return `linear-gradient(115deg, ${skin.c1} 0% 50%, ${skin.accent} 50% 62%, ${skin.c2} 62% 100%)`;
    if (skin.style === 'bolt') return `linear-gradient(120deg, ${skin.c1} 0% 44%, ${skin.accent} 44% 52%, ${skin.c2} 52% 100%)`;
    if (skin.style === 'gold_lore') return `linear-gradient(115deg, ${skin.c2} 0% 25%, ${skin.c1} 25% 75%, ${skin.accent} 75% 100%)`;
    return skin.c1 || '#334155';
  }

  function showUnlockToast(msg) {
    const el = document.getElementById('unlockToast');
    if (!el) return;
    el.textContent = msg;
    el.classList.remove('hidden');
    unlockToastTimer = 4.2;
  }

  function fmtKills(n) {
    if (n >= 1000000) return `${(n / 1000000).toFixed(1).replace(/\.0$/, '')}M`;
    if (n >= 1000) return `${(n / 1000).toFixed(1).replace(/\.0$/, '')}K`;
    return `${n}`;
  }

  function renderSkinsModal() {
    const totalKills = profile.totalKills || 0;
    const weaponIds = Object.keys(WEAPONS).filter(id => id !== 'knife');
    const items = [{ id: 'knife', label: '★ Knife', isKnife: true }, ...weaponIds.map(id => ({ id, label: WEAPONS[id].name, isKnife: false }))];

    // Next unlock milestone text
    const allNext = [...Skins.WEAPON_SKINS, ...Skins.KNIFE_SKINS]
      .filter(s => s.reqKills > totalKills)
      .sort((a, b) => a.reqKills - b.reqKills)[0];
    const progSub = document.getElementById('skinsKillProgress');
    if (progSub) {
      progSub.textContent = allNext
        ? `🎯 ${totalKills.toLocaleString()} KILLS  ·  NEXT UNLOCK: ${allNext.name.toUpperCase()} (${fmtKills(totalKills)}/${fmtKills(allNext.reqKills)})`
        : `🎯 ${totalKills.toLocaleString()} KILLS  ·  ALL SKINS & KNIVES UNLOCKED!`;
    }

    skinsWeaponListEl.innerHTML = items.map(it => {
      const sk = it.isKnife
        ? Skins.getKnifeSkin(skinLoadout.knife)
        : Skins.getWeaponSkin(skinLoadout.weapons[it.id] || 'default');
      const rarCol = Skins.RARITIES[sk.rarity].color;
      return `<button class="sw-btn ${it.isKnife ? 'knife-item' : ''} ${selectedSkinTarget === it.id ? 'active' : ''}" data-wpn="${it.id}">
        <span>${it.label}</span>
        <span class="sw-dot" style="background:${rarCol}"></span>
      </button>`;
    }).join('');

    skinsWeaponListEl.querySelectorAll('.sw-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        selectedSkinTarget = btn.dataset.wpn;
        previewSkinId = null;
        Audio.playPinPull();
        renderSkinsModal();
      });
    });

    const isKnife = selectedSkinTarget === 'knife';
    const equippedId = isKnife ? skinLoadout.knife : (skinLoadout.weapons[selectedSkinTarget] || 'default');
    const activePreviewId = previewSkinId || equippedId;
    const activeList = isKnife ? Skins.KNIFE_SKINS : Skins.WEAPON_SKINS;
    const prevSkin = isKnife ? Skins.getKnifeSkin(activePreviewId) : Skins.getWeaponSkin(activePreviewId);
    const prevUnlocked = Skins.isUnlocked(prevSkin, totalKills);
    const prevRar = Skins.RARITIES[prevSkin.rarity];

    document.getElementById('skinPreviewTitle').textContent = isKnife
      ? prevSkin.name.toUpperCase()
      : `${WEAPONS[selectedSkinTarget].name.toUpperCase()}  |  ${prevSkin.name.toUpperCase()}`;
    const rarEl = document.getElementById('skinPreviewRarity');
    rarEl.textContent = prevUnlocked ? prevRar.label : `🔒 ${prevSkin.reqKills.toLocaleString()} KILLS (${totalKills}/${prevSkin.reqKills.toLocaleString()})`;
    rarEl.style.color = prevUnlocked ? prevRar.color : '#f87171';
    const applyAllBtn = document.getElementById('applyAllSkinBtn');
    const eqSkinObj = isKnife ? Skins.getKnifeSkin(equippedId) : Skins.getWeaponSkin(equippedId);
    applyAllBtn.style.display = (!isKnife && Skins.isUnlocked(eqSkinObj, totalKills)) ? 'inline-block' : 'none';

    skinsGridEl.innerHTML = activeList.map(sk => {
      const rar = Skins.RARITIES[sk.rarity];
      const unlocked = Skins.isUnlocked(sk, totalKills);
      const eq = sk.id === equippedId;
      const isPrev = sk.id === activePreviewId && !eq;
      const pct = sk.reqKills > 0 ? Math.min(100, Math.round((totalKills / sk.reqKills) * 100)) : 100;
      const statusText = eq
        ? '✓ EQUIPPED'
        : (unlocked ? rar.label : `🔒 ${fmtKills(totalKills)}/${fmtKills(sk.reqKills)}`);
      return `<button class="skin-card ${eq ? 'equipped' : ''} ${!unlocked ? 'locked' : ''} ${isPrev ? 'previewing' : ''}" data-skin="${sk.id}">
        <div class="skin-swatch" style="background:${skinSwatchCss(sk)}"></div>
        <div class="skin-name">${sk.name}</div>
        <div class="skin-rar" style="color:${unlocked ? rar.color : '#f87171'}">${statusText}</div>
        ${!unlocked ? `<div class="skin-prog-track"><div class="skin-prog-fill" style="width:${pct}%;background:${rar.color}"></div></div>` : ''}
      </button>`;
    }).join('');

    skinsGridEl.querySelectorAll('.skin-card').forEach(btn => {
      btn.addEventListener('click', () => {
        const sid = btn.dataset.skin;
        const sk = isKnife ? Skins.getKnifeSkin(sid) : Skins.getWeaponSkin(sid);
        if (!Skins.isUnlocked(sk, totalKills)) {
          // Locked: preview it on the big canvas so you see what you're grinding for!
          previewSkinId = sid;
          Audio.playPinPull();
          renderSkinsModal();
          return;
        }
        previewSkinId = null;
        if (isKnife) skinLoadout.knife = sid;
        else skinLoadout.weapons[selectedSkinTarget] = sid;
        saveSkinLoadout();
        Audio.playCaseWin(sid !== 'default');
        renderSkinsModal();
      });
    });
  }

  function openSkinsMenu() {
    skinsMenuOpen = true;
    previewSkinId = null;
    skinsOverlayEl.classList.remove('hidden');
    canvas.classList.add('show-cursor');
    renderSkinsModal();
  }

  function closeSkinsMenu() {
    skinsMenuOpen = false;
    skinsOverlayEl.classList.add('hidden');
    if (mode === 'playing' && !buyMenuOpen) canvas.classList.remove('show-cursor');
  }

  document.getElementById('openSkinsBtn').addEventListener('click', openSkinsMenu);
  document.getElementById('hudSkinsBtn').addEventListener('click', openSkinsMenu);
  document.getElementById('closeSkinsBtn').addEventListener('click', closeSkinsMenu);
  document.getElementById('applyAllSkinBtn').addEventListener('click', () => {
    if (selectedSkinTarget === 'knife') return;
    const skId = skinLoadout.weapons[selectedSkinTarget] || 'default';
    for (const id of Object.keys(WEAPONS)) {
      if (id !== 'knife') skinLoadout.weapons[id] = skId;
    }
    saveSkinLoadout();
    Audio.playCaseWin(true);
    renderSkinsModal();
  });

  document.getElementById('playBtn').addEventListener('click', startMatch);
  document.getElementById('rematchBtn').addEventListener('click', startMatch);
  document.getElementById('menuReturnBtn').addEventListener('click', returnToMenu);
  document.getElementById('closeBuyBtn').addEventListener('click', closeBuyMenu);
  document.getElementById('autoBuyBtn').addEventListener('click', autoBuy);
  document.getElementById('openRanksBtn').addEventListener('click', openRankings);
  document.getElementById('closeRanksBtn').addEventListener('click', () => rankingsOverlayEl.classList.add('hidden'));
  document.getElementById('resetStatsBtn').addEventListener('click', () => {
    const modes = {};
    for (const m of RANK_MODES) modes[m.id] = makeEmptyModeStats();
    profile = { elo: 4000, wins: 0, losses: 0, streak: 0, bestAdr: 0, totalKills: 0, totalDeaths: 0, mvps: 0, modes, history: [] };
    saveProfile(profile);
    skinLoadout = { knife: 'knife_default', weapons: {} };
    saveSkinLoadout();
    updateMenuRankCard();
    openRankings();
  });

  ui.muteBtn.addEventListener('click', () => {
    const next = !Audio.isMuted();
    Audio.setMuted(next);
    ui.muteBtn.textContent = next ? '🔇' : '🔊';
  });

  ui.pauseBtn.addEventListener('click', returnToMenu);

  function returnToMenu() {
    mode = 'menu';
    document.body.classList.remove('in-match');
    closeBuyMenu();
    hudEl.classList.add('hidden');
    matchOverEl.classList.add('hidden');
    menuOverlay.classList.remove('hidden');
    canvas.classList.add('show-cursor');
    setupRoster(true);
  }

  // Main fixed-clamp animation loop
  let lastTs = performance.now();
  function loop(ts) {
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    update(dt);
    render();
    if (buyMenuOpen && buyHoverWeaponId && buyPreviewCanvas && WEAPONS[buyHoverWeaponId]) {
      const sk = Skins.getWeaponSkin(skinLoadout.weapons[buyHoverWeaponId] || 'default');
      Skins.renderPreview(buyPreviewCanvas, buyHoverWeaponId, sk, false, time, (getMyPlayer()?.team || chosenSide) === 'CT');
    }
    if (skinsMenuOpen && skinPreviewCanvas) {
      const isK = selectedSkinTarget === 'knife';
      const eqId = isK ? skinLoadout.knife : (skinLoadout.weapons[selectedSkinTarget] || 'default');
      const pid = previewSkinId || eqId;
      const eq = isK
        ? Skins.getKnifeSkin(pid)
        : Skins.getWeaponSkin(pid);
      Skins.renderPreview(skinPreviewCanvas, selectedSkinTarget, eq, isK, time, (getMyPlayer()?.team || chosenSide) === 'CT');
    }
    requestAnimationFrame(loop);
  }

  // Initialize live Dust II background skirmish
  updateMenuRankCard();
  canvas.classList.add('show-cursor');
  setupRoster(true);
  requestAnimationFrame(loop);
})();
