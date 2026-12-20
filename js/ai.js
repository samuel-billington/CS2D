// Smart 5v5 Bot AI for Dust II (navigation, buys, executes, post-plant, utility)
(function () {
  const { WEAPONS, UTILITY } = window.CSWeapons;
  const MapData = window.Dust2Map;

  const BOT_NAMES = [
    'MIRA', 'VEX', 'KAI', 'ROOK', 'SABLE',
    'VOLT', 'NIX', 'DRIFT', 'ECHO', 'ORIN',
    'SOL', 'JYN', 'KESTREL', 'ZANE',
  ];

  const DIFF_CFG = {
    easy: {
      reaction: 0.56,
      aimError: 0.145,
      turnSpeed: 5.2,
      burstDur: 0.36,
      burstPause: 0.42,
      strafeChance: 0.25,
      nadeChance: 0.08,
      hsChance: 0.10,
      visionRange: 640,
    },
    normal: {
      reaction: 0.29,
      aimError: 0.072,
      turnSpeed: 8.6,
      burstDur: 0.44,
      burstPause: 0.26,
      strafeChance: 0.55,
      nadeChance: 0.22,
      hsChance: 0.22,
      visionRange: 780,
    },
    pro: {
      reaction: 0.14,
      aimError: 0.032,
      turnSpeed: 13.0,
      burstDur: 0.48,
      burstPause: 0.17,
      strafeChance: 0.80,
      nadeChance: 0.36,
      hsChance: 0.38,
      visionRange: 880,
    },
  };

  function normAngle(a) {
    while (a > Math.PI) a -= Math.PI * 2;
    while (a < -Math.PI) a += Math.PI * 2;
    return a;
  }

  function lerpAngle(a, b, maxStep) {
    const d = normAngle(b - a);
    if (Math.abs(d) <= maxStep) return b;
    return a + Math.sign(d) * maxStep;
  }

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  // Economy & weapon buying for AI players
  function botBuy(bot, roundNum) {
    if (roundNum === 1 || roundNum === 7) {
      // Pistol round
      if (bot.money >= 650 && Math.random() < 0.72) {
        bot.money -= 650;
        bot.armor = 100;
        bot.helmet = false;
      } else if (bot.money >= 300 && Math.random() < 0.6) {
        bot.money -= 300;
        bot.giveWeapon('p250', true);
      }
      if (bot.team === 'CT' && bot.money >= 400 && Math.random() < 0.35) {
        bot.money -= 400;
        bot.hasKit = true;
      }
      if (bot.money >= 300 && Math.random() < 0.5) {
        bot.money -= 300;
        bot.nades.smoke = Math.min(1, bot.nades.smoke + 1);
      }
      if (bot.money >= 200) {
        bot.money -= 200;
        bot.nades.flash = Math.min(2, bot.nades.flash + 1);
      }
      return;
    }

    // Buy armor first if rich enough
    if (bot.money >= 1000 && (bot.armor < 85 || !bot.helmet)) {
      const cost = bot.armor >= 85 && !bot.helmet ? 350 : 1000;
      if (bot.money >= cost) {
        bot.money -= cost;
        bot.armor = 100;
        bot.helmet = true;
      }
    } else if (bot.money >= 650 && bot.armor < 60) {
      bot.money -= 650;
      bot.armor = 100;
    }

    // Defuse kit for CT
    if (bot.team === 'CT' && !bot.hasKit && bot.money >= 400 && Math.random() < 0.65) {
      bot.money -= 400;
      bot.hasKit = true;
    }

    // Primary weapon (uses expanded arsenal!)
    if (!bot.primary) {
      const r = Math.random();
      if (bot.money >= 4750 && r < 0.14) {
        bot.money -= 4750;
        bot.giveWeapon('awp', true);
      } else if (bot.team === 'CT' && bot.money >= 3300 && r < 0.28) {
        bot.money -= 3300;
        bot.giveWeapon('aug', true);
      } else if (bot.team === 'T' && bot.money >= 3000 && r < 0.28) {
        bot.money -= 3000;
        bot.giveWeapon('sg553', true);
      } else if (bot.team === 'CT' && bot.money >= 3000 && r < 0.58) {
        bot.money -= 3000;
        bot.giveWeapon('m4a4', true);
      } else if (bot.team === 'T' && bot.money >= 2700) {
        bot.money -= 2700;
        bot.giveWeapon('ak47', true);
      } else if (bot.team === 'CT' && bot.money >= 2900) {
        bot.money -= 2900;
        bot.giveWeapon('m4a1s', true);
      } else if (bot.money >= 2000 && r < 0.22) {
        bot.money -= 2000;
        bot.giveWeapon('xm1014', true);
      } else if (bot.money >= 1700 && r < 0.34) {
        bot.money -= 1700;
        bot.giveWeapon('ssg08', true);
      } else if (bot.team === 'T' && bot.money >= 1800) {
        bot.money -= 1800;
        bot.giveWeapon('galil', true);
      } else if (bot.team === 'CT' && bot.money >= 2050) {
        bot.money -= 2050;
        bot.giveWeapon('famas', true);
      } else if (bot.money >= 2350 && r < 0.55) {
        bot.money -= 2350;
        bot.giveWeapon('p90', true);
      } else if (bot.money >= 1500 && r < 0.65) {
        bot.money -= 1500;
        bot.giveWeapon('mp7', true);
      } else if (bot.money >= 1250) {
        bot.money -= 1250;
        bot.giveWeapon('mp9', true);
      } else if (bot.money >= 1050) {
        const cheap = bot.team === 'T' ? (r < 0.5 ? 'mac10' : 'nova') : 'nova';
        bot.money -= 1050;
        bot.giveWeapon(cheap, true);
      } else if (bot.money >= 700 && Math.random() < 0.55) {
        bot.money -= 700;
        bot.giveWeapon('deagle', true);
      } else if (bot.money >= 500 && Math.random() < 0.5) {
        bot.money -= 500;
        bot.giveWeapon(bot.team === 'T' ? 'tec9' : 'fiveseven', true);
      }
    }

    // Utility top-up
    const order = ['smoke', 'flash', 'he', 'molly'];
    for (const id of order) {
      const u = UTILITY[id];
      if ((bot.nades[id] || 0) < u.max && bot.money >= u.cost && Math.random() < 0.58) {
        bot.money -= u.cost;
        bot.nades[id] = (bot.nades[id] || 0) + 1;
      }
    }
  }

  // Assign Dust II round plan to both teams
  function planRound(players) {
    const tSite = Math.random() < 0.52 ? 'A' : 'B';
    const strat = Math.random();

    const tBots = players.filter(p => p.team === 'T' && p.isBot);
    const ctBots = players.filter(p => p.team === 'CT' && p.isBot);

    const spots = MapData.aiSpots;
    const tGoals = tSite === 'A'
      ? (strat < 0.5 ? spots.tA[0] : spots.tA[1])
      : (strat < 0.5 ? spots.tB[0] : spots.tB[1]);

    tBots.forEach((b, i) => {
      b.ai.targetSite = tSite;
      b.ai.goalWp = tGoals[i % tGoals.length];
      b.ai.path = MapData.findPath(b.x, b.y, b.ai.goalWp);
      b.ai.role = i === 0 ? 'entry' : (i === 1 ? 'support' : 'rifler');
      b.ai.state = 'advance';
      b.ai.repathTimer = 1.5 + Math.random() * 1.5;
      b.ai.nadeCooldown = 2.0 + Math.random() * 3.0;
    });

    const ctHolds = spots.ctHolds;
    ctBots.forEach((b, i) => {
      const h = ctHolds[i % ctHolds.length];
      b.ai.goalWp = h.wp;
      b.ai.holdAngle = h.look;
      b.ai.path = MapData.findPath(b.x, b.y, h.wp);
      b.ai.state = 'hold';
      b.ai.repathTimer = 2.0 + Math.random() * 2.0;
      b.ai.nadeCooldown = 2.5 + Math.random() * 3.5;
    });
  }

  function createAIState() {
    return {
      state: 'advance',
      goalWp: null,
      targetSite: 'A',
      holdAngle: 0,
      path: [],
      repathTimer: 0,
      reactionTimer: 0,
      targetId: null,
      lastSeenPos: null,
      lastSeenTime: 0,
      burstTimer: 0,
      burstCooldown: 0,
      strafeDir: Math.random() < 0.5 ? 1 : -1,
      strafeTimer: 0.4,
      nadeCooldown: 2.5,
      stuckCheckTimer: 0.6,
      lastPos: { x: 0, y: 0 },
      stuckNudgeTimer: 0,
      stuckNudgeAngle: 0,
      lookOffset: 0,
      lookTimer: 1.5,
      holdDuration: 0,
      maxHoldDuration: 6.5 + Math.random() * 5.0,
      jigglePhase: Math.random() * Math.PI * 2,
    };
  }

  // Main per-frame bot decision & input generator
  function updateBot(bot, dt, ctx) {
    const cfg = DIFF_CFG[ctx.difficulty] || DIFF_CFG.normal;
    const ai = bot.ai;
    const input = {
      moveX: 0,
      moveY: 0,
      walk: false,
      fire: false,
      reload: false,
      use: false,
      throwNade: null,
      aimAngle: bot.angle,
    };

    if (!bot.alive || ctx.phase === 'buy' || ctx.phase === 'round_end') {
      return input;
    }

    // Track timers
    ai.repathTimer -= dt;
    ai.nadeCooldown -= dt;
    ai.burstCooldown -= dt;
    ai.lookTimer -= dt;
    ai.stuckCheckTimer -= dt;

    // Practice mode: passive moving targets — follow path smoothly around map, NEVER shoot!
    if (ctx.isPractice) {
      if (!ai.path || ai.path.length === 0 || ai.repathTimer <= 0) {
        const nextWp = MapData.waypoints[Math.floor(Math.random() * MapData.waypoints.length)];
        if (nextWp) {
          ai.goalWp = nextWp.id;
          ai.path = MapData.findPath(bot.x, bot.y, nextWp.id) || [{ x: nextWp.x, y: nextWp.y }];
        }
        ai.repathTimer = 5.0 + Math.random() * 4.0;
      }
      if (ai.path && ai.path.length > 0) {
        const wp = ai.path[0];
        if (!wp || typeof wp.x !== 'number' || Math.hypot(wp.x - bot.x, wp.y - bot.y) < 30) {
          ai.path.shift();
        }
        const cur = ai.path.length > 0 ? ai.path[0] : null;
        if (cur && typeof cur.x === 'number') {
          const dx = cur.x - bot.x;
          const dy = cur.y - bot.y;
          const len = Math.hypot(dx, dy) || 1;
          const nx = dx / len, ny = dy / len;
          // Gentle continuous strafe weave for realistic aim training!
          const weave = Math.sin(ctx.time * 2.2 + bot.num * 1.7) * 0.25;
          input.moveX = nx - ny * weave;
          input.moveY = ny + nx * weave;
          input.aimAngle = Math.atan2(dy, dx);
        }
      }
      input.fire = false;
      input.throwNade = null;
      input.use = false;
      return input;
    }

    // Select best weapon (primary if loaded/has ammo, else pistol, else knife)
    if (bot.primary && (bot.primary.clip > 0 || bot.primary.reserve > 0)) {
      if (bot.activeSlot !== 1) bot.equipSlot(1);
    } else if (bot.pistol && (bot.pistol.clip > 0 || bot.pistol.reserve > 0)) {
      if (bot.activeSlot !== 2) bot.equipSlot(2);
    } else if (bot.activeSlot !== 3) {
      bot.equipSlot(3);
    }

    const wObj = bot.getActiveWeapon();
    if (wObj && !wObj.def.melee && wObj.clip === 0 && wObj.reserve > 0 && !bot.reloading) {
      input.reload = true;
    }

    // 1. Scan for visible enemies (respecting walls, smokes, and flash blindness)
    let bestEnemy = null;
    let bestDist = Infinity;
    const isBlinded = bot.flashTime > 0.35;

    if (!isBlinded) {
      for (const other of ctx.players) {
        if (!other.alive || other.team === bot.team) continue;
        const d = Math.hypot(other.x - bot.x, other.y - bot.y);
        if (d > cfg.visionRange) continue;
        const angTo = Math.atan2(other.y - bot.y, other.x - bot.x);
        const fovDiff = Math.abs(normAngle(angTo - bot.angle));
        // Wide peripheral if close or shooting
        const maxFov = d < 170 ? Math.PI : (other.lastShotTime > ctx.time - 0.5 ? Math.PI * 0.85 : Math.PI * 0.58);
        if (fovDiff > maxFov && d > 130) continue;
        if (!MapData.hasLineOfSight(bot.x, bot.y, other.x, other.y, ctx.smokes)) continue;
        if (MapData.bridges && MapData.bridges.length > 0 && (bot.elev || 0) !== (other.elev || 0) && (MapData.getBridgeAt(other.x, other.y) || MapData.getBridgeAt(bot.x, bot.y))) continue;
        if (d < bestDist) {
          bestDist = d;
          bestEnemy = other;
        }
      }
    }

    // 2. React to enemy combat
    if (bestEnemy) {
      if (ai.targetId !== bestEnemy.id) {
        ai.targetId = bestEnemy.id;
        ai.reactionTimer = cfg.reaction * (0.75 + Math.random() * 0.5);
        ai.burstTimer = 0;
      }
      ai.lastSeenPos = { x: bestEnemy.x, y: bestEnemy.y };
      ai.lastSeenTime = ctx.time;

      const lead = bestDist < 220 ? 0 : 0.05;
      const targetAngle = Math.atan2(
        bestEnemy.y + bestEnemy.vy * lead - bot.y,
        bestEnemy.x + bestEnemy.vx * lead - bot.x
      );
      const jitter = Math.sin(ctx.time * 9 + bot.num * 2.3) * cfg.aimError;
      const desired = targetAngle + jitter;
      input.aimAngle = lerpAngle(bot.angle, desired, cfg.turnSpeed * dt);

      // Combat strafing
      ai.strafeTimer -= dt;
      if (ai.strafeTimer <= 0) {
        ai.strafeTimer = 0.35 + Math.random() * 0.45;
        ai.strafeDir = Math.random() < cfg.strafeChance ? -ai.strafeDir : 0;
      }
      if (ai.strafeDir !== 0 && (!wObj || !wObj.def.sniper)) {
        const pAng = targetAngle + (Math.PI / 2) * ai.strafeDir;
        input.moveX = Math.cos(pAng) * 0.65;
        input.moveY = Math.sin(pAng) * 0.65;
      } else if (wObj && wObj.def.melee && bestDist > 36) {
        input.moveX = Math.cos(targetAngle);
        input.moveY = Math.sin(targetAngle);
      }

      // Throw HE/Molly occasionally when enemy is mid-range
      if (
        ai.nadeCooldown <= 0 &&
        bestDist > 210 && bestDist < 480 &&
        Math.random() < cfg.nadeChance * dt * 2.2
      ) {
        if (bot.nades.he > 0) {
          input.throwNade = 'he';
          ai.nadeCooldown = 6.0;
          return input;
        }
        if (bot.nades.molly > 0) {
          input.throwNade = 'molly';
          ai.nadeCooldown = 7.0;
          return input;
        }
      }

      // Fire control
      ai.reactionTimer -= dt;
      const aimOff = Math.abs(normAngle(input.aimAngle - targetAngle));
      if (ai.reactionTimer <= 0 && aimOff < 0.24 && ai.burstCooldown <= 0 && !bot.reloading) {
        input.fire = true;
        ai.burstTimer += dt;
        if (ai.burstTimer >= cfg.burstDur) {
          ai.burstTimer = 0;
          ai.burstCooldown = cfg.burstPause;
        }
      }

      // If bomb carrier is already inside site and enemy is dead/far, prioritize plant later
      return input;
    } else {
      ai.targetId = null;
    }

    // 3. Objective / Strategic Navigation (active rotations so bots never go AFK)
    let goalPos = null;
    let shouldHold = false;
    const site = ctx.bomb.site ? MapData.sites[ctx.bomb.site] : MapData.sites[ai.targetSite];
    const teamIntel = ctx.intel ? ctx.intel[bot.team] : ctx.lastHeardEnemy;
    const recentIntel = teamIntel && (ctx.time - teamIntel.time < 7.0);
    const enemyAliveCount = ctx.players.filter(p => p.alive && p.team !== bot.team).length;
    const allyAliveCount = ctx.players.filter(p => p.alive && p.team === bot.team).length;
    const spots = MapData.aiSpots;
    const patrolSpots = bot.team === 'CT' ? spots.patrolCT : spots.patrolT;

    if (ctx.isDm || ctx.isDuel) {
      // Deathmatch & 1v1 Duel: ignore bomb, aggressively hunt nearest enemy!
      let nearest = null;
      let nDist = Infinity;
      for (const other of ctx.players) {
        if (!other.alive || other.team === bot.team) continue;
        const d = Math.hypot(other.x - bot.x, other.y - bot.y);
        if (d < nDist) { nDist = d; nearest = other; }
      }
      goalPos = nearest ? { x: nearest.x, y: nearest.y } : (MapData.wpMap[ai.goalWp] || MapData.waypoints[0]);
      shouldHold = false;
    } else if (ctx.isRush && ctx.rushTower) {
      // Rush 3v3: fight for and hold the Central Tower!
      const tw = ctx.rushTower;
      const dToTower = Math.hypot(tw.x - bot.x, tw.y - bot.y);
      const teamOwns = tw.owner === bot.team && !tw.contested;
      if (!teamOwns) {
        const ang = (bot.num * 2.094) + Math.sin(ctx.time * 0.5 + bot.num) * 0.4;
        const rr = tw.r * 0.45;
        goalPos = { x: tw.x + Math.cos(ang) * rr, y: tw.y + Math.sin(ang) * rr };
        shouldHold = dToTower < tw.r * 0.55;
      } else {
        // Defend inside/around the tower ring
        const ang = (bot.num * 2.094) + ctx.time * 0.25;
        const rr = tw.r * 0.7;
        goalPos = { x: tw.x + Math.cos(ang) * rr, y: tw.y + Math.sin(ang) * rr };
        shouldHold = dToTower < tw.r * 0.85;
      }
    } else if (ctx.bomb.planted) {
      if (!ai.wasBombPlanted) {
        ai.wasBombPlanted = true;
        ai.path = [];
        ai.repathTimer = 0;
      }
      if (bot.team === 'CT') {
        const distToBomb = Math.hypot(ctx.bomb.x - bot.x, ctx.bomb.y - bot.y);
        const otherDefusing = ctx.bomb.defuserId !== null && ctx.bomb.defuserId !== bot.id;
        // Compare only against other alive CT BOTS so bots never stall waiting for an idle human player!
        const closerCtBot = ctx.players.some(p =>
          p.alive && p.team === 'CT' && p.isBot && p.id !== bot.id &&
          Math.hypot(ctx.bomb.x - p.x, ctx.bomb.y - p.y) < distToBomb - 14
        );
        // Defuse immediately if in range and nobody else is currently defusing
        if (!otherDefusing && distToBomb < 56 && (!closerCtBot || ctx.bomb.defuserId === bot.id)) {
          input.use = true;
          input.moveX = 0;
          input.moveY = 0;
          input.aimAngle = Math.atan2(ctx.bomb.y - bot.y, ctx.bomb.x - bot.x);
          return input;
        }
        // When no enemies remain, rush straight onto the bomb whenever in line of sight!
        if (!otherDefusing && !closerCtBot && distToBomb < 260 && MapData.hasLineOfSight(bot.x, bot.y, ctx.bomb.x, ctx.bomb.y)) {
          const ang = Math.atan2(ctx.bomb.y - bot.y, ctx.bomb.x - bot.x);
          input.moveX = Math.cos(ang);
          input.moveY = Math.sin(ang);
          input.aimAngle = lerpAngle(bot.angle, ang, cfg.turnSpeed * dt);
          return input;
        }
        goalPos = { x: ctx.bomb.x, y: ctx.bomb.y };
        if (otherDefusing && distToBomb < 155) {
          shouldHold = true;
        } else if (closerCtBot && distToBomb < (enemyAliveCount === 0 ? 110 : 155)) {
          shouldHold = true;
        } else if (enemyAliveCount === 0) {
          shouldHold = false;
          if (ai.repathTimer > 0.6) ai.repathTimer = 0.6;
        }
      } else {
        // T post-plant defense: patrol around site / rotate toward threat
        const postSpots = ctx.bomb.site === 'A' ? spots.postA : spots.postB;
        const spotWp = MapData.wpMap[postSpots[bot.num % postSpots.length]] || MapData.wpMap.a_plant;
        goalPos = { x: spotWp.x, y: spotWp.y };
        if (Math.hypot(spotWp.x - bot.x, spotWp.y - bot.y) < 42) shouldHold = true;
      }
    } else if (bot.team === 'T') {
      ai.wasBombPlanted = false;
      // Dropped bomb pickup priority (all T bots rally to secure it)
      if (ctx.bomb.carrierId === null && !ctx.bomb.planted) {
        goalPos = { x: ctx.bomb.x, y: ctx.bomb.y };
      } else if (bot.hasBomb) {
        // Bomb carrier heads straight into target site and plants
        const inSite = MapData.getSiteAt(bot.x, bot.y);
        if (inSite) {
          input.use = true;
          input.aimAngle = lerpAngle(bot.angle, Math.atan2(MapData.sites[inSite].cy - bot.y, MapData.sites[inSite].cx - bot.x), 4 * dt);
          return input;
        }
        goalPos = { x: site.cx, y: site.cy };
      } else {
        const wp = MapData.wpMap[ai.goalWp] || MapData.wpMap.a_plant;
        goalPos = { x: wp.x, y: wp.y };
        if (recentIntel && (ai.holdDuration > 2.5 || enemyAliveCount <= 2)) {
          goalPos = { x: teamIntel.x, y: teamIntel.y };
        } else if (Math.hypot(wp.x - bot.x, wp.y - bot.y) < 44) {
          shouldHold = true;
          ai.holdAngle = Math.atan2(MapData.sites[ai.targetSite].cy - bot.y, MapData.sites[ai.targetSite].cx - bot.x) + Math.PI;
        }
      }
    } else {
      ai.wasBombPlanted = false;
      // CT Defender: hold angle briefly, then rotate on intel, low time, or outnumbered
      const wp = MapData.wpMap[ai.goalWp] || MapData.wpMap.ct_mid;
      const shouldHunt = recentIntel || enemyAliveCount <= 2 || allyAliveCount <= 2 || (ctx.roundTimer !== undefined && ctx.roundTimer < 55);
      if (recentIntel) {
        goalPos = { x: teamIntel.x, y: teamIntel.y };
      } else if (shouldHunt && ai.holdDuration > 2.5) {
        const aliveEnemy = ctx.players.find(p => p.alive && p.team !== bot.team);
        if (aliveEnemy && (ctx.roundTimer < 38 || ai.holdDuration > 5.0)) {
          goalPos = { x: aliveEnemy.x, y: aliveEnemy.y };
        } else {
          goalPos = { x: wp.x, y: wp.y };
        }
      } else {
        goalPos = { x: wp.x, y: wp.y };
        if (Math.hypot(wp.x - bot.x, wp.y - bot.y) < 40) shouldHold = true;
      }
    }

    // Never sit frozen indefinitely: pick a new patrol / hunt spot after holding too long
    if (shouldHold) {
      ai.holdDuration += dt;
      if (ai.holdDuration >= ai.maxHoldDuration && !ctx.bomb.planted) {
        ai.holdDuration = 0;
        ai.maxHoldDuration = 4.5 + Math.random() * 4.5;
        ai.goalWp = pick(patrolSpots);
        ai.path = MapData.findPath(bot.x, bot.y, ai.goalWp);
        shouldHold = false;
      }
    } else {
      ai.holdDuration = Math.max(0, ai.holdDuration - dt * 0.6);
    }

    // Recompute path periodically or if empty
    if (!shouldHold && goalPos && (ai.repathTimer <= 0 || ai.path.length === 0)) {
      ai.path = MapData.findPath(bot.x, bot.y, goalPos.x, goalPos.y);
      ai.repathTimer = 1.6 + Math.random() * 1.1;
    }

    // Movement along path
    if (!shouldHold && ai.path.length > 0) {
      let next = ai.path[0];
      if (Math.hypot(next.x - bot.x, next.y - bot.y) < 30) {
        ai.path.shift();
        next = ai.path[0];
      }
      if (next) {
        const moveAng = Math.atan2(next.y - bot.y, next.x - bot.x);
        input.moveX = Math.cos(moveAng);
        input.moveY = Math.sin(moveAng);
        input.aimAngle = lerpAngle(bot.angle, moveAng + ai.lookOffset * 0.25, cfg.turnSpeed * 0.75 * dt);

        // Tactical smoke at mid/chokes
        if (
          ai.nadeCooldown <= 0 &&
          bot.nades.smoke > 0 &&
          Math.random() < cfg.nadeChance * dt * 0.55
        ) {
          const callout = MapData.getCallout(bot.x, bot.y);
          if (MapData.aiSpots.smokeCallouts.includes(callout)) {
            input.throwNade = 'smoke';
            ai.nadeCooldown = 14.0;
          }
        }
      }
    } else if (shouldHold) {
      if (ai.lookTimer <= 0) {
        ai.lookTimer = 1.0 + Math.random() * 1.4;
        ai.lookOffset = (Math.random() - 0.5) * 1.1;
      }
      const targetLook = ai.lastSeenPos && ctx.time - ai.lastSeenTime < 5.0
        ? Math.atan2(ai.lastSeenPos.y - bot.y, ai.lastSeenPos.x - bot.x)
        : ai.holdAngle + ai.lookOffset;
      input.aimAngle = lerpAngle(bot.angle, targetLook, cfg.turnSpeed * 0.65 * dt);
      // Subtle jiggle step while holding so teammates stay visibly alert
      const jiggle = Math.sin(ctx.time * 2.2 + ai.jigglePhase);
      if (Math.abs(jiggle) > 0.72) {
        const pAng = input.aimAngle + Math.PI / 2;
        input.moveX = Math.cos(pAng) * 0.28 * Math.sign(jiggle);
        input.moveY = Math.sin(pAng) * 0.28 * Math.sign(jiggle);
        input.walk = true;
      }
      // Reload safely while holding
      if (wObj && !wObj.def.melee && wObj.clip < wObj.def.mag * 0.45 && wObj.reserve > 0 && !bot.reloading) {
        input.reload = true;
      }
    }

    // Anti-stuck nudge (strong sideways dodge + skip stuck waypoint)
    if (ai.stuckCheckTimer <= 0) {
      ai.stuckCheckTimer = 0.5;
      const moved = Math.hypot(bot.x - ai.lastPos.x, bot.y - ai.lastPos.y);
      ai.lastPos.x = bot.x;
      ai.lastPos.y = bot.y;
      if (!shouldHold && (input.moveX !== 0 || input.moveY !== 0) && moved < 11) {
        ai.stuckNudgeTimer = 0.55;
        ai.stuckNudgeAngle = bot.angle + (Math.random() < 0.5 ? Math.PI * 0.58 : -Math.PI * 0.58);
        if (ai.path.length > 1) ai.path.shift();
        else ai.path = goalPos ? MapData.findPath(bot.x, bot.y, goalPos.x, goalPos.y) : [];
      }
    }
    if (ai.stuckNudgeTimer > 0) {
      ai.stuckNudgeTimer -= dt;
      input.moveX = Math.cos(ai.stuckNudgeAngle);
      input.moveY = Math.sin(ai.stuckNudgeAngle);
    }

    // Spin wildly if heavily flashed
    if (isBlinded) {
      input.aimAngle = bot.angle + Math.sin(ctx.time * 5) * 2.5 * dt;
      input.fire = Math.random() < 0.08;
    }

    return input;
  }

  window.CSBotAI = {
    BOT_NAMES,
    DIFF_CFG,
    botBuy,
    planRound,
    createAIState,
    updateBot,
  };
})();
