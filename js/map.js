// Authentic Dust II Top-Down Map Geometry, Zones, Callouts & Navigation Graph
(function () {
  let W = 1600;
  let H = 1400;
  const bridges = [];

  // Obstacle types:
  // 'wall'  -> limestone perimeter & structural walls (blocks move, sight, bullets)
  // 'crate' -> wooden/metal tactical crates (blocks move, sight, bullets)
  // 'wood'  -> double door wooden panels (blocks move & sight, PENETRABLE wallbang!)
  const obstacles = [
    // Outer perimeter walls
    { x: 0, y: 0, w: W, h: 60, type: 'wall' },
    { x: 0, y: H - 60, w: W, h: 60, type: 'wall' },
    { x: 0, y: 60, w: 60, h: H - 120, type: 'wall' },
    { x: W - 60, y: 60, w: 60, h: H - 120, type: 'wall' },

    // ---- B SITE / CT SPAWN DIVIDER (x: 420..455) ----
    { x: 420, y: 60, w: 35, h: 60, type: 'wall' },     // above B window
    // B Window gap: y 120..185 (65px)
    { x: 420, y: 185, w: 35, h: 80, type: 'wall' },    // pillar between window & doors
    // B Doors gap: y 265..350 (85px) with wallbang wood flaps
    { x: 430, y: 265, w: 14, h: 19, type: 'wood' },
    { x: 430, y: 331, w: 14, h: 19, type: 'wood' },
    { x: 420, y: 350, w: 35, h: 105, type: 'wall' },   // south down to tunnel roof

    // ---- B SITE / UPPER TUNNELS DIVIDER (y: 420..455) ----
    { x: 60, y: 420, w: 100, h: 35, type: 'wall' },    // west of tunnel exit
    // B Tunnel Exit gap: x 160..280 (120px)
    { x: 280, y: 420, w: 140, h: 35, type: 'wall' },   // east of tunnel exit

    // ---- CT SPAWN / A SITE DIVIDER (x: 1030..1065) ----
    { x: 1030, y: 60, w: 35, h: 95, type: 'wall' },    // north of CT ramp
    // CT Ramp to A gap: y 155..280 (125px)
    { x: 1030, y: 280, w: 35, h: 125, type: 'wall' },  // south of CT ramp flush to CT Mid wall

    // ---- CT MID / MID DIVIDER (y: 370..405) ----
    { x: 455, y: 370, w: 235, h: 35, type: 'wall' },   // west of Mid Doors
    // Mid Doors gap: x 690..805 (115px) with iconic offset wood panels (45px clear center)
    { x: 690, y: 375, w: 35, h: 13, type: 'wood' },
    { x: 770, y: 388, w: 35, h: 13, type: 'wood' },
    { x: 805, y: 370, w: 225, h: 35, type: 'wall' },   // east of Mid Doors to CT wall

    // ---- UPPER TUNNELS / MID DIVIDER (x: 390..425) ----
    { x: 390, y: 455, w: 35, h: 135, type: 'wall' },   // north of Lower Tunnels
    // Lower Tunnels passage: y 590..700 (110px)
    { x: 390, y: 700, w: 35, h: 290, type: 'wall' },   // south to T Spawn wall

    // ---- CATWALK (SHORT) & MID / LONG A DIVIDER ----
    // Horizontal wall south of Catwalk (Short lane is y 405..520)
    { x: 915, y: 520, w: 270, h: 35, type: 'wall' },   // ends at x 1185 (Short enters A east of 1185)
    // Vertical wall between Mid and Long A
    { x: 915, y: 555, w: 35, h: 435, type: 'wall' },

    // ---- SOUTH WALLS (T SPAWN / MID / LONG DOORS at y: 990..1025) ----
    { x: 60, y: 990, w: 90, h: 35, type: 'wall' },     // west of Outside Tunnels
    // Upper Tunnels south entry: x 150..290 (140px)
    { x: 290, y: 990, w: 400, h: 35, type: 'wall' },   // between Tunnels and Suicide
    // Top Mid / Suicide gap: x 690..815 (125px)
    { x: 815, y: 990, w: 300, h: 35, type: 'wall' },   // between Suicide and Long Doors
    // Long Doors gap: x 1115..1235 (120px) with offset wood panels (46px clear center)
    { x: 1115, y: 995, w: 37, h: 13, type: 'wood' },
    { x: 1198, y: 1008, w: 37, h: 13, type: 'wood' },
    { x: 1235, y: 990, w: 305, h: 35, type: 'wall' },  // east of Long Doors

    // ---- TACTICAL CRATES & COVER ----
    // B Site
    { x: 255, y: 235, w: 54, h: 54, type: 'crate' },   // B default box
    { x: 92, y: 215, w: 46, h: 68, type: 'crate' },    // B car / back box
    { x: 125, y: 92, w: 48, h: 42, type: 'crate' },    // B back plat box

    // CT Mid
    { x: 600, y: 270, w: 48, h: 48, type: 'crate' },   // CT mid box

    // A Site
    { x: 1255, y: 195, w: 50, h: 54, type: 'crate' },  // A triple/default box
    { x: 1315, y: 245, w: 44, h: 44, type: 'crate' },  // A site side box
    { x: 1465, y: 92, w: 48, h: 48, type: 'crate' },   // A goose corner box
    { x: 1135, y: 295, w: 42, h: 42, type: 'crate' },  // Short/Ninja box

    // Mid
    { x: 785, y: 580, w: 58, h: 58, type: 'crate' },   // iconic Xbox
    { x: 560, y: 780, w: 54, h: 54, type: 'crate' },   // Mid palm box

    // Upper Tunnels
    { x: 175, y: 660, w: 58, h: 58, type: 'crate' },   // tunnel pillar box

    // Long A & Pit
    { x: 1475, y: 510, w: 48, h: 70, type: 'crate' },  // Long car / barrel cover
    { x: 1155, y: 725, w: 56, h: 60, type: 'crate' },  // Blue dumpster / corner
    { x: 1365, y: 840, w: 34, h: 86, type: 'crate' },  // Pit lip cover

    // T Spawn & Outside
    { x: 470, y: 1155, w: 54, h: 54, type: 'crate' },  // T spawn box
    { x: 1020, y: 1145, w: 58, h: 50, type: 'crate' }, // Outside Long palm box
    { x: 724, y: 1125, w: 56, h: 36, type: 'crate' },  // Suicide wall cover
  ];

  // Floor visual zones (drawn under entities)
  const floorZones = [
    // Tunnels interior (cooler shadowed stone)
    { x: 60, y: 455, w: 330, h: 535, kind: 'tunnel' },
    { x: 390, y: 590, w: 120, h: 110, kind: 'tunnel' },
    // CT Spawn concrete courtyard
    { x: 455, y: 60, w: 575, h: 310, kind: 'concrete' },
    // B Site floor & elevated back plat
    { x: 60, y: 60, w: 360, h: 360, kind: 'site' },
    { x: 65, y: 65, w: 310, h: 105, kind: 'elevated' },
    // A Site floor & elevated platform
    { x: 1065, y: 60, w: 475, h: 370, kind: 'site' },
    { x: 1185, y: 105, w: 320, h: 240, kind: 'elevated' },
    // Catwalk (Short) elevated stone strip
    { x: 865, y: 405, w: 345, h: 115, kind: 'elevated' },
    // A Pit recessed sand area
    { x: 1399, y: 810, w: 141, h: 180, kind: 'pit' },
    // T Spawn terrace
    { x: 580, y: 1190, w: 340, h: 150, kind: 'concrete' },
  ];

  // Bomb plant zones
  const sites = {
    A: { label: 'A', x: 1225, y: 135, w: 185, h: 175, cx: 1320, cy: 215 },
    B: { label: 'B', x: 140, y: 195, w: 190, h: 145, cx: 225, cy: 268 },
  };

  // Callouts (ordered specific -> general)
  const callouts = [
    { name: 'Bombsite A', x: 1190, y: 60, w: 350, h: 295 },
    { name: 'Bombsite B', x: 60, y: 60, w: 360, h: 360 },
    { name: 'CT Spawn', x: 455, y: 60, w: 420, h: 185 },
    { name: 'CT Mid', x: 455, y: 245, w: 440, h: 125 },
    { name: 'A Ramp', x: 875, y: 60, w: 155, h: 310 },
    { name: 'Short A', x: 865, y: 405, w: 355, h: 115 },
    { name: 'A Pit', x: 1365, y: 800, w: 175, h: 190 },
    { name: 'Long A', x: 950, y: 555, w: 590, h: 435 },
    { name: 'Upper Tunnels', x: 60, y: 455, w: 330, h: 535 },
    { name: 'Lower Tunnels', x: 425, y: 540, w: 225, h: 180 },
    { name: 'Mid Doors', x: 640, y: 370, w: 210, h: 150 },
    { name: 'Middle', x: 425, y: 405, w: 490, h: 585 },
    { name: 'Long Doors', x: 1030, y: 990, w: 240, h: 150 },
    { name: 'Outside Long', x: 920, y: 1025, w: 620, h: 315 },
    { name: 'Outside Tunnels', x: 60, y: 1025, w: 430, h: 315 },
    { name: 'Top Mid', x: 620, y: 1025, w: 260, h: 165 },
    { name: 'T Spawn', x: 490, y: 1180, w: 430, h: 160 },
  ];

  // Team spawn points (5 each, verified obstacle-free)
  const spawns = {
    T: [
      { x: 640, y: 1255 },
      { x: 700, y: 1275 },
      { x: 760, y: 1250 },
      { x: 820, y: 1275 },
      { x: 880, y: 1255 },
    ],
    CT: [
      { x: 650, y: 125 },
      { x: 710, y: 110 },
      { x: 770, y: 125 },
      { x: 830, y: 110 },
      { x: 890, y: 135 },
    ],
  };

  // Waypoint graph for smart Dust II bot navigation (all edges clear of walls)
  const waypoints = [
    // T Spawn & South
    { id: 't_spawn', x: 755, y: 1245 },
    { id: 't_west', x: 400, y: 1230 },
    { id: 't_out_tun', x: 220, y: 1110 },
    { id: 't_suicide_l', x: 675, y: 1145 },
    { id: 't_suicide', x: 755, y: 1065 },
    { id: 't_east', x: 940, y: 1230 },
    { id: 't_out_long', x: 1175, y: 1105 },

    // Upper & Lower Tunnels
    { id: 'utun_s', x: 220, y: 920 },
    { id: 'utun_mid_w', x: 125, y: 690 },
    { id: 'utun_mid_e', x: 300, y: 645 },
    { id: 'utun_n', x: 220, y: 500 },
    { id: 'ltun_w', x: 470, y: 645 },

    // B Site & Doors
    { id: 'b_exit', x: 220, y: 390 },
    { id: 'b_plat', x: 220, y: 145 },
    { id: 'b_plant', x: 195, y: 270 },
    { id: 'b_back', x: 355, y: 165 },
    { id: 'b_doors_in', x: 370, y: 308 },
    { id: 'b_doors_out', x: 495, y: 308 },
    { id: 'b_win_out', x: 495, y: 152 },

    // CT Spawn & CT Mid
    { id: 'ct_spawn', x: 755, y: 145 },
    { id: 'ct_b', x: 560, y: 155 },
    { id: 'ct_mid_w', x: 545, y: 344 },
    { id: 'ct_mid', x: 748, y: 344 },
    { id: 'ct_a_hall', x: 960, y: 215 },

    // Mid & Short
    { id: 'mid_doors_s', x: 748, y: 455 },
    { id: 'mid_c', x: 695, y: 645 },
    { id: 'mid_s', x: 755, y: 900 },
    { id: 'mid_sw', x: 510, y: 890 },
    { id: 'short_entry', x: 865, y: 462 },
    { id: 'short_mid', x: 1030, y: 462 },
    { id: 'short_exit', x: 1225, y: 455 },

    // A Site
    { id: 'a_ct_in', x: 1120, y: 215 },
    { id: 'a_plant', x: 1355, y: 185 },
    { id: 'a_goose', x: 1425, y: 125 },
    { id: 'a_ramp', x: 1370, y: 365 },

    // Long A & Long Doors
    { id: 'long_n', x: 1350, y: 550 },
    { id: 'long_c', x: 1300, y: 745 },
    { id: 'long_pit', x: 1465, y: 910 },
    { id: 'long_doors_n', x: 1175, y: 925 },
  ];

  const edges = [
    ['t_spawn', 't_west'], ['t_spawn', 't_suicide_l'], ['t_suicide_l', 't_suicide'], ['t_spawn', 't_east'],
    ['t_west', 't_out_tun'], ['t_out_tun', 'utun_s'],
    ['t_east', 't_out_long'], ['t_out_long', 'long_doors_n'],
    ['t_suicide', 'mid_s'],

    ['utun_s', 'utun_mid_w'], ['utun_s', 'utun_mid_e'],
    ['utun_mid_w', 'utun_n'], ['utun_mid_e', 'utun_n'],
    ['utun_mid_e', 'ltun_w'], ['ltun_w', 'mid_c'],
    ['utun_n', 'b_exit'],

    ['b_exit', 'b_plant'], ['b_exit', 'b_doors_in'],
    ['b_plant', 'b_plat'], ['b_plat', 'b_back'],
    ['b_back', 'b_doors_in'], ['b_back', 'b_win_out'],
    ['b_doors_in', 'b_doors_out'],
    ['b_win_out', 'ct_b'], ['b_doors_out', 'ct_mid_w'], ['b_doors_out', 'ct_b'],

    ['ct_b', 'ct_spawn'], ['ct_mid_w', 'ct_mid'], ['ct_mid_w', 'ct_b'],
    ['ct_spawn', 'ct_mid'], ['ct_spawn', 'ct_a_hall'],
    ['ct_mid', 'ct_a_hall'], ['ct_mid', 'mid_doors_s'],

    ['mid_doors_s', 'short_entry'], ['mid_doors_s', 'mid_c'],
    ['mid_c', 'short_entry'], ['mid_c', 'mid_s'], ['ltun_w', 'mid_sw'],
    ['mid_sw', 'mid_s'],

    ['short_entry', 'short_mid'], ['short_mid', 'short_exit'],
    ['short_exit', 'a_ramp'], ['short_exit', 'a_ct_in'],

    ['ct_a_hall', 'a_ct_in'], ['a_ct_in', 'a_plant'],
    ['a_plant', 'a_goose'], ['a_plant', 'a_ramp'], ['a_goose', 'a_ramp'],

    ['a_ramp', 'long_n'], ['long_n', 'long_c'],
    ['long_c', 'long_doors_n'], ['long_c', 'long_pit'], ['long_doors_n', 'long_pit'],
  ];

  // Build adjacency list helper
  const dust2Preset = {
    id: 'dust2',
    name: 'DE_DUST2',
    label: 'Dust II',
    palette: {
      base: '#c8aa7a',
      grid: 'rgba(92, 68, 36, 0.11)',
      wallOuter: '#5e503f',
      wallCap: '#7c6a53',
      wallStroke: '#362d22',
      crateOuter: '#8d6238',
      crateInner: '#a87645',
      crateStroke: '#54381d',
    },
    obstacles: [...obstacles],
    floorZones: [...floorZones],
    sites: { A: { ...sites.A }, B: { ...sites.B } },
    callouts: [...callouts],
    spawns: { T: [...spawns.T], CT: [...spawns.CT] },
    waypoints: [...waypoints],
    edges: [...edges],
    aiSpots: {
      tA: [['a_plant', 'long_n', 'short_exit', 'a_goose', 'a_ramp'], ['a_plant', 'short_exit', 'short_mid', 'long_n', 'a_ramp']],
      tB: [['b_plant', 'b_plat', 'b_back', 'b_doors_in', 'b_exit'], ['b_plant', 'b_plat', 'ltun_w', 'mid_doors_s', 'b_exit']],
      postA: ['a_goose', 'a_ramp', 'short_exit', 'a_ct_in'],
      postB: ['b_plat', 'b_back', 'b_exit', 'b_doors_in'],
      ctHolds: [
        { wp: 'a_ramp', look: Math.PI * 0.45 },
        { wp: 'long_n', look: Math.PI * 0.55 },
        { wp: 'ct_mid', look: Math.PI * 0.5 },
        { wp: 'b_plat', look: Math.PI * 0.5 },
        { wp: 'b_back', look: Math.PI * 0.72 },
      ],
      patrolCT: ['ct_mid', 'mid_doors_s', 'a_ramp', 'long_n', 'short_exit', 'b_plat', 'b_exit', 'mid_c'],
      patrolT: ['a_plant', 'b_plant', 'mid_c', 'short_exit', 'long_n', 'b_exit', 'a_ramp'],
      smokeCallouts: ['Middle', 'Long Doors', 'CT Mid', 'Upper Tunnels'],
    },
  };

  let activeMap = dust2Preset;
  let wpMap = {};
  let adj = {};

  function rebuildGraph() {
    wpMap = {};
    adj = {};
    for (const wp of waypoints) {
      wpMap[wp.id] = wp;
      adj[wp.id] = [];
    }
    for (const [a, b] of edges) {
      const da = wpMap[a], db = wpMap[b];
      if (!da || !db) continue;
      const dist = Math.hypot(db.x - da.x, db.y - da.y);
      adj[a].push({ id: b, cost: dist });
      adj[b].push({ id: a, cost: dist });
    }
  }
  rebuildGraph();

  // Circle vs AABB collision resolution
  function resolveCircleRect(c, r) {
    const closestX = Math.max(r.x, Math.min(c.x, r.x + r.w));
    const closestY = Math.max(r.y, Math.min(c.y, r.y + r.h));
    const dx = c.x - closestX;
    const dy = c.y - closestY;
    const d2 = dx * dx + dy * dy;
    if (d2 >= c.r * c.r) return false;
    if (d2 > 0.0001) {
      const d = Math.sqrt(d2);
      const push = c.r - d;
      c.x += (dx / d) * push;
      c.y += (dy / d) * push;
    } else {
      // Center inside rect: push out along shallowest axis
      const left = c.x - r.x;
      const right = r.x + r.w - c.x;
      const top = c.y - r.y;
      const bottom = r.y + r.h - c.y;
      const m = Math.min(left, right, top, bottom);
      if (m === left) c.x = r.x - c.r;
      else if (m === right) c.x = r.x + r.w + c.r;
      else if (m === top) c.y = r.y - c.r;
      else c.y = r.y + r.h + c.r;
    }
    return true;
  }

  function resolveCircleMap(entity, r) {
    const c = { x: entity.x, y: entity.y, r };
    // Run 2 passes for corner stability
    for (let p = 0; p < 2; p++) {
      for (let i = 0; i < obstacles.length; i++) {
        resolveCircleRect(c, obstacles[i]);
      }
    }
    entity.x = Math.max(60 + r, Math.min(W - 60 - r, c.x));
    entity.y = Math.max(60 + r, Math.min(H - 60 - r, c.y));
  }

  function pointInRect(px, py, r) {
    return px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h;
  }

  // Ray-AABB intersection (returns t in [0, maxDist] or null)
  function rayRect(ox, oy, dx, dy, r, maxDist) {
    let tmin = 0;
    let tmax = maxDist;
    if (Math.abs(dx) < 1e-8) {
      if (ox < r.x || ox > r.x + r.w) return null;
    } else {
      let tx1 = (r.x - ox) / dx;
      let tx2 = (r.x + r.w - ox) / dx;
      if (tx1 > tx2) { const tmp = tx1; tx1 = tx2; tx2 = tmp; }
      tmin = Math.max(tmin, tx1);
      tmax = Math.min(tmax, tx2);
      if (tmin > tmax) return null;
    }
    if (Math.abs(dy) < 1e-8) {
      if (oy < r.y || oy > r.y + r.h) return null;
    } else {
      let ty1 = (r.y - oy) / dy;
      let ty2 = (r.y + r.h - oy) / dy;
      if (ty1 > ty2) { const tmp = ty1; ty1 = ty2; ty2 = tmp; }
      tmin = Math.max(tmin, ty1);
      tmax = Math.min(tmax, ty2);
      if (tmin > tmax) return null;
    }
    return tmin >= 0 ? tmin : null;
  }

  // Cast ray against map obstacles (returns { dist, x, y, obs, nx, ny })
  function raycast(ox, oy, angle, maxDist = 2000, ignoreWood = false) {
    const dx = Math.cos(angle);
    const dy = Math.sin(angle);
    let best = maxDist;
    let hitObs = null;
    for (let i = 0; i < obstacles.length; i++) {
      const o = obstacles[i];
      if (ignoreWood && o.type === 'wood') continue;
      const t = rayRect(ox, oy, dx, dy, o, best);
      if (t !== null && t < best) {
        best = t;
        hitObs = o;
      }
    }
    const hx = ox + dx * best;
    const hy = oy + dy * best;
    let nx = 0, ny = 0;
    if (hitObs) {
      const eps = 0.8;
      if (Math.abs(hx - hitObs.x) < eps) nx = -1;
      else if (Math.abs(hx - (hitObs.x + hitObs.w)) < eps) nx = 1;
      else if (Math.abs(hy - hitObs.y) < eps) ny = -1;
      else ny = 1;
    }
    return { dist: best, x: hx, y: hy, obs: hitObs, nx, ny };
  }

  // Trace bullet allowing wallbang through wooden double doors
  function traceBullet(ox, oy, angle, maxDist = 1800) {
    const dx = Math.cos(angle);
    const dy = Math.sin(angle);
    let solidDist = maxDist;
    let solidObs = null;
    const woodHits = [];
    for (let i = 0; i < obstacles.length; i++) {
      const o = obstacles[i];
      const t = rayRect(ox, oy, dx, dy, o, solidDist);
      if (t === null) continue;
      if (o.type === 'wood') {
        woodHits.push({ dist: t, x: ox + dx * t, y: oy + dy * t, obs: o });
      } else if (t < solidDist) {
        solidDist = t;
        solidObs = o;
      }
    }
    const validWood = woodHits.filter(w => w.dist < solidDist).sort((a, b) => a.dist - b.dist);
    return {
      dist: solidDist,
      x: ox + dx * solidDist,
      y: oy + dy * solidDist,
      obs: solidObs,
      woodHits: validWood,
    };
  }

  // Check if smoke cloud intersects segment (a -> b)
  function segmentBlockedBySmoke(ax, ay, bx, by, smokes) {
    if (!smokes || !smokes.length) return false;
    const vx = bx - ax, vy = by - ay;
    const len2 = vx * vx + vy * vy;
    if (len2 < 1e-4) return false;
    for (let i = 0; i < smokes.length; i++) {
      const s = smokes[i];
      if (!s.active || s.radius < 20) continue;
      const t = Math.max(0, Math.min(1, ((s.x - ax) * vx + (s.y - ay) * vy) / len2));
      const px = ax + vx * t;
      const py = ay + vy * t;
      const d2 = (px - s.x) ** 2 + (py - s.y) ** 2;
      if (d2 < (s.radius * 0.88) ** 2) return true;
    }
    return false;
  }

  function hasLineOfSight(ax, ay, bx, by, smokes = []) {
    const dx = bx - ax, dy = by - ay;
    const dist = Math.hypot(dx, dy);
    if (dist < 1) return true;
    const ang = Math.atan2(dy, dx);
    const hit = raycast(ax, ay, ang, dist);
    if (hit.obs && hit.dist < dist - 2) return false;
    if (segmentBlockedBySmoke(ax, ay, bx, by, smokes)) return false;
    return true;
  }

  function getCallout(x, y) {
    for (let i = 0; i < callouts.length; i++) {
      if (pointInRect(x, y, callouts[i])) return callouts[i].name;
    }
    return activeMap.label || 'Dust II';
  }

  function getSiteAt(x, y) {
    if (pointInRect(x, y, sites.A)) return 'A';
    if (pointInRect(x, y, sites.B)) return 'B';
    return null;
  }

  function nearestWaypoint(x, y) {
    let best = waypoints[0];
    let bestScore = Infinity;
    for (const wp of waypoints) {
      const d = Math.hypot(wp.x - x, wp.y - y);
      const visible = hasLineOfSight(x, y, wp.x, wp.y);
      const score = visible ? d : d * 2.1 + 140;
      if (score < bestScore) {
        bestScore = score;
        best = wp;
      }
    }
    return best.id;
  }

  // Dijkstra shortest path over Dust II graph
  function findPath(ax, ay, bx, by) {
    const startId = nearestWaypoint(ax, ay);
    const goalId = (typeof bx === 'string') ? bx : nearestWaypoint(bx, by);
    if (startId === goalId) {
      if (typeof bx === 'number' && typeof by === 'number') {
        return [{ x: bx, y: by }];
      }
      const g = wpMap[goalId];
      return [{ x: g.x, y: g.y }];
    }
    const dist = {};
    const prev = {};
    const visited = new Set();
    for (const wp of waypoints) dist[wp.id] = Infinity;
    dist[startId] = 0;

    while (visited.size < waypoints.length) {
      let cur = null;
      let curD = Infinity;
      for (const wp of waypoints) {
        if (!visited.has(wp.id) && dist[wp.id] < curD) {
          curD = dist[wp.id];
          cur = wp.id;
        }
      }
      if (!cur || cur === goalId) break;
      visited.add(cur);
      for (const edge of adj[cur]) {
        const nd = curD + edge.cost;
        if (nd < dist[edge.id]) {
          dist[edge.id] = nd;
          prev[edge.id] = cur;
        }
      }
    }

    const path = [];
    let node = goalId;
    while (node && node !== startId) {
      const wp = wpMap[node];
      path.push({ x: wp.x, y: wp.y });
      node = prev[node];
    }
    path.reverse();
    if (typeof bx === 'number') path.push({ x: bx, y: by });
    return path;
  }

  // Pre-rendered Dust II offscreen canvas for crisp sandstone texture & fast draws
  let cachedMapCanvas = null;
  let cachedRadarCanvas = null;

  // Rebuild cached map canvas automatically once pixel-art tiles & crate sprites finish loading
  if (window.CSAssets) {
    window.CSAssets.onLoad(() => {
      cachedMapCanvas = null;
      cachedRadarCanvas = null;
    });
  }

  function buildStaticMapCanvas() {
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const ctx = c.getContext('2d');
    const A = window.CSAssets;

    // Map-themed sandstone base
    const pal = activeMap.palette || dust2Preset.palette;
    ctx.fillStyle = pal.base;
    ctx.fillRect(0, 0, W, H);

    // Subtle pixel-art floor tile pattern blended softly with each map's palette!
    if (A) {
      const mId = (activeMap && activeMap.id) || 'dust2';
      const tileKey = (mId === 'train' || mId === 'nuke' || mId === 'cache' || mId === 'overpass' || mId === 'vertigo' || mId === 'skybridges')
        ? 'tile_concrete'
        : ((mId === 'jungle' || mId === 'ancient') ? 'tile_dirt' : 'tile_stone');
      const tileImg = A.get(tileKey);
      if (tileImg) {
        const pat = ctx.createPattern(tileImg, 'repeat');
        if (pat) {
          ctx.save();
          ctx.globalAlpha = 0.28;
          ctx.fillStyle = pat;
          ctx.fillRect(0, 0, W, H);
          ctx.restore();
        }
      }
    }

    // Subtle tile grid & grain
    ctx.strokeStyle = pal.grid;
    ctx.lineWidth = 1;
    for (let x = 0; x <= W; x += 64) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
    }
    for (let y = 0; y <= H; y += 64) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }

    // Seeded sandstone speckles
    let seed = 4219;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < 4200; i++) {
      const px = rand() * W;
      const py = rand() * H;
      const s = 1 + rand() * 3;
      ctx.fillStyle = rand() > 0.5 ? 'rgba(255,244,220,0.14)' : 'rgba(105,78,42,0.13)';
      ctx.fillRect(px, py, s, s);
    }

    // Floor zones
    for (const z of floorZones) {
      if (z.kind === 'tunnel') {
        ctx.fillStyle = '#998262';
        ctx.fillRect(z.x, z.y, z.w, z.h);
        ctx.fillStyle = 'rgba(25,20,16,0.12)';
        ctx.fillRect(z.x, z.y, z.w, z.h);
      } else if (z.kind === 'concrete') {
        ctx.fillStyle = '#b9ad97';
        ctx.fillRect(z.x, z.y, z.w, z.h);
      } else if (z.kind === 'site') {
        ctx.fillStyle = '#bfa172';
        ctx.fillRect(z.x, z.y, z.w, z.h);
      } else if (z.kind === 'elevated') {
        ctx.fillStyle = '#d3b88b';
        ctx.fillRect(z.x, z.y, z.w, z.h);
        ctx.strokeStyle = 'rgba(85,62,32,0.38)';
        ctx.lineWidth = 3;
        ctx.strokeRect(z.x, z.y, z.w, z.h);
      } else if (z.kind === 'pit') {
        ctx.fillStyle = '#a88a5d';
        ctx.fillRect(z.x, z.y, z.w, z.h);
      } else if (z.kind === 'terracotta') {
        ctx.fillStyle = '#a77456';
        ctx.fillRect(z.x, z.y, z.w, z.h);
      } else if (z.kind === 'mosaic') {
        ctx.fillStyle = '#b7b0a0';
        ctx.fillRect(z.x, z.y, z.w, z.h);
        ctx.strokeStyle = 'rgba(44, 142, 160, 0.16)';
        ctx.lineWidth = 2;
        ctx.strokeRect(z.x + 8, z.y + 8, z.w - 16, z.h - 16);
      } else if (z.kind === 'water') {
        ctx.fillStyle = '#2c8ea0';
        ctx.fillRect(z.x, z.y, z.w, z.h);
        ctx.fillStyle = 'rgba(125, 224, 240, 0.22)';
        for (let wx = z.x + 12; wx < z.x + z.w - 20; wx += 48) {
          ctx.fillRect(wx, z.y + 22, 26, 4);
          ctx.fillRect(wx + 16, z.y + 68, 30, 4);
          ctx.fillRect(wx + 4, z.y + 98, 20, 4);
        }
        ctx.strokeStyle = 'rgba(20, 62, 74, 0.45)';
        ctx.lineWidth = 3;
        ctx.strokeRect(z.x, z.y, z.w, z.h);
      } else if (z.kind === 'grass') {
        ctx.fillStyle = '#5e7a48';
        ctx.fillRect(z.x, z.y, z.w, z.h);
        ctx.fillStyle = 'rgba(130, 175, 92, 0.16)';
        ctx.fillRect(z.x + 8, z.y + 8, z.w - 16, z.h - 16);
      } else if (z.kind === 'cobble') {
        ctx.fillStyle = '#b19779';
        ctx.fillRect(z.x, z.y, z.w, z.h);
        ctx.strokeStyle = 'rgba(72, 52, 34, 0.2)';
        ctx.lineWidth = 1;
        for (let cx = z.x; cx < z.x + z.w; cx += 28) {
          ctx.beginPath(); ctx.moveTo(cx, z.y); ctx.lineTo(cx, z.y + z.h); ctx.stroke();
        }
        for (let cy = z.y; cy < z.y + z.h; cy += 22) {
          ctx.beginPath(); ctx.moveTo(z.x, cy); ctx.lineTo(z.x + z.w, cy); ctx.stroke();
        }
      } else if (z.kind === 'steel') {
        ctx.fillStyle = '#6c7a89';
        ctx.fillRect(z.x, z.y, z.w, z.h);
        ctx.strokeStyle = 'rgba(30, 41, 59, 0.24)';
        ctx.lineWidth = 2;
        ctx.strokeRect(z.x + 6, z.y + 6, z.w - 12, z.h - 12);
      } else if (z.kind === 'hazard') {
        ctx.fillStyle = '#8b8f94';
        ctx.fillRect(z.x, z.y, z.w, z.h);
        ctx.strokeStyle = 'rgba(234, 179, 8, 0.48)';
        ctx.lineWidth = 6;
        ctx.strokeRect(z.x + 6, z.y + 6, z.w - 12, z.h - 12);
      } else if (z.kind === 'rail') {
        ctx.fillStyle = '#6e7175';
        ctx.fillRect(z.x, z.y, z.w, z.h);
        ctx.strokeStyle = 'rgba(40, 42, 46, 0.55)';
        ctx.lineWidth = 3;
        for (let rx = z.x + 28; rx < z.x + z.w - 20; rx += 92) {
          ctx.beginPath(); ctx.moveTo(rx, z.y); ctx.lineTo(rx, z.y + z.h); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(rx + 26, z.y); ctx.lineTo(rx + 26, z.y + z.h); ctx.stroke();
        }
      } else if (z.kind === 'snow') {
        ctx.fillStyle = '#eef4fa';
        ctx.fillRect(z.x, z.y, z.w, z.h);
        ctx.fillStyle = 'rgba(186, 210, 232, 0.35)';
        ctx.fillRect(z.x + 12, z.y + 16, z.w - 24, z.h - 32);
      } else if (z.kind === 'carpet') {
        ctx.fillStyle = '#7c2d36';
        ctx.fillRect(z.x, z.y, z.w, z.h);
        ctx.strokeStyle = 'rgba(245, 185, 66, 0.25)';
        ctx.lineWidth = 3;
        ctx.strokeRect(z.x + 10, z.y + 10, z.w - 20, z.h - 20);
      } else if (z.kind === 'parquet') {
        ctx.fillStyle = '#b48a62';
        ctx.fillRect(z.x, z.y, z.w, z.h);
        ctx.strokeStyle = 'rgba(72, 46, 22, 0.16)';
        ctx.lineWidth = 1;
        for (let px = z.x; px < z.x + z.w; px += 22) {
          ctx.beginPath(); ctx.moveTo(px, z.y); ctx.lineTo(px, z.y + z.h); ctx.stroke();
        }
      }
    }

    // Bomb site painted decals (with subtle industrial hazard border on tech maps!)
    for (const key of ['A', 'B']) {
      const s = sites[key];
      ctx.save();
      const hazImg = A && A.get('tile_hazard');
      if (hazImg && ['train', 'nuke', 'cache', 'overpass', 'vertigo', 'skybridges'].includes(activeMap.id)) {
        ctx.globalAlpha = 0.24;
        ctx.drawImage(hazImg, s.x, s.y, s.w, s.h);
        ctx.globalAlpha = 1;
      }
      ctx.strokeStyle = 'rgba(178, 42, 34, 0.72)';
      ctx.lineWidth = 4;
      ctx.setLineDash([14, 10]);
      ctx.strokeRect(s.x, s.y, s.w, s.h);
      ctx.setLineDash([]);
      ctx.fillStyle = 'rgba(178, 42, 34, 0.14)';
      ctx.fillRect(s.x, s.y, s.w, s.h);

      // Bold stencil letter
      ctx.fillStyle = 'rgba(165, 36, 28, 0.42)';
      ctx.font = '900 96px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(key, s.cx, s.cy + 4);
      ctx.restore();
    }

    // Subtle ground arrows leading from T Spawn toward Mid/Long/Tunnels
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(755, 1185); ctx.lineTo(755, 1050);
    ctx.moveTo(1175, 1140); ctx.lineTo(1175, 1038);
    ctx.moveTo(220, 1140); ctx.lineTo(220, 1038);
    ctx.stroke();
    ctx.restore();

    // Obstacle drop shadows
    ctx.fillStyle = 'rgba(28, 20, 12, 0.34)';
    for (const o of obstacles) {
      if (o.type === 'wood') {
        ctx.fillRect(o.x + 5, o.y + 6, o.w, o.h);
      } else {
        ctx.fillRect(o.x + 10, o.y + 12, o.w, o.h);
      }
    }

    // Draw walls, crates & wood doors
    const palObs = activeMap.palette || dust2Preset.palette;
    for (const o of obstacles) {
      if (o.type === 'wall') {
        ctx.fillStyle = palObs.wallOuter;
        ctx.fillRect(o.x, o.y, o.w, o.h);
        // Beveled limestone cap
        ctx.fillStyle = palObs.wallCap;
        ctx.fillRect(o.x + 3, o.y + 3, o.w - 6, o.h - 6);
        ctx.strokeStyle = palObs.wallStroke;
        ctx.lineWidth = 2;
        ctx.strokeRect(o.x, o.y, o.w, o.h);
      } else if (o.type === 'crate') {
        const ratio = o.w / Math.max(1, o.h);
        const hHash = Math.abs(Math.floor(o.x * 13 + o.y * 7)) % 10;
        let drawn = false;
        if (A) {
          if (ratio >= 1.55 && o.h <= 64) {
            // Wide low cover: sandbags or concrete jersey barrier tiled naturally
            const propImg = (hHash % 2 === 0 ? A.get('sandbags') : A.get('barrier')) || A.get('crate_wood');
            if (propImg) {
              const tiles = Math.max(1, Math.round(o.w / Math.max(o.h * 1.85, 60)));
              const tw = o.w / tiles;
              for (let ti = 0; ti < tiles; ti++) ctx.drawImage(propImg, o.x + ti * tw, o.y, tw, o.h);
              drawn = true;
            }
          } else if (ratio <= 0.62) {
            // Tall narrow cover (e.g. freight cars on Train / narrow walls): repeat square crates vertically (NEVER stretch barrels!)
            const propImg = (hHash % 2 === 0 ? A.get('crate_ammo') : A.get('crate_wood')) || A.get('crate_wood');
            if (propImg) {
              const tiles = Math.max(1, Math.round(o.h / Math.max(o.w, 34)));
              const th = o.h / tiles;
              for (let ti = 0; ti < tiles; ti++) ctx.drawImage(propImg, o.x, o.y + ti * th, o.w, th);
              drawn = true;
            }
          } else if (ratio >= 1.55) {
            // Wide tall cover: repeat square crates horizontally
            const propImg = (hHash % 2 === 0 ? A.get('crate_wood') : A.get('crate_ammo'));
            if (propImg) {
              const tiles = Math.max(1, Math.round(o.w / Math.max(o.h, 36)));
              const tw = o.w / tiles;
              for (let ti = 0; ti < tiles; ti++) ctx.drawImage(propImg, o.x + ti * tw, o.y, tw, o.h);
              drawn = true;
            }
          } else if (o.w <= 62 && o.h <= 64 && ratio >= 0.68 && ratio <= 1.35) {
            // Compact square props: red/blue hazard barrels, tire stacks, cardboard boxes!
            const propImg = (hHash < 3 ? A.get('barrel_red') : (hHash < 5 ? A.get('barrel_blue') : (hHash < 7 ? A.get('tires') : A.get('cardboard')))) || A.get('crate_wood');
            if (propImg) {
              ctx.drawImage(propImg, o.x, o.y, o.w, o.h);
              drawn = true;
            }
          } else {
            const pickList = ['crate_wood', 'crate_wood2', 'crate_ammo', 'cardboard', 'crate_wood'];
            const propImg = A.get(pickList[hHash % pickList.length]);
            if (propImg) {
              ctx.drawImage(propImg, o.x, o.y, o.w, o.h);
              drawn = true;
            }
          }
        }
        if (drawn) {
          ctx.strokeStyle = 'rgba(18, 14, 10, 0.34)';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(o.x, o.y, o.w, o.h);
        } else {
          ctx.fillStyle = palObs.crateOuter;
          ctx.fillRect(o.x, o.y, o.w, o.h);
          ctx.fillStyle = palObs.crateInner;
          ctx.fillRect(o.x + 4, o.y + 4, o.w - 8, o.h - 8);
          ctx.strokeStyle = palObs.crateStroke;
          ctx.lineWidth = 2;
          ctx.strokeRect(o.x, o.y, o.w, o.h);
          // Diagonal brace
          ctx.beginPath();
          ctx.moveTo(o.x + 5, o.y + 5);
          ctx.lineTo(o.x + o.w - 5, o.y + o.h - 5);
          ctx.moveTo(o.x + o.w - 5, o.y + 5);
          ctx.lineTo(o.x + 5, o.y + o.h - 5);
          ctx.strokeStyle = 'rgba(84,56,29,0.48)';
          ctx.stroke();
        }
      } else if (o.type === 'wood') {
        ctx.fillStyle = '#7a4822';
        ctx.fillRect(o.x, o.y, o.w, o.h);
        ctx.strokeStyle = '#3c210d';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(o.x, o.y, o.w, o.h);
        // Subtle plank line
        ctx.strokeStyle = 'rgba(255,210,160,0.35)';
        ctx.beginPath();
        if (o.w > o.h) {
          ctx.moveTo(o.x + 2, o.y + o.h / 2);
          ctx.lineTo(o.x + o.w - 2, o.y + o.h / 2);
        } else {
          ctx.moveTo(o.x + o.w / 2, o.y + 2);
          ctx.lineTo(o.x + o.w / 2, o.y + o.h - 2);
        }
        ctx.stroke();
      } else if (o.type === 'tree') {
        // Lush Giant Jungle Tree: thick bark trunk + layered emerald leaf canopy!
        const cx = o.x + o.w / 2;
        const cy = o.y + o.h / 2;
        const rad = o.w * 0.52;
        // Exposed dark brown tree bark base
        ctx.fillStyle = '#4e331c';
        ctx.beginPath();
        ctx.arc(cx, cy, rad * 0.94, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#26170b';
        ctx.lineWidth = 4;
        ctx.stroke();
        // Multi-layered jungle foliage clusters
        const leafColors = ['#1d4d24', '#2d6a30', '#3f8c3d', '#5eb34f'];
        for (let l = 0; l < 10; l++) {
          const ang = (l / 10) * Math.PI * 2 + 0.2;
          const dist = rad * (l % 2 === 0 ? 0.52 : 0.34);
          ctx.fillStyle = leafColors[l % 3];
          ctx.beginPath();
          ctx.arc(cx + Math.cos(ang) * dist, cy + Math.sin(ang) * dist, rad * 0.48, 0, Math.PI * 2);
          ctx.fill();
        }
        // Bright sunlit crown center
        ctx.fillStyle = '#5eb34f';
        ctx.beginPath();
        ctx.arc(cx - rad * 0.08, cy - rad * 0.1, rad * 0.42, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#84cc66';
        ctx.beginPath();
        ctx.arc(cx - rad * 0.15, cy - rad * 0.18, rad * 0.24, 0, Math.PI * 2);
        ctx.fill();
      } else if (o.type === 'armchair') {
        // Giant Plush Velvet Living-Room Armchair (impassable centerpiece!)
        const x = o.x, y = o.y, w = o.w, h = o.h;
        // Soft plush base frame
        ctx.fillStyle = '#4c1d24';
        ctx.fillRect(x, y, w, h);
        // Thick rounded left & right armrests
        ctx.fillStyle = '#6b2732';
        ctx.fillRect(x + 4, y + 26, 38, h - 30);
        ctx.fillRect(x + w - 42, y + 26, 38, h - 30);
        // Deep padded backrest along top
        ctx.fillStyle = '#7d2e3a';
        ctx.fillRect(x + 4, y + 4, w - 8, 46);
        // Seat cushion
        ctx.fillStyle = '#9b3a49';
        ctx.fillRect(x + 44, y + 52, w - 88, h - 60);
        // Tufted highlight & crease
        ctx.strokeStyle = 'rgba(255, 210, 218, 0.22)';
        ctx.lineWidth = 3;
        ctx.strokeRect(x + 48, y + 56, w - 96, h - 68);
        // Throw pillow in corner
        ctx.save();
        ctx.translate(x + 76, y + 82);
        ctx.rotate(-0.35);
        ctx.fillStyle = '#f5b942';
        ctx.fillRect(-20, -20, 40, 40);
        ctx.strokeStyle = '#78350f';
        ctx.lineWidth = 2;
        ctx.strokeRect(-20, -20, 40, 40);
        ctx.restore();
        // Crisp dark outline
        ctx.strokeStyle = '#240b0e';
        ctx.lineWidth = 4;
        ctx.strokeRect(x, y, w, h);
      }
    }

    // Draw bridge shadows on ground canvas (decks themselves render dynamically between elev 0 and elev 1!)
    if (bridges.length > 0) {
      ctx.save();
      ctx.fillStyle = 'rgba(12, 18, 26, 0.36)';
      for (const b of bridges) {
        ctx.fillRect(b.x + 14, b.y + 18, b.w, b.h);
      }
      ctx.restore();
    }

    cachedMapCanvas = c;
    return c;
  }

  function buildRadarCanvas(rw, rh) {
    const c = document.createElement('canvas');
    c.width = rw;
    c.height = rh;
    const ctx = c.getContext('2d');
    const sx = rw / W;
    const sy = rh / H;

    ctx.fillStyle = '#1b2028';
    ctx.fillRect(0, 0, rw, rh);

    // Walkable tint
    ctx.fillStyle = '#363d48';
    ctx.fillRect(60 * sx, 60 * sy, (W - 120) * sx, (H - 120) * sy);

    // Elevated & water accents
    for (const z of floorZones) {
      if (z.kind === 'elevated' || z.kind === 'site') {
        ctx.fillStyle = '#444d5c';
        ctx.fillRect(z.x * sx, z.y * sy, z.w * sx, z.h * sy);
      } else if (z.kind === 'water') {
        ctx.fillStyle = '#1d6e7f';
        ctx.fillRect(z.x * sx, z.y * sy, z.w * sx, z.h * sy);
      }
    }

    // Walls
    for (const o of obstacles) {
      if (o.type === 'wall') ctx.fillStyle = '#12161c';
      else if (o.type === 'wood') ctx.fillStyle = '#9c6334';
      else if (o.type === 'tree') ctx.fillStyle = '#2d6a30';
      else if (o.type === 'armchair') ctx.fillStyle = '#9b3a49';
      else ctx.fillStyle = '#5a4e3f';
      ctx.fillRect(o.x * sx, o.y * sy, Math.max(1, o.w * sx), Math.max(1, o.h * sy));
    }

    // Draw bridges faintly on radar
    for (const b of bridges) {
      ctx.fillStyle = 'rgba(148, 163, 184, 0.55)';
      ctx.fillRect(b.x * sx, b.y * sy, b.w * sx, b.h * sy);
      ctx.strokeStyle = 'rgba(245, 185, 66, 0.6)';
      ctx.lineWidth = 1;
      ctx.strokeRect(b.x * sx, b.y * sy, b.w * sx, b.h * sy);
    }

    // Sites A & B
    ctx.font = 'bold 12px "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const key of ['A', 'B']) {
      const s = sites[key];
      ctx.fillStyle = 'rgba(220, 60, 50, 0.25)';
      ctx.fillRect(s.x * sx, s.y * sy, s.w * sx, s.h * sy);
      ctx.fillStyle = '#f87171';
      ctx.fillText(key, s.cx * sx, s.cy * sy);
    }

    cachedRadarCanvas = c;
    return c;
  }

  function setMap(id) {
    const extras = { ...(window.CSExtraMaps || {}), ...(window.CSPoolMaps || {}) };
    if (window.CSSkybridgesMap) extras.skybridges = window.CSSkybridgesMap;
    const target = id === 'dust2' ? dust2Preset : (extras[id] || dust2Preset);
    activeMap = target;
    W = target.W || 1600;
    H = target.H || 1400;
    bridges.length = 0;
    if (target.bridges) bridges.push(...target.bridges);
    obstacles.length = 0; obstacles.push(...target.obstacles);
    floorZones.length = 0; floorZones.push(...target.floorZones);
    callouts.length = 0; callouts.push(...target.callouts);
    sites.A = { ...target.sites.A };
    sites.B = { ...target.sites.B };
    spawns.T = target.spawns.T.map(s => ({ ...s }));
    spawns.CT = target.spawns.CT.map(s => ({ ...s }));
    waypoints.length = 0; waypoints.push(...target.waypoints);
    edges.length = 0; edges.push(...target.edges);
    rebuildGraph();
    cachedMapCanvas = null;
    cachedRadarCanvas = null;
    window.Dust2Map.W = W;
    window.Dust2Map.H = H;
    window.Dust2Map.bridges = bridges;
    window.Dust2Map.wpMap = wpMap;
    window.Dust2Map.aiSpots = target.aiSpots;
    window.Dust2Map.id = target.id;
    window.Dust2Map.name = target.name;
    window.Dust2Map.label = target.label;
    return target;
  }

  function getBridgeAt(x, y) {
    for (let i = 0; i < bridges.length; i++) {
      if (pointInRect(x, y, bridges[i])) return bridges[i];
    }
    return null;
  }

  function isOnBridgeRamp(x, y) {
    for (let i = 0; i < bridges.length; i++) {
      const ramps = bridges[i].ramps || [];
      for (let j = 0; j < ramps.length; j++) {
        if (pointInRect(x, y, ramps[j])) return bridges[i];
      }
    }
    return null;
  }

  window.Dust2Map = {
    id: activeMap.id,
    name: activeMap.name,
    label: activeMap.label,
    W,
    H,
    bridges,
    obstacles,
    floorZones,
    sites,
    spawns,
    waypoints,
    wpMap,
    aiSpots: activeMap.aiSpots,
    setMap,
    getBridgeAt,
    isOnBridgeRamp,
    resolveCircleMap,
    raycast,
    traceBullet,
    hasLineOfSight,
    segmentBlockedBySmoke,
    getCallout,
    getSiteAt,
    findPath,
    pointInRect,
    getStaticCanvas() {
      return cachedMapCanvas || buildStaticMapCanvas();
    },
    getRadarCanvas(rw = 210, rh = 184) {
      if (!cachedRadarCanvas || cachedRadarCanvas.width !== rw) {
        return buildRadarCanvas(rw, rh);
      }
      return cachedRadarCanvas;
    },
  };
})();
