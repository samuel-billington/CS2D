// 16th Map: DE_SKYBRIDGES — 3x Larger Multi-Level Map with Over/Under Bridges!
(function () {
  const W = 2760;
  const H = 2420;

  // 7 Multi-level Bridges: players can walk ON TOP (elev=1) via ramps OR UNDERNEATH (elev=0)!
  const bridges = [
    // 1. Grand Center Skybridge (North <-> South over central river canyon)
    {
      id: 'b_center', x: 1265, y: 740, w: 230, h: 940, orient: 'v',
      ramps: [
        { x: 1265, y: 690, w: 230, h: 90 },
        { x: 1265, y: 1640, w: 230, h: 90 },
      ],
    },
    // 2. West Valley Overpass (West <-> East across west stream)
    {
      id: 'b_west', x: 460, y: 1120, w: 760, h: 180, orient: 'h',
      ramps: [
        { x: 410, y: 1120, w: 90, h: 180 },
        { x: 1180, y: 1120, w: 90, h: 180 },
      ],
    },
    // 3. East Canyon Overpass (West <-> East across east stream)
    {
      id: 'b_east', x: 1540, y: 1120, w: 760, h: 180, orient: 'h',
      ramps: [
        { x: 1490, y: 1120, w: 90, h: 180 },
        { x: 2260, y: 1120, w: 90, h: 180 },
      ],
    },
    // 4. North CT High-Walk (B Site <-> CT Base <-> A Site)
    {
      id: 'b_north', x: 730, y: 380, w: 1300, h: 150, orient: 'h',
      ramps: [
        { x: 680, y: 380, w: 90, h: 150 },
        { x: 1990, y: 380, w: 90, h: 150 },
      ],
    },
    // 5. South T High-Walk (West flank <-> T Base <-> East flank)
    {
      id: 'b_south', x: 730, y: 1890, w: 1300, h: 150, orient: 'h',
      ramps: [
        { x: 680, y: 1890, w: 90, h: 150 },
        { x: 1990, y: 1890, w: 90, h: 150 },
      ],
    },
    // 6. West River Viaduct
    {
      id: 'b_via_w', x: 185, y: 740, w: 165, h: 940, orient: 'v',
      ramps: [
        { x: 185, y: 690, w: 165, h: 90 },
        { x: 185, y: 1640, w: 165, h: 90 },
      ],
    },
    // 7. East River Viaduct
    {
      id: 'b_via_e', x: 2410, y: 740, w: 165, h: 940, orient: 'v',
      ramps: [
        { x: 2410, y: 690, w: 165, h: 90 },
        { x: 2410, y: 1640, w: 165, h: 90 },
      ],
    },
  ];

  const obstacles = [
    // Perimeter walls
    { x: 0, y: 0, w: W, h: 60, type: 'wall' },
    { x: 0, y: H - 60, w: W, h: 60, type: 'wall' },
    { x: 0, y: 60, w: 60, h: H - 120, type: 'wall' },
    { x: W - 60, y: 60, w: 60, h: H - 120, type: 'wall' },

    // Support pillars / canyon cover (spaced widely so bridges remain super open underneath!)
    { x: 620, y: 620, w: 90, h: 90, type: 'wall' },
    { x: 2050, y: 620, w: 90, h: 90, type: 'wall' },
    { x: 620, y: 1710, w: 90, h: 90, type: 'wall' },
    { x: 2050, y: 1710, w: 90, h: 90, type: 'wall' },

    // Bombsite A & B walls & cover
    { x: 480, y: 170, w: 72, h: 72, type: 'crate' },
    { x: 280, y: 310, w: 76, h: 76, type: 'crate' },
    { x: 2200, y: 170, w: 72, h: 72, type: 'crate' },
    { x: 2400, y: 310, w: 76, h: 76, type: 'crate' },

    // Ground canyon cover crates
    { x: 960, y: 840, w: 80, h: 70, type: 'crate' },
    { x: 1720, y: 840, w: 80, h: 70, type: 'crate' },
    { x: 960, y: 1500, w: 80, h: 70, type: 'crate' },
    { x: 1720, y: 1500, w: 80, h: 70, type: 'crate' },

    // T & CT Spawn base cover
    { x: 1120, y: 2110, w: 86, h: 64, type: 'crate' },
    { x: 1554, y: 2110, w: 86, h: 64, type: 'crate' },
    { x: 1120, y: 240, w: 86, h: 64, type: 'crate' },
    { x: 1554, y: 240, w: 86, h: 64, type: 'crate' },
  ];

  const floorZones = [
    // Deep turquoise canyon rivers flowing neatly under the bridge network!
    { x: 60, y: 1135, w: 2640, h: 150, kind: 'water' },
    { x: 1305, y: 740, w: 150, h: 940, kind: 'water' },
    // Lush elevated green valley terraces
    { x: 60, y: 60, w: 620, h: 520, kind: 'mosaic' },   // B Citadel
    { x: 2080, y: 60, w: 620, h: 520, kind: 'mosaic' }, // A Citadel
    { x: 980, y: 60, w: 800, h: 310, kind: 'steel' },   // CT Base
    { x: 980, y: 2060, w: 800, h: 300, kind: 'steel' }, // T Base
    { x: 400, y: 620, w: 790, h: 480, kind: 'grass' },
    { x: 1570, y: 620, w: 790, h: 480, kind: 'grass' },
    { x: 400, y: 1320, w: 790, h: 480, kind: 'grass' },
    { x: 1570, y: 1320, w: 790, h: 480, kind: 'grass' },
  ];

  const sites = {
    A: { label: 'A', x: 2210, y: 260, w: 240, h: 200, cx: 2330, cy: 360 },
    B: { label: 'B', x: 310, y: 260, w: 240, h: 200, cx: 430, cy: 360 },
  };

  const callouts = [
    { name: 'Center Skybridge', x: 1265, y: 740, w: 230, h: 940 },
    { name: 'West Overpass', x: 460, y: 1120, w: 760, h: 180 },
    { name: 'East Overpass', x: 1540, y: 1120, w: 760, h: 180 },
    { name: 'CT High-Walk', x: 730, y: 380, w: 1300, h: 150 },
    { name: 'T High-Walk', x: 730, y: 1890, w: 1300, h: 150 },
    { name: 'West Viaduct', x: 185, y: 740, w: 165, h: 940 },
    { name: 'East Viaduct', x: 2410, y: 740, w: 165, h: 940 },
    { name: 'Bombsite A', x: 2080, y: 60, w: 620, h: 520 },
    { name: 'Bombsite B', x: 60, y: 60, w: 620, h: 520 },
    { name: 'CT Base', x: 980, y: 60, w: 800, h: 310 },
    { name: 'T Base', x: 980, y: 2060, w: 800, h: 300 },
    { name: 'River Valley', x: 60, y: 580, w: 2640, h: 1480 },
  ];

  const spawns = {
    T: [
      { x: 1180, y: 2240 }, { x: 1280, y: 2265 }, { x: 1380, y: 2235 },
      { x: 1480, y: 2265 }, { x: 1580, y: 2240 },
    ],
    CT: [
      { x: 1180, y: 150 }, { x: 1280, y: 130 }, { x: 1380, y: 155 },
      { x: 1480, y: 130 }, { x: 1580, y: 150 },
    ],
  };

  const waypoints = [
    { id: 't_spawn', x: 1380, y: 2240 },
    { id: 't_w', x: 640, y: 1965 },
    { id: 't_m', x: 1380, y: 1965 },
    { id: 't_e', x: 2120, y: 1965 },
    { id: 'via_ws', x: 268, y: 1690 },
    { id: 'via_wm', x: 268, y: 1210 },
    { id: 'via_wn', x: 268, y: 730 },
    { id: 'via_es', x: 2492, y: 1690 },
    { id: 'via_em', x: 2492, y: 1210 },
    { id: 'via_en', x: 2492, y: 730 },
    { id: 'ctr_s', x: 1380, y: 1680 },
    { id: 'ctr_m', x: 1380, y: 1210 },
    { id: 'ctr_n', x: 1380, y: 730 },
    { id: 'val_sw', x: 840, y: 1580 },
    { id: 'val_se', x: 1920, y: 1580 },
    { id: 'val_nw', x: 840, y: 860 },
    { id: 'val_ne', x: 1920, y: 860 },
    { id: 'ct_w', x: 640, y: 455 },
    { id: 'ct_m', x: 1380, y: 455 },
    { id: 'ct_e', x: 2120, y: 455 },
    { id: 'b_plant', x: 430, y: 360 },
    { id: 'a_plant', x: 2330, y: 360 },
    { id: 'ct_spawn', x: 1380, y: 165 },
  ];

  const edges = [
    ['t_spawn', 't_w'], ['t_spawn', 't_m'], ['t_spawn', 't_e'],
    ['t_w', 't_m'], ['t_m', 't_e'],
    ['t_w', 'via_ws'], ['t_w', 'val_sw'], ['t_m', 'ctr_s'],
    ['t_e', 'via_es'], ['t_e', 'val_se'],
    ['via_ws', 'via_wm'], ['via_wm', 'via_wn'], ['via_wn', 'b_plant'], ['via_wn', 'ct_w'],
    ['via_es', 'via_em'], ['via_em', 'via_en'], ['via_en', 'a_plant'], ['via_en', 'ct_e'],
    ['via_wm', 'ctr_m'], ['ctr_m', 'via_em'],
    ['ctr_s', 'ctr_m'], ['ctr_m', 'ctr_n'],
    ['val_sw', 'ctr_s'], ['val_sw', 'val_nw'], ['val_nw', 'ct_w'], ['val_nw', 'ctr_n'],
    ['val_se', 'ctr_s'], ['val_se', 'val_ne'], ['val_ne', 'ct_e'], ['val_ne', 'ctr_n'],
    ['ctr_n', 'ct_m'], ['ct_w', 'ct_m'], ['ct_m', 'ct_e'],
    ['ct_w', 'b_plant'], ['ct_e', 'a_plant'],
    ['b_plant', 'ct_spawn'], ['a_plant', 'ct_spawn'], ['ct_m', 'ct_spawn'],
  ];

  window.CSSkybridgesMap = {
    id: 'skybridges',
    name: 'DE_SKYBRIDGES',
    label: 'Skybridges',
    W,
    H,
    bridges,
    palette: {
      base: '#718d65',
      grid: 'rgba(30,48,28,0.11)',
      wallOuter: '#334155',
      wallCap: '#475569',
      wallStroke: '#0f172a',
      crateOuter: '#6b4c35',
      crateInner: '#8f6848',
      crateStroke: '#382517',
    },
    obstacles,
    floorZones,
    sites,
    callouts,
    spawns,
    waypoints,
    edges,
    aiSpots: {
      tA: [['a_plant', 'ct_e', 'ctr_n', 'val_ne', 'via_en'], ['a_plant', 'via_en', 'via_em', 'ctr_m', 'ct_e']],
      tB: [['b_plant', 'ct_w', 'ctr_n', 'val_nw', 'via_wn'], ['b_plant', 'via_wn', 'via_wm', 'ctr_m', 'ct_w']],
      postA: ['a_plant', 'ct_e', 'val_ne', 'via_en'],
      postB: ['b_plant', 'ct_w', 'val_nw', 'via_wn'],
      ctHolds: [
        { wp: 'ct_e', look: Math.PI * 0.5 },
        { wp: 'ct_w', look: Math.PI * 0.5 },
        { wp: 'ctr_n', look: Math.PI * 0.5 },
        { wp: 'b_plant', look: Math.PI * 0.5 },
        { wp: 'a_plant', look: Math.PI * 0.5 },
      ],
      patrolCT: ['ctr_m', 'ctr_n', 'ctr_s', 'via_wm', 'via_em', 'val_nw', 'val_ne', 'ct_m'],
      patrolT: ['ctr_m', 'ctr_n', 'b_plant', 'a_plant', 'via_wm', 'via_em', 'val_sw', 'val_se'],
      smokeCallouts: ['Center Skybridge', 'West Overpass', 'East Overpass'],
    },
  };
})();
