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
  function rayCircle(ox, oy, dx, dy, cx, cy, rad, maxDist) {
    const fx = ox - cx;
    const fy = oy - cy;
    const b = 2 * (fx * dx + fy * dy);
    const c = fx * fx + fy * fy - rad * rad;
    const disc = b * b - 4 * c;
    if (disc < 0) return null;
    const s = Math.sqrt(disc);
    const t = (-b - s) / 2;
    if (t >= 0 && t <= maxDist) return t;
    return null;
  }

  function raycast(ox, oy, angle, maxDist = 2000, ignoreWood = false) {
    const dx = Math.cos(angle);
    const dy = Math.sin(angle);
    let best = maxDist;
    let hitObs = null;
    for (let i = 0; i < obstacles.length; i++) {
      const o = obstacles[i];
      if (ignoreWood && o.type === 'wood') continue;
      // Round tree canopy casts smooth curved LOS shadow instead of a sharp 90deg square corner!
      const t = (o.type === 'tree')
        ? rayCircle(ox, oy, dx, dy, o.x + o.w / 2, o.y + o.h / 2, o.w * 0.42, best)
        : rayRect(ox, oy, dx, dy, o, best);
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
    const mId = (activeMap && activeMap.id) || 'dust2';
    const isHouse = mId === 'house' || mId === 'office';
    const isNature = mId === 'jungle' || mId === 'ancient';
    const isTech = ['train', 'nuke', 'cache', 'overpass', 'vertigo', 'skybridges'].includes(mId);

    if (A) {
      const tileKey = isTech ? 'tile_concrete' : (isNature ? 'tile_dirt' : (isHouse ? 'tile_stone' : 'tile_stone'));
      const tileImg = A.get(tileKey);
      if (tileImg) {
        const pat = ctx.createPattern(tileImg, 'repeat');
        if (pat) {
          ctx.save();
          ctx.globalAlpha = isHouse ? 0.14 : (isTech ? 0.32 : 0.26);
          ctx.fillStyle = pat;
          ctx.fillRect(0, 0, W, H);
          ctx.restore();
        }
      }
    }

    // Seeded deterministic PRNG for rich organic surface micro-detail (zero flicker!)
    let seed = 4219 + (mId.charCodeAt(0) * 97);
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    // Subtle organic surface speckles & weathered grain (no harsh 1px grid lines!)
    for (let i = 0; i < 4800; i++) {
      const px = rand() * W;
      const py = rand() * H;
      const s = 1 + rand() * 3.2;
      ctx.fillStyle = rand() > 0.5 ? 'rgba(255,246,225,0.08)' : 'rgba(28,22,16,0.08)';
      ctx.fillRect(px, py, s, s);
    }

    // Soft concrete / stone flagstone joints ONLY on non-nature, non-house maps (subtle, never harsh!)
    if (!isHouse && !isNature && mId !== 'skybridges') {
      ctx.save();
      ctx.strokeStyle = 'rgba(24, 20, 16, 0.085)';
      ctx.lineWidth = 1;
      for (let x = 0; x <= W; x += 96) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
      }
      for (let y = 0; y <= H; y += 96) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
      }
      ctx.restore();
    }

    // Helper: draw rich micro-grain inside any floor zone
    const paintGrain = (zx, zy, zw, zh, count, lightCol, darkCol, maxSize = 3.2) => {
      for (let i = 0; i < count; i++) {
        ctx.fillStyle = rand() > 0.48 ? lightCol : darkCol;
        const s = 1 + rand() * maxSize;
        ctx.fillRect(zx + rand() * zw, zy + rand() * zh, s, s * (0.7 + rand() * 0.6));
      }
    };

    // Floor zones (crafted materials — zero flat untextured rectangles!)
    for (const z of floorZones) {
      ctx.save();
      if (z.kind === 'tunnel') {
        const g = ctx.createLinearGradient(z.x, z.y, z.x + z.w, z.y + z.h);
        if (isTech) {
          g.addColorStop(0, '#4f565f');
          g.addColorStop(0.5, '#5b636d');
          g.addColorStop(1, '#474e56');
        } else {
          g.addColorStop(0, '#786752');
          g.addColorStop(0.5, '#86745d');
          g.addColorStop(1, '#6f5f4b');
        }
        ctx.fillStyle = g;
        ctx.fillRect(z.x, z.y, z.w, z.h);
        const tImg = A && A.get(isTech ? 'tile_concrete' : 'tile_stone');
        if (tImg) {
          ctx.globalAlpha = 0.22;
          ctx.fillStyle = ctx.createPattern(tImg, 'repeat');
          ctx.fillRect(z.x, z.y, z.w, z.h);
          ctx.globalAlpha = 1;
        }
        paintGrain(z.x, z.y, z.w, z.h, Math.min(240, (z.w * z.h) / 520), 'rgba(255,245,220,0.06)', 'rgba(18,14,10,0.12)', 2.8);
        // Subtle recessed inner AO shadow
        ctx.strokeStyle = 'rgba(14, 11, 8, 0.26)';
        ctx.lineWidth = 8;
        ctx.strokeRect(z.x + 4, z.y + 4, z.w - 8, z.h - 8);
      } else if (z.kind === 'concrete') {
        ctx.fillStyle = '#9aa0a6';
        ctx.fillRect(z.x, z.y, z.w, z.h);
        const concImg = A && A.get('tile_concrete');
        if (concImg) {
          ctx.globalAlpha = 0.32;
          ctx.fillStyle = ctx.createPattern(concImg, 'repeat');
          ctx.fillRect(z.x, z.y, z.w, z.h);
          ctx.globalAlpha = 1;
        }
        // Subtle expansion joints
        ctx.strokeStyle = 'rgba(30, 35, 42, 0.18)';
        ctx.lineWidth = 1.2;
        for (let cx = z.x; cx < z.x + z.w; cx += 64) { ctx.beginPath(); ctx.moveTo(cx, z.y); ctx.lineTo(cx, z.y + z.h); ctx.stroke(); }
        for (let cy = z.y; cy < z.y + z.h; cy += 64) { ctx.beginPath(); ctx.moveTo(z.x, cy); ctx.lineTo(z.x + z.w, cy); ctx.stroke(); }
        paintGrain(z.x, z.y, z.w, z.h, Math.min(220, (z.w * z.h) / 550), 'rgba(255,255,255,0.08)', 'rgba(20,24,28,0.09)', 2.8);
      } else if (z.kind === 'site') {
        if (mId === 'jungle') {
          // Organic sunlit sandy dirt courtyard radiating around the Giant Tree!
          const cx = z.x + z.w / 2, cy = z.y + z.h / 2, rx = z.w * 0.5, ry = z.h * 0.5;
          const sg = ctx.createRadialGradient(cx, cy, Math.min(rx, ry) * 0.25, cx, cy, Math.max(rx, ry) * 1.05);
          sg.addColorStop(0, '#c4a678'); sg.addColorStop(0.75, '#a88a5d'); sg.addColorStop(1, 'rgba(78, 115, 59, 0)');
          ctx.fillStyle = sg;
          ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
        } else {
          ctx.fillStyle = isTech ? '#8c949c' : '#c4aa7e';
          ctx.fillRect(z.x, z.y, z.w, z.h);
          const stImg = A && A.get(isTech ? 'tile_concrete' : 'tile_stone');
          if (stImg) {
            ctx.globalAlpha = 0.25;
            ctx.fillStyle = ctx.createPattern(stImg, 'repeat');
            ctx.fillRect(z.x, z.y, z.w, z.h);
            ctx.globalAlpha = 1;
          }
          paintGrain(z.x, z.y, z.w, z.h, 160, 'rgba(255,248,230,0.09)', 'rgba(42,30,18,0.09)', 3.0);
          ctx.strokeStyle = 'rgba(255,248,230,0.16)';
          ctx.lineWidth = 2;
          ctx.strokeRect(z.x + 2, z.y + 2, z.w - 4, z.h - 4);
        }
      } else if (z.kind === 'elevated') {
        // Drop shadow off the raised stone platform ledge (south/east!)
        ctx.fillStyle = 'rgba(18, 14, 10, 0.28)';
        ctx.fillRect(z.x + 6, z.y + 7, z.w, z.h);
        const g = ctx.createLinearGradient(z.x, z.y, z.x + z.w, z.y + z.h);
        g.addColorStop(0, '#dbc39a');
        g.addColorStop(1, '#c8ac7d');
        ctx.fillStyle = g;
        ctx.fillRect(z.x, z.y, z.w, z.h);
        const stImg = A && A.get('tile_stone');
        if (stImg) {
          ctx.globalAlpha = 0.18;
          ctx.fillStyle = ctx.createPattern(stImg, 'repeat');
          ctx.fillRect(z.x, z.y, z.w, z.h);
          ctx.globalAlpha = 1;
        }
        ctx.strokeStyle = 'rgba(255, 250, 235, 0.35)';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(z.x, z.y + z.h); ctx.lineTo(z.x, z.y); ctx.lineTo(z.x + z.w, z.y); ctx.stroke();
        ctx.strokeStyle = 'rgba(72, 52, 26, 0.42)';
        ctx.beginPath(); ctx.moveTo(z.x + z.w, z.y); ctx.lineTo(z.x + z.w, z.y + z.h); ctx.lineTo(z.x, z.y + z.h); ctx.stroke();
      } else if (z.kind === 'pit') {
        ctx.fillStyle = '#9c8056';
        ctx.fillRect(z.x, z.y, z.w, z.h);
        ctx.strokeStyle = 'rgba(28, 18, 10, 0.25)';
        ctx.lineWidth = 6;
        ctx.strokeRect(z.x + 3, z.y + 3, z.w - 6, z.h - 6);
        paintGrain(z.x, z.y, z.w, z.h, 140, 'rgba(255,240,200,0.08)', 'rgba(35,24,14,0.12)', 3);
      } else if (z.kind === 'terracotta') {
        // Staggered warm Mediterranean terracotta tiles
        ctx.fillStyle = '#a36544';
        ctx.fillRect(z.x, z.y, z.w, z.h);
        const bw = 34, bh = 22;
        for (let row = 0, py = z.y; py < z.y + z.h; row++, py += bh) {
          const off = (row % 2) * (bw * 0.5);
          for (let px = z.x - off; px < z.x + z.w; px += bw) {
            const x0 = Math.max(z.x, px), x1 = Math.min(z.x + z.w, px + bw - 2);
            const y1 = Math.min(z.y + z.h, py + bh - 2);
            if (x1 <= x0 || y1 <= py) continue;
            const shade = Math.floor((rand() - 0.5) * 24);
            ctx.fillStyle = `rgb(${168 + shade}, ${105 + Math.floor(shade * 0.7)}, ${74 + Math.floor(shade * 0.5)})`;
            ctx.fillRect(x0, py, x1 - x0, y1 - py);
          }
        }
        paintGrain(z.x, z.y, z.w, z.h, 120, 'rgba(255,230,200,0.08)', 'rgba(40,18,10,0.09)', 2.4);
      } else if (z.kind === 'mosaic') {
        ctx.fillStyle = '#bdb5a4';
        ctx.fillRect(z.x, z.y, z.w, z.h);
        for (let py = z.y; py < z.y + z.h; py += 28) {
          for (let px = z.x; px < z.x + z.w; px += 28) {
            const checker = (((px - z.x) / 28) + ((py - z.y) / 28)) % 2 === 0;
            ctx.fillStyle = checker ? 'rgba(44, 142, 160, 0.14)' : 'rgba(255, 248, 228, 0.14)';
            ctx.fillRect(px + 2, py + 2, Math.min(24, z.x + z.w - px - 2), Math.min(24, z.y + z.h - py - 2));
          }
        }
        ctx.strokeStyle = 'rgba(44, 142, 160, 0.34)';
        ctx.lineWidth = 3;
        ctx.strokeRect(z.x + 8, z.y + 8, z.w - 16, z.h - 16);
      } else if (z.kind === 'water') {
        // Recessed stone canal bank + deep turquoise-to-navy seabed gradient!
        // Outer carved stone coping rim
        ctx.fillStyle = '#8b8373';
        ctx.fillRect(z.x - 5, z.y - 5, z.w + 10, z.h + 10);
        // Deep inner bank edge AO gradient
        const wg = ctx.createRadialGradient(
          z.x + z.w / 2, z.y + z.h / 2, Math.min(z.w, z.h) * 0.1,
          z.x + z.w / 2, z.y + z.h / 2, Math.max(z.w, z.h) * 0.72
        );
        wg.addColorStop(0, '#1fa5b8');
        wg.addColorStop(0.55, '#13728a');
        wg.addColorStop(1, '#0b4459');
        ctx.fillStyle = wg;
        ctx.fillRect(z.x, z.y, z.w, z.h);
        // Subtle submerged river pebbles & sandy floor variation
        const pCount = Math.min(180, Math.floor((z.w * z.h) / 900));
        for (let i = 0; i < pCount; i++) {
          const px = z.x + 10 + rand() * Math.max(4, z.w - 20);
          const py = z.y + 10 + rand() * Math.max(4, z.h - 20);
          ctx.fillStyle = rand() > 0.5 ? 'rgba(94, 212, 224, 0.12)' : 'rgba(6, 36, 52, 0.25)';
          ctx.beginPath(); ctx.ellipse(px, py, 3 + rand() * 8, 2 + rand() * 5, rand() * Math.PI, 0, Math.PI * 2); ctx.fill();
        }
        // Dark undercut bank shadow along top & left rims (sells water depth below ground!)
        ctx.fillStyle = 'rgba(4, 20, 30, 0.42)';
        ctx.fillRect(z.x, z.y, z.w, 8);
        ctx.fillRect(z.x, z.y, 8, z.h);
        // Light stone lip highlight along bottom & right banks
        ctx.strokeStyle = 'rgba(218, 244, 250, 0.28)';
        ctx.lineWidth = 2;
        ctx.strokeRect(z.x + 1, z.y + 1, z.w - 2, z.h - 2);
        // (Live animated water caustics & shoreline foam draw every frame in game.js!)
      } else if (z.kind === 'grass') {
        // Rich organic mottled lawn / jungle meadow with moss clumps & grass blade texture!
        const gg = ctx.createLinearGradient(z.x, z.y, z.x + z.w, z.y + z.h);
        gg.addColorStop(0, '#4d6f3c');
        gg.addColorStop(0.5, '#466736');
        gg.addColorStop(1, '#3d5a2e');
        ctx.fillStyle = gg;
        ctx.fillRect(z.x, z.y, z.w, z.h);
        // Soft sunlit & mossy organic turf patches
        const patchCount = Math.min(90, Math.floor((z.w * z.h) / 4800));
        for (let i = 0; i < patchCount; i++) {
          const px = z.x + rand() * z.w;
          const py = z.y + rand() * z.h;
          const pr = 18 + rand() * 44;
          const pg = ctx.createRadialGradient(px, py, 2, px, py, pr);
          if (rand() > 0.45) {
            pg.addColorStop(0, 'rgba(118, 168, 72, 0.22)');
            pg.addColorStop(1, 'rgba(118, 168, 72, 0)');
          } else {
            pg.addColorStop(0, 'rgba(30, 52, 22, 0.26)');
            pg.addColorStop(1, 'rgba(30, 52, 22, 0)');
          }
          ctx.fillStyle = pg;
          ctx.beginPath(); ctx.arc(px, py, pr, 0, Math.PI * 2); ctx.fill();
        }
        // Subtle crisp grass blade strokes
        const blades = Math.min(600, Math.floor((z.w * z.h) / 680));
        for (let i = 0; i < blades; i++) {
          const bx = z.x + rand() * z.w;
          const by = z.y + rand() * z.h;
          ctx.fillStyle = rand() > 0.4 ? 'rgba(138, 186, 86, 0.28)' : 'rgba(26, 46, 18, 0.28)';
          ctx.fillRect(bx, by, 1.8, 3.5 + rand() * 3.5);
        }
        // Tiny occasional fallen leaves / clover specks
        for (let i = 0; i < Math.min(35, Math.floor((z.w * z.h) / 14000)); i++) {
          ctx.fillStyle = rand() > 0.6 ? 'rgba(232, 210, 128, 0.45)' : 'rgba(244, 240, 220, 0.35)';
          ctx.beginPath(); ctx.arc(z.x + rand() * z.w, z.y + rand() * z.h, 1.6, 0, Math.PI * 2); ctx.fill();
        }
        // Soft natural dirt/stone edging
        ctx.strokeStyle = 'rgba(28, 42, 18, 0.38)';
        ctx.lineWidth = 4;
        ctx.strokeRect(z.x + 2, z.y + 2, z.w - 4, z.h - 4);
      } else if (z.kind === 'cobble') {
        // Real staggered European cobblestone street!
        ctx.fillStyle = '#7d6b56';
        ctx.fillRect(z.x, z.y, z.w, z.h);
        const cw = 26, ch = 18;
        for (let row = 0, py = z.y; py < z.y + z.h; row++, py += ch) {
          const off = (row % 2) * (cw * 0.5);
          for (let px = z.x - off; px < z.x + z.w; px += cw) {
            const x0 = Math.max(z.x + 1, px + 1), x1 = Math.min(z.x + z.w - 1, px + cw - 2);
            const y0 = py + 1, y1 = Math.min(z.y + z.h - 1, py + ch - 2);
            if (x1 <= x0 || y1 <= y0) continue;
            const d = Math.floor((rand() - 0.5) * 28);
            ctx.fillStyle = `rgb(${176 + d}, ${152 + Math.floor(d * 0.88)}, ${124 + Math.floor(d * 0.72)})`;
            ctx.beginPath(); ctx.roundRect(x0, y0, x1 - x0, y1 - y0, 3); ctx.fill();
            ctx.fillStyle = 'rgba(255, 245, 224, 0.14)';
            ctx.fillRect(x0 + 1, y0 + 1, x1 - x0 - 2, 2);
          }
        }
      } else if (z.kind === 'steel') {
        const sg = ctx.createLinearGradient(z.x, z.y, z.x, z.y + z.h);
        sg.addColorStop(0, '#6e7c8a'); sg.addColorStop(1, '#586471');
        ctx.fillStyle = sg;
        ctx.fillRect(z.x, z.y, z.w, z.h);
        const metImg = A && A.get('tile_metal');
        if (metImg) {
          ctx.globalAlpha = 0.28;
          ctx.fillStyle = ctx.createPattern(metImg, 'repeat');
          ctx.fillRect(z.x, z.y, z.w, z.h);
          ctx.globalAlpha = 1;
        }
        ctx.strokeStyle = 'rgba(20, 28, 38, 0.35)';
        ctx.lineWidth = 2;
        ctx.strokeRect(z.x + 2, z.y + 2, z.w - 4, z.h - 4);
      } else if (z.kind === 'hazard') {
        ctx.fillStyle = '#7c8288';
        ctx.fillRect(z.x, z.y, z.w, z.h);
        // Diagonal black/amber caution border band
        ctx.save();
        ctx.beginPath();
        ctx.rect(z.x, z.y, z.w, z.h);
        ctx.rect(z.x + 12, z.y + 12, Math.max(0, z.w - 24), Math.max(0, z.h - 24));
        ctx.clip('evenodd');
        ctx.fillStyle = '#eab308';
        ctx.fillRect(z.x, z.y, z.w, z.h);
        ctx.fillStyle = '#18181b';
        for (let sx = z.x - z.h; sx < z.x + z.w + z.h; sx += 22) {
          ctx.beginPath();
          ctx.moveTo(sx, z.y); ctx.lineTo(sx + 11, z.y);
          ctx.lineTo(sx + 11 - z.h, z.y + z.h); ctx.lineTo(sx - z.h, z.y + z.h);
          ctx.closePath(); ctx.fill();
        }
        ctx.restore();
      } else if (z.kind === 'rail') {
        // Authentic crushed-gravel railway ballast bed + wooden sleepers + gleaming steel rails!
        ctx.fillStyle = '#5b5e63';
        ctx.fillRect(z.x, z.y, z.w, z.h);
        paintGrain(z.x, z.y, z.w, z.h, Math.min(480, (z.w * z.h) / 360), 'rgba(210,214,220,0.16)', 'rgba(22,24,28,0.28)', 3.2);
        const horiz = z.w >= z.h * 1.4;
        if (horiz) {
          // Horizontal express railway tracks (DE_TRAIN live track!)
          const midY = z.y + z.h / 2;
          for (let tx = z.x + 12; tx < z.x + z.w - 10; tx += 26) {
            ctx.fillStyle = '#3f2e22';
            ctx.fillRect(tx, midY - 36, 10, 72);
            ctx.fillStyle = 'rgba(255,220,180,0.08)';
            ctx.fillRect(tx + 1, midY - 35, 3, 70);
            // Metallic tie plates
            ctx.fillStyle = '#20242a';
            ctx.fillRect(tx + 1, midY - 29, 8, 6);
            ctx.fillRect(tx + 1, midY + 23, 8, 6);
          }
          // Brushed steel rails
          ctx.fillStyle = '#3f4650';
          ctx.fillRect(z.x, midY - 28, z.w, 6);
          ctx.fillRect(z.x, midY + 22, z.w, 6);
          ctx.fillStyle = '#cbd5e1';
          ctx.fillRect(z.x, midY - 27, z.w, 2.2);
          ctx.fillRect(z.x, midY + 23, z.w, 2.2);
        } else {
          // Vertical yard siding rails inside concrete warehouse bays
          const concImg = A && A.get('tile_concrete');
          if (concImg) {
            ctx.globalAlpha = 0.24;
            ctx.fillStyle = ctx.createPattern(concImg, 'repeat');
            ctx.fillRect(z.x, z.y, z.w, z.h);
            ctx.globalAlpha = 1;
          }
          for (let rx = z.x + 56; rx < z.x + z.w - 40; rx += 120) {
            ctx.fillStyle = 'rgba(30, 32, 36, 0.22)';
            ctx.fillRect(rx - 22, z.y, 44, z.h);
            for (let ty = z.y + 10; ty < z.y + z.h - 10; ty += 26) {
              ctx.fillStyle = '#3a2b20';
              ctx.fillRect(rx - 20, ty, 40, 8);
            }
            ctx.fillStyle = '#475569';
            ctx.fillRect(rx - 15, z.y, 4, z.h);
            ctx.fillRect(rx + 11, z.y, 4, z.h);
            ctx.fillStyle = '#cbd5e1';
            ctx.fillRect(rx - 14, z.y, 1.5, z.h);
            ctx.fillRect(rx + 12, z.y, 1.5, z.h);
          }
        }
      } else if (z.kind === 'snow') {
        const sn = ctx.createLinearGradient(z.x, z.y, z.x + z.w, z.y + z.h);
        sn.addColorStop(0, '#f4f8fc'); sn.addColorStop(1, '#dce7f2');
        ctx.fillStyle = sn;
        ctx.fillRect(z.x, z.y, z.w, z.h);
        for (let i = 0; i < 40; i++) {
          ctx.fillStyle = rand() > 0.5 ? 'rgba(176,204,232,0.22)' : 'rgba(255,255,255,0.45)';
          ctx.beginPath(); ctx.ellipse(z.x + rand() * z.w, z.y + rand() * z.h, 24 + rand() * 55, 8 + rand() * 18, -0.15, 0, Math.PI * 2); ctx.fill();
        }
      } else if (z.kind === 'carpet') {
        // Rich woven crimson Persian rug with geometric damask border, inner medallion & real side fringe!
        // Real cotton tassels along left & right edges
        ctx.fillStyle = '#e7dbc2';
        for (let fy = z.y + 8; fy < z.y + z.h - 6; fy += 7) {
          ctx.fillRect(z.x - 8, fy, 8, 2.5);
          ctx.fillRect(z.x + z.w, fy, 8, 2.5);
        }
        const rg = ctx.createRadialGradient(z.x + z.w / 2, z.y + z.h / 2, 16, z.x + z.w / 2, z.y + z.h / 2, Math.max(z.w, z.h) * 0.65);
        rg.addColorStop(0, '#962b3a');
        rg.addColorStop(0.6, '#7a222f');
        rg.addColorStop(1, '#581721');
        ctx.fillStyle = rg;
        ctx.fillRect(z.x, z.y, z.w, z.h);
        // Subtle woven fabric horizontal texture
        for (let wy = z.y; wy < z.y + z.h; wy += 3) {
          ctx.fillStyle = wy % 6 === 0 ? 'rgba(255,220,210,0.035)' : 'rgba(18,4,8,0.055)';
          ctx.fillRect(z.x, wy, z.w, 1);
        }
        // Double gold woven border + diamond corner accents
        ctx.strokeStyle = '#d4a24e';
        ctx.lineWidth = 4;
        ctx.strokeRect(z.x + 12, z.y + 12, z.w - 24, z.h - 24);
        ctx.strokeStyle = 'rgba(235, 198, 120, 0.5)';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(z.x + 22, z.y + 22, z.w - 44, z.h - 44);
        // Subtle center woven medallion
        if (z.w >= 200 && z.h >= 200) {
          const mx = z.x + z.w / 2, my = z.y + z.h / 2;
          ctx.strokeStyle = 'rgba(212, 162, 78, 0.35)';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(mx, my - 72); ctx.lineTo(mx + 92, my); ctx.lineTo(mx, my + 72); ctx.lineTo(mx - 92, my); ctx.closePath();
          ctx.stroke();
        }
        // Soft floor contact drop shadow under rug
        ctx.strokeStyle = 'rgba(20, 12, 8, 0.35)';
        ctx.lineWidth = 3;
        ctx.strokeRect(z.x, z.y, z.w, z.h);
      } else if (z.kind === 'parquet') {
        // Staggered warm oak hardwood floorboards with wood grain & individual plank tone variation!
        ctx.fillStyle = '#9c7149';
        ctx.fillRect(z.x, z.y, z.w, z.h);
        const plankH = 24, plankW = 112;
        for (let row = 0, py = z.y; py < z.y + z.h; row++, py += plankH) {
          const off = (row * 37) % plankW;
          for (let px = z.x - off; px < z.x + z.w; px += plankW) {
            const x0 = Math.max(z.x, px), x1 = Math.min(z.x + z.w, px + plankW);
            const y1 = Math.min(z.y + z.h, py + plankH);
            if (x1 <= x0 || y1 <= py) continue;
            const d = Math.floor((rand() - 0.5) * 26);
            ctx.fillStyle = `rgb(${172 + d}, ${128 + Math.floor(d * 0.8)}, ${84 + Math.floor(d * 0.6)})`;
            ctx.fillRect(x0, py, x1 - x0, y1 - py);
            // Wood grain streaks
            ctx.fillStyle = 'rgba(72, 42, 18, 0.11)';
            ctx.fillRect(x0 + 4, py + 5 + rand() * 4, x1 - x0 - 8, 1.5);
            ctx.fillRect(x0 + 6, py + 13 + rand() * 4, x1 - x0 - 12, 1.2);
            // Crisp dark plank seams
            ctx.strokeStyle = 'rgba(54, 30, 14, 0.34)';
            ctx.lineWidth = 1;
            ctx.strokeRect(x0 + 0.5, py + 0.5, x1 - x0 - 1, y1 - py - 1);
          }
        }
      }
      ctx.restore();
    }

      // Anubis: carved timber/stone footbridge spanning the turquoise canal!
      if (mId === 'anubis') {
        const bx = 700, by = 606, bw = 170, bh = 138;
        ctx.save();
        ctx.fillStyle = 'rgba(4, 24, 34, 0.42)';
        ctx.fillRect(bx + 10, by + 12, bw, bh);
        const bg = ctx.createLinearGradient(bx, by, bx + bw, by);
        bg.addColorStop(0, '#9c7853'); bg.addColorStop(0.5, '#b68e62'); bg.addColorStop(1, '#8c6a47');
        ctx.fillStyle = bg; ctx.fillRect(bx, by, bw, bh);
        for (let py = by + 6; py < by + bh - 4; py += 16) {
          ctx.fillStyle = 'rgba(54, 32, 16, 0.28)'; ctx.fillRect(bx, py, bw, 2);
        }
        ctx.fillStyle = '#d1c2a5';
        ctx.fillRect(bx - 6, by, 10, bh); ctx.fillRect(bx + bw - 4, by, 10, bh);
        ctx.restore();
      }
      // Bomb site painted decals (high-contrast cream/gold stencil on House crimson carpet!)
    for (const key of ['A', 'B']) {
      const s = sites[key];
      ctx.save();
      const hazImg = A && A.get('tile_hazard');
      if (hazImg && isTech) {
        ctx.globalAlpha = 0.22;
        ctx.drawImage(hazImg, s.x, s.y, s.w, s.h);
        ctx.globalAlpha = 1;
      }
      const onCarpet = mId === 'house' && key === 'A';
      ctx.strokeStyle = onCarpet ? 'rgba(253, 230, 138, 0.85)' : 'rgba(185, 42, 34, 0.78)';
      ctx.lineWidth = 4;
      ctx.setLineDash([16, 10]);
      ctx.strokeRect(s.x, s.y, s.w, s.h);
      ctx.setLineDash([]);
      ctx.fillStyle = onCarpet ? 'rgba(250, 204, 21, 0.14)' : 'rgba(185, 42, 34, 0.13)';
      ctx.fillRect(s.x, s.y, s.w, s.h);
      // Corner L-brackets for crisp CS2 bombsite framing
      const bl = 18;
      ctx.strokeStyle = onCarpet ? 'rgba(254, 240, 138, 0.88)' : 'rgba(248, 113, 113, 0.65)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(s.x, s.y + bl); ctx.lineTo(s.x, s.y); ctx.lineTo(s.x + bl, s.y);
      ctx.moveTo(s.x + s.w - bl, s.y); ctx.lineTo(s.x + s.w, s.y); ctx.lineTo(s.x + s.w, s.y + bl);
      ctx.moveTo(s.x, s.y + s.h - bl); ctx.lineTo(s.x, s.y + s.h); ctx.lineTo(s.x + bl, s.y + s.h);
      ctx.moveTo(s.x + s.w - bl, s.y + s.h); ctx.lineTo(s.x + s.w, s.y + s.h); ctx.lineTo(s.x + s.w, s.y + s.h - bl);
      ctx.stroke();

      // Bold stencil letter
      ctx.font = '900 96px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      if (onCarpet) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
        ctx.fillText(key, s.cx + 3, s.cy + 7);
        ctx.fillStyle = 'rgba(253, 230, 138, 0.82)';
      } else {
        ctx.fillStyle = 'rgba(185, 42, 34, 0.44)';
      }
      ctx.fillText(key, s.cx, s.cy + 4);
      ctx.restore();
    }

    // Subtle ground directional lane arrows ONLY on Dust II
    if (mId === 'dust2') {
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 250, 235, 0.16)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(755, 1185); ctx.lineTo(755, 1050);
      ctx.moveTo(1175, 1140); ctx.lineTo(1175, 1038);
      ctx.moveTo(220, 1140); ctx.lineTo(220, 1038);
      ctx.stroke();
      ctx.restore();
    }

    // Multi-pass Ambient Occlusion + Soft Grounded Shadows (SE directional sunlight!)
    for (const o of obstacles) {
      if (o.type === 'tree') {
        const cx = o.x + o.w / 2 + 16, cy = o.y + o.h / 2 + 18, r = o.w * 0.56;
        const sg = ctx.createRadialGradient(cx, cy, r * 0.25, cx, cy, r * 1.15);
        sg.addColorStop(0, 'rgba(12, 22, 10, 0.46)');
        sg.addColorStop(1, 'rgba(12, 22, 10, 0)');
        ctx.fillStyle = sg;
        ctx.beginPath(); ctx.ellipse(cx, cy, r * 1.08, r * 0.96, 0.25, 0, Math.PI * 2); ctx.fill();
      } else if (o.type === 'armchair') {
        ctx.fillStyle = 'rgba(20, 10, 6, 0.36)';
        ctx.beginPath(); ctx.roundRect(o.x + 12, o.y + 14, o.w, o.h, 24); ctx.fill();
      } else if (o.type === 'crate' && o.w <= 62 && o.h <= 64) {
        // Soft elliptical contact shadow under barrels/tires/small boxes (NEVER square boxes!)
        const cx = o.x + o.w / 2 + 5, cy = o.y + o.h / 2 + 7;
        const sg = ctx.createRadialGradient(cx, cy, 4, cx, cy, Math.max(o.w, o.h) * 0.65);
        sg.addColorStop(0, 'rgba(12, 10, 8, 0.44)');
        sg.addColorStop(1, 'rgba(12, 10, 8, 0)');
        ctx.fillStyle = sg;
        ctx.beginPath(); ctx.ellipse(cx, cy, o.w * 0.58, o.h * 0.52, 0, 0, Math.PI * 2); ctx.fill();
      } else if (o.type === 'wood') {
        ctx.fillStyle = 'rgba(18, 14, 10, 0.34)';
        ctx.fillRect(o.x + 5, o.y + 6, o.w, o.h);
      } else {
        // Soft layered wall/crate shadow + subtle contact AO halo
        ctx.fillStyle = 'rgba(14, 12, 10, 0.16)';
        ctx.fillRect(o.x - 5, o.y - 5, o.w + 18, o.h + 20);
        ctx.fillStyle = 'rgba(14, 12, 10, 0.32)';
        ctx.fillRect(o.x + 9, o.y + 11, o.w, o.h);
      }
    }

    // Draw 2.5D architectural walls, natural crates, doors, organic Jungle trees & plush velvet armchair!
    const palObs = activeMap.palette || dust2Preset.palette;
    for (const o of obstacles) {
      if (o.type === 'wall') {
        // Base outer thickness
        ctx.fillStyle = palObs.wallOuter;
        ctx.fillRect(o.x, o.y, o.w, o.h);
        // Textured interior masonry / concrete cap!
        ctx.save();
        ctx.beginPath(); ctx.rect(o.x + 3, o.y + 3, Math.max(0, o.w - 6), Math.max(0, o.h - 6)); ctx.clip();
        ctx.fillStyle = palObs.wallCap;
        ctx.fillRect(o.x, o.y, o.w, o.h);
        // Subtle procedural stone/brick block seams along wall length
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.14)';
        ctx.lineWidth = 1.2;
        if (o.w >= o.h) {
          for (let bx = o.x + 36; bx < o.x + o.w - 8; bx += 42) {
            ctx.beginPath(); ctx.moveTo(bx, o.y + 3); ctx.lineTo(bx, o.y + o.h - 3); ctx.stroke();
          }
        } else {
          for (let by = o.y + 36; by < o.y + o.h - 8; by += 42) {
            ctx.beginPath(); ctx.moveTo(o.x + 3, by); ctx.lineTo(o.x + o.w - 3, by); ctx.stroke();
          }
        }
        // Subtle weathering specks on wall top
        const ws = Math.min(48, Math.floor((o.w * o.h) / 550));
        for (let k = 0; k < ws; k++) {
          ctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.09)';
          ctx.fillRect(o.x + rand() * o.w, o.y + rand() * o.h, 2 + rand() * 4, 2 + rand() * 4);
        }
        ctx.restore();
        // Soft directional 2.5D sunlight bevel (refined, never harsh white!)
        ctx.strokeStyle = 'rgba(255, 250, 236, 0.13)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(o.x + 1, o.y + o.h - 1); ctx.lineTo(o.x + 1, o.y + 1); ctx.lineTo(o.x + o.w - 1, o.y + 1);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(8, 10, 14, 0.44)';
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.moveTo(o.x + o.w - 1, o.y + 1); ctx.lineTo(o.x + o.w - 1, o.y + o.h - 1); ctx.lineTo(o.x + 1, o.y + o.h - 1);
        ctx.stroke();
      } else if (o.type === 'crate') {
        const ratio = o.w / Math.max(1, o.h);
        const hHash = Math.abs(Math.floor(o.x * 13 + o.y * 7)) % 10;
        let drawn = false;
        let isRoundProp = false;
        if (A) {
          if (ratio >= 1.55 && o.h <= 64) {
            const propImg = (hHash % 2 === 0 ? A.get('sandbags') : A.get('barrier')) || A.get('crate_wood');
            if (propImg) {
              const tiles = Math.max(1, Math.round(o.w / Math.max(o.h * 1.85, 60)));
              const tw = o.w / tiles;
              for (let ti = 0; ti < tiles; ti++) ctx.drawImage(propImg, o.x + ti * tw, o.y, tw, o.h);
              drawn = true; isRoundProp = true;
            }
          } else if (ratio <= 0.62) {
            const propImg = (hHash % 2 === 0 ? A.get('crate_ammo') : A.get('crate_wood')) || A.get('crate_wood');
            if (propImg) {
              const tiles = Math.max(1, Math.round(o.h / Math.max(o.w, 34)));
              const th = o.h / tiles;
              for (let ti = 0; ti < tiles; ti++) ctx.drawImage(propImg, o.x, o.y + ti * th, o.w, th);
              drawn = true;
            }
          } else if (ratio >= 1.55) {
            const propImg = (hHash % 2 === 0 ? A.get('crate_wood') : A.get('crate_ammo'));
            if (propImg) {
              const tiles = Math.max(1, Math.round(o.w / Math.max(o.h, 36)));
              const tw = o.w / tiles;
              for (let ti = 0; ti < tiles; ti++) ctx.drawImage(propImg, o.x + ti * tw, o.y, tw, o.h);
              drawn = true;
            }
          } else if (o.w <= 62 && o.h <= 64 && ratio >= 0.68 && ratio <= 1.35) {
            const propImg = (hHash < 3 ? A.get('barrel_red') : (hHash < 5 ? A.get('barrel_blue') : (hHash < 7 ? A.get('tires') : A.get('cardboard')))) || A.get('crate_wood');
            if (propImg) {
              ctx.drawImage(propImg, o.x, o.y, o.w, o.h);
              drawn = true; isRoundProp = true;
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
        // NEVER draw ugly black square bounding boxes around round barrels/tires/sandbags/crates!
        if (!drawn) {
          ctx.fillStyle = palObs.crateOuter;
          ctx.fillRect(o.x, o.y, o.w, o.h);
          ctx.fillStyle = palObs.crateInner;
          ctx.fillRect(o.x + 4, o.y + 4, o.w - 8, o.h - 8);
          ctx.strokeStyle = palObs.crateStroke;
          ctx.lineWidth = 2;
          ctx.strokeRect(o.x, o.y, o.w, o.h);
        }
        void isRoundProp;
      } else if (o.type === 'wood') {
        const wg = ctx.createLinearGradient(o.x, o.y, o.x + o.w, o.y + o.h);
        wg.addColorStop(0, '#8c552a'); wg.addColorStop(1, '#633716');
        ctx.fillStyle = wg;
        ctx.fillRect(o.x, o.y, o.w, o.h);
        ctx.strokeStyle = '#331b09';
        ctx.lineWidth = 1.6;
        ctx.strokeRect(o.x, o.y, o.w, o.h);
        // Double-door hinge & plank detail
        ctx.strokeStyle = 'rgba(255,215,170,0.28)';
        ctx.beginPath();
        if (o.w > o.h) {
          ctx.moveTo(o.x + 2, o.y + o.h / 2); ctx.lineTo(o.x + o.w - 2, o.y + o.h / 2);
        } else {
          ctx.moveTo(o.x + o.w / 2, o.y + 2); ctx.lineTo(o.x + o.w / 2, o.y + o.h - 2);
        }
        ctx.stroke();
      } else if (o.type === 'tree') {
        // Completely rebuilt organic Jungle Tree: gnarled bark roots + irregular multi-tier canopy!
        const cx = o.x + o.w / 2;
        const cy = o.y + o.h / 2;
        const rad = o.w * 0.50;
        let ts = Math.floor(cx * 31 + cy * 17) || 123;
        const trand = () => { ts = (ts * 16807) % 2147483647; return (ts - 1) / 2147483646; };

        // Gnarled radiating buttress roots peeking under canopy
        ctx.fillStyle = '#4a311c';
        ctx.strokeStyle = '#24160a';
        ctx.lineWidth = 2;
        for (let ri = 0; ri < 6; ri++) {
          const a = (ri / 6) * Math.PI * 2 + trand() * 0.5;
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(a - 0.25) * rad * 0.35, cy + Math.sin(a - 0.25) * rad * 0.35);
          ctx.quadraticCurveTo(cx + Math.cos(a) * rad * 0.85, cy + Math.sin(a) * rad * 0.85, cx + Math.cos(a) * rad * 1.06, cy + Math.sin(a) * rad * 1.06);
          ctx.quadraticCurveTo(cx + Math.cos(a + 0.18) * rad * 0.72, cy + Math.sin(a + 0.18) * rad * 0.72, cx + Math.cos(a + 0.28) * rad * 0.35, cy + Math.sin(a + 0.28) * rad * 0.35);
          ctx.closePath();
          ctx.fill(); ctx.stroke();
        }
        // Layer 1: Deep dark forest canopy silhouette (irregular leaf puffs!)
        const drawLeafCluster = (lx, ly, lr, col, rimCol) => {
          ctx.fillStyle = col;
          ctx.beginPath();
          const lobes = 7 + Math.floor(trand() * 3);
          for (let i = 0; i <= lobes * 2; i++) {
            const ang = (i / (lobes * 2)) * Math.PI * 2;
            const rMod = i % 2 === 0 ? lr * (0.9 + trand() * 0.2) : lr * (0.68 + trand() * 0.14);
            const px = lx + Math.cos(ang) * rMod;
            const py = ly + Math.sin(ang) * rMod;
            if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.fill();
          if (rimCol) { ctx.strokeStyle = rimCol; ctx.lineWidth = 1.6; ctx.stroke(); }
        };
        for (let i = 0; i < 9; i++) {
          const a = (i / 9) * Math.PI * 2 + trand() * 0.35;
          const d = rad * (0.34 + trand() * 0.30);
          drawLeafCluster(cx + Math.cos(a) * d, cy + Math.sin(a) * d, rad * (0.34 + trand() * 0.12), '#173e1f', '#0d2612');
        }
        // Layer 2: Rich mid-tone emerald foliage tufts
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2 + 0.4 + trand() * 0.3;
          const d = rad * (0.20 + trand() * 0.32) - (i < 3 ? 6 : 0);
          drawLeafCluster(cx + Math.cos(a) * d - 4, cy + Math.sin(a) * d - 4, rad * (0.29 + trand() * 0.11), i % 2 === 0 ? '#276530' : '#317938', null);
        }
        // Layer 3: Sunlit golden-green top-left crown highlights (NW sun!)
        drawLeafCluster(cx - rad * 0.18, cy - rad * 0.20, rad * 0.34, '#4b9b42', null);
        drawLeafCluster(cx + rad * 0.14, cy - rad * 0.16, rad * 0.24, '#5aae4a', null);
        drawLeafCluster(cx - rad * 0.16, cy - rad * 0.22, rad * 0.19, '#7bc85c', null);
        // Tiny warm dappled leaf highlight flecks
        for (let i = 0; i < 16; i++) {
          const a = trand() * Math.PI * 2;
          const d = trand() * rad * 0.62;
          ctx.fillStyle = trand() > 0.5 ? 'rgba(170, 232, 118, 0.38)' : 'rgba(12, 34, 16, 0.35)';
          ctx.beginPath(); ctx.ellipse(cx + Math.cos(a) * d, cy + Math.sin(a) * d, 3 + trand() * 4, 2 + trand() * 2.5, a, 0, Math.PI * 2); ctx.fill();
        }
      } else if (o.type === 'armchair') {
        // Completely rebuilt Sculpted Plush Velvet Armchair (tufted buttons, piped seams, walnut legs & woven pillow!)
        const x = o.x, y = o.y, w = o.w, h = o.h;
        // Peeking carved walnut wooden legs at front corners
        ctx.fillStyle = '#3b2114';
        ctx.beginPath(); ctx.arc(x + 20, y + h - 8, 9, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(x + w - 20, y + h - 8, 9, 0, Math.PI * 2); ctx.fill();
        // Rounded plush outer shell
        ctx.fillStyle = '#47151f';
        ctx.beginPath(); ctx.roundRect(x, y, w, h, 26); ctx.fill();
        // Rolled left & right plush armrests with fabric shading
        const drawArm = (ax) => {
          const ag = ctx.createLinearGradient(ax, y, ax + 44, y);
          ag.addColorStop(0, '#5a1b27'); ag.addColorStop(0.45, '#8c2d3e'); ag.addColorStop(1, '#4c141f');
          ctx.fillStyle = ag;
          ctx.beginPath(); ctx.roundRect(ax, y + 26, 44, h - 32, 20); ctx.fill();
          ctx.strokeStyle = 'rgba(255, 205, 195, 0.22)'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(ax + 12, y + 40); ctx.lineTo(ax + 12, y + h - 22); ctx.stroke();
        };
        drawArm(x + 3);
        drawArm(x + w - 47);
        // Deep sculpted backrest with radial velvet sheen + diamond tufting!
        const bg = ctx.createLinearGradient(x, y + 4, x, y + 58);
        bg.addColorStop(0, '#9e384b'); bg.addColorStop(0.65, '#732232'); bg.addColorStop(1, '#41101a');
        ctx.fillStyle = bg;
        ctx.beginPath(); ctx.roundRect(x + 8, y + 4, w - 16, 54, 22); ctx.fill();
        // Tufted diamond buttons across backrest
        ctx.fillStyle = '#330b13';
        for (let tx = x + 52; tx < x + w - 44; tx += 36) {
          ctx.beginPath(); ctx.arc(tx, y + 28, 3.8, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = 'rgba(255,210,205,0.16)'; ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.moveTo(tx - 16, y + 12); ctx.lineTo(tx, y + 28); ctx.lineTo(tx + 16, y + 12); ctx.stroke();
        }
        // Deep plush seat cushion with gold piped seam trim
        const cg = ctx.createRadialGradient(x + w * 0.48, y + h * 0.62, 12, x + w * 0.5, y + h * 0.68, w * 0.36);
        cg.addColorStop(0, '#b5465b'); cg.addColorStop(0.7, '#872a3c'); cg.addColorStop(1, '#541623');
        ctx.fillStyle = cg;
        ctx.beginPath(); ctx.roundRect(x + 48, y + 58, w - 96, h - 68, 16); ctx.fill();
        ctx.strokeStyle = 'rgba(218, 168, 86, 0.52)'; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.roundRect(x + 51, y + 61, w - 102, h - 74, 14); ctx.stroke();
        // Sculpted golden woven throw pillow resting against left armrest!
        ctx.save();
        ctx.translate(x + 82, y + 86);
        ctx.rotate(-0.38);
        ctx.fillStyle = 'rgba(25, 8, 10, 0.45)';
        ctx.beginPath(); ctx.roundRect(-21, -18, 46, 44, 10); ctx.fill();
        const pg = ctx.createRadialGradient(-6, -8, 4, 0, 0, 32);
        pg.addColorStop(0, '#fcd34d'); pg.addColorStop(0.7, '#d97706'); pg.addColorStop(1, '#92400e');
        ctx.fillStyle = pg;
        ctx.beginPath(); ctx.roundRect(-23, -23, 46, 46, 11); ctx.fill();
        ctx.strokeStyle = '#78350f'; ctx.lineWidth = 2; ctx.stroke();
        // Pillow button tuft & stitching
        ctx.fillStyle = '#78350f';
        ctx.beginPath(); ctx.arc(0, 0, 3.2, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        // Soft outer velvet outline
        ctx.strokeStyle = '#24080e'; ctx.lineWidth = 3.2;
        ctx.beginPath(); ctx.roundRect(x, y, w, h, 26); ctx.stroke();
      }
    }

    // Draw soft feathered bridge elevation shadows on ground canvas (for Skybridges!)
    if (bridges.length > 0) {
      ctx.save();
      for (const b of bridges) {
        ctx.fillStyle = 'rgba(6, 12, 18, 0.22)';
        ctx.fillRect(b.x + 12, b.y + 14, b.w + 14, b.h + 16);
        ctx.fillStyle = 'rgba(6, 12, 18, 0.34)';
        ctx.fillRect(b.x + 18, b.y + 22, b.w, b.h);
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
