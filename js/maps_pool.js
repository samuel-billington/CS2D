// Full CS2 Map Pool Extension: Inferno, Nuke, Overpass, Ancient, Vertigo, Train
(function () {
  const W = 1600;
  const H = 1400;
  const spawns = {
    T: [
      { x: 640, y: 1255 }, { x: 700, y: 1275 }, { x: 760, y: 1250 },
      { x: 820, y: 1275 }, { x: 880, y: 1255 },
    ],
    CT: [
      { x: 650, y: 125 }, { x: 710, y: 110 }, { x: 770, y: 125 },
      { x: 830, y: 110 }, { x: 890, y: 135 },
    ],
  };
  const outer = [
    { x: 0, y: 0, w: W, h: 60, type: 'wall' },
    { x: 0, y: H - 60, w: W, h: 60, type: 'wall' },
    { x: 0, y: 60, w: 60, h: H - 120, type: 'wall' },
    { x: W - 60, y: 60, w: 60, h: H - 120, type: 'wall' },
  ];

  // Shared clean 3-lane CS2 tactical navigation graph template customized per map
  function makeMap(cfg) {
    const waypoints = cfg.waypoints || [
      { id: 't_spawn', x: 755, y: 1245 }, { id: 't_w', x: 385, y: 1225 },
      { id: 't_b', x: 245, y: 1105 }, { id: 't_m', x: 755, y: 1090 },
      { id: 't_e', x: 1070, y: 1225 }, { id: 't_a', x: 1270, y: 1105 },
      { id: 'bw_s', x: 245, y: 920 }, { id: 'bw_m', x: 245, y: 700 },
      { id: 'bw_n', x: 245, y: 495 }, { id: 'b_exit', x: 245, y: 385 },
      { id: 'b_plant', x: 225, y: 240 }, { id: 'b_back', x: 355, y: 165 },
      { id: 'b_ct', x: 505, y: 235 },
      { id: 'ct_spawn', x: 755, y: 145 }, { id: 'ct_b', x: 565, y: 165 },
      { id: 'ct_mid', x: 755, y: 325 }, { id: 'ct_a', x: 965, y: 220 },
      { id: 'mid_n', x: 755, y: 470 }, { id: 'mid_c', x: 755, y: 685 },
      { id: 'mid_s', x: 755, y: 910 },
      { id: 'conn_w', x: 485, y: 685 }, { id: 'conn_e', x: 1025, y: 685 },
      { id: 'a_ct_in', x: 1125, y: 220 }, { id: 'a_plant', x: 1320, y: 195 },
      { id: 'a_ramp', x: 1320, y: 385 }, { id: 'ae_m', x: 1295, y: 685 },
      { id: 'ae_s', x: 1270, y: 920 },
    ];
    const edges = cfg.edges || [
      ['t_spawn', 't_w'], ['t_spawn', 't_m'], ['t_spawn', 't_e'],
      ['t_w', 't_b'], ['t_b', 'bw_s'], ['t_m', 'mid_s'], ['t_e', 't_a'], ['t_a', 'ae_s'],
      ['bw_s', 'bw_m'], ['bw_m', 'bw_n'], ['bw_n', 'b_exit'],
      ['b_exit', 'b_plant'], ['b_plant', 'b_back'], ['b_back', 'b_ct'], ['b_plant', 'b_ct'],
      ['b_ct', 'ct_b'], ['ct_b', 'ct_spawn'], ['ct_spawn', 'ct_mid'], ['ct_spawn', 'ct_a'],
      ['ct_mid', 'mid_n'], ['mid_n', 'mid_c'], ['mid_c', 'mid_s'],
      ['bw_m', 'conn_w'], ['conn_w', 'mid_c'], ['mid_c', 'conn_e'], ['conn_e', 'ae_m'],
      ['ct_a', 'a_ct_in'], ['a_ct_in', 'a_plant'], ['a_plant', 'a_ramp'],
      ['a_ramp', 'ae_m'], ['ae_m', 'ae_s'],
    ];
    return {
      id: cfg.id,
      name: cfg.name,
      label: cfg.label,
      palette: cfg.palette,
      obstacles: [...outer, ...cfg.obstacles],
      floorZones: cfg.floorZones,
      sites: cfg.sites,
      callouts: cfg.callouts,
      spawns,
      waypoints,
      edges,
      aiSpots: cfg.aiSpots || {
        tA: [['a_plant', 'a_ramp', 'ae_m', 'conn_e', 'a_ct_in'], ['a_plant', 'conn_e', 'mid_c', 'a_ramp', 'ae_m']],
        tB: [['b_plant', 'b_back', 'b_exit', 'conn_w', 'b_ct'], ['b_plant', 'conn_w', 'mid_c', 'b_back', 'b_exit']],
        postA: ['a_plant', 'a_ramp', 'a_ct_in', 'ae_m'],
        postB: ['b_plant', 'b_back', 'b_exit', 'b_ct'],
        ctHolds: [
          { wp: 'a_ramp', look: Math.PI * 0.5 },
          { wp: 'a_ct_in', look: 0 },
          { wp: 'ct_mid', look: Math.PI * 0.5 },
          { wp: 'b_back', look: Math.PI * 0.5 },
          { wp: 'b_ct', look: Math.PI * 0.72 },
        ],
        patrolCT: ['ct_mid', 'mid_n', 'a_ramp', 'ae_m', 'mid_c', 'b_back', 'b_exit', 'conn_w'],
        patrolT: ['a_plant', 'b_plant', 'mid_c', 'conn_e', 'ae_m', 'b_exit', 'mid_n'],
        smokeCallouts: ['Middle', 'Banana', 'A Main', 'B Main', 'Ramp', 'Yard'],
      },
    };
  }

  // 1. DE_INFERNO — Italian terracotta, cobblestone, Banana & Arch
  const INFERNO = makeMap({
    id: 'inferno', name: 'DE_INFERNO', label: 'Inferno',
    palette: {
      base: '#c7a47c', grid: 'rgba(92,58,34,0.12)',
      wallOuter: '#78442f', wallCap: '#9c5a3f', wallStroke: '#381e14',
      crateOuter: '#6e5235', crateInner: '#8f6b47', crateStroke: '#3d2c1b',
    },
    obstacles: [
      // B Site / CT (Ruins & Arch)
      { x: 420, y: 60, w: 35, h: 110, type: 'wall' },
      { x: 420, y: 295, w: 35, h: 160, type: 'wall' },
      // B Site / Banana divider
      { x: 60, y: 420, w: 120, h: 35, type: 'wall' },
      { x: 315, y: 420, w: 105, h: 35, type: 'wall' },
      // CT / A Site (Library & Arch)
      { x: 1030, y: 60, w: 35, h: 95, type: 'wall' },
      { x: 1030, y: 290, w: 35, h: 115, type: 'wall' },
      // Mid Top divider
      { x: 455, y: 370, w: 230, h: 35, type: 'wall' },
      { x: 825, y: 370, w: 205, h: 35, type: 'wall' },
      // Banana / Mid wall
      { x: 390, y: 455, w: 35, h: 170, type: 'wall' },
      { x: 390, y: 745, w: 35, h: 245, type: 'wall' },
      // Mid / Apartments divider
      { x: 915, y: 405, w: 35, h: 215, type: 'wall' },
      { x: 915, y: 745, w: 35, h: 245, type: 'wall' },
      // South T Ramp divider
      { x: 60, y: 990, w: 120, h: 35, type: 'wall' },
      { x: 320, y: 990, w: 365, h: 35, type: 'wall' },
      { x: 830, y: 990, w: 365, h: 35, type: 'wall' },
      { x: 1350, y: 990, w: 190, h: 35, type: 'wall' },
      // B Fountain & Newbox, Banana Half-wall, A Pit & Haycart
      { x: 165, y: 235, w: 48, h: 48, type: 'crate' }, // Fountain
      { x: 300, y: 120, w: 46, h: 46, type: 'crate' }, // Newbox
      { x: 140, y: 690, w: 50, h: 66, type: 'crate' }, // Banana Car/Wall
      { x: 1215, y: 215, w: 52, h: 52, type: 'crate' }, // Default A
      { x: 1425, y: 270, w: 54, h: 66, type: 'crate' }, // A Pit cover
      { x: 1170, y: 560, w: 56, h: 48, type: 'crate' }, // Haycart
      { x: 650, y: 560, w: 54, h: 54, type: 'crate' },  // Mid Cart
      { x: 800, y: 810, w: 52, h: 52, type: 'crate' },
      { x: 470, y: 1145, w: 56, h: 52, type: 'crate' },
      { x: 1000, y: 1150, w: 56, h: 52, type: 'crate' },
    ],
    floorZones: [
      { x: 60, y: 455, w: 330, h: 535, kind: 'cobble' },
      { x: 455, y: 60, w: 575, h: 310, kind: 'cobble' },
      { x: 60, y: 60, w: 360, h: 360, kind: 'site' },
      { x: 1065, y: 60, w: 475, h: 370, kind: 'site' },
      { x: 1400, y: 220, w: 140, h: 190, kind: 'pit' },
      { x: 1380, y: 440, w: 160, h: 540, kind: 'terracotta' }, // Apps
      { x: 580, y: 1185, w: 340, h: 155, kind: 'cobble' },
    ],
    sites: { A: { label: 'A', x: 1190, y: 145, w: 190, h: 175, cx: 1295, cy: 235 }, B: { label: 'B', x: 145, y: 165, w: 195, h: 165, cx: 245, cy: 255 } },
    callouts: [
      { name: 'Bombsite A', x: 1165, y: 60, w: 375, h: 320 }, { name: 'Bombsite B', x: 60, y: 60, w: 360, h: 360 },
      { name: 'CT Spawn', x: 455, y: 60, w: 575, h: 310 }, { name: 'Banana', x: 60, y: 455, w: 330, h: 535 },
      { name: 'Apartments', x: 1340, y: 440, w: 200, h: 550 }, { name: 'Middle', x: 425, y: 405, w: 490, h: 585 },
      { name: 'T Spawn', x: 520, y: 1170, w: 420, h: 170 },
    ],
  });

  // 2. DE_NUKE — Industrial steel & concrete blue/yellow reactor
  const NUKE = makeMap({
    id: 'nuke', name: 'DE_NUKE', label: 'Nuke',
    palette: {
      base: '#9da5ae', grid: 'rgba(30,41,59,0.12)',
      wallOuter: '#334155', wallCap: '#475569', wallStroke: '#1e293b',
      crateOuter: '#ca8a04', crateInner: '#eab308', crateStroke: '#713f12',
    },
    obstacles: [
      { x: 420, y: 60, w: 35, h: 105, type: 'wall' },
      { x: 420, y: 295, w: 35, h: 160, type: 'wall' },
      { x: 60, y: 420, w: 120, h: 35, type: 'wall' },
      { x: 315, y: 420, w: 105, h: 35, type: 'wall' },
      { x: 1030, y: 60, w: 35, h: 95, type: 'wall' },
      { x: 1030, y: 290, w: 35, h: 115, type: 'wall' },
      { x: 455, y: 370, w: 230, h: 35, type: 'wall' },
      { x: 685, y: 380, w: 32, h: 14, type: 'wood' }, // Squeaky door
      { x: 793, y: 380, w: 32, h: 14, type: 'wood' },
      { x: 825, y: 370, w: 205, h: 35, type: 'wall' },
      { x: 390, y: 455, w: 35, h: 170, type: 'wall' },
      { x: 390, y: 745, w: 35, h: 245, type: 'wall' },
      { x: 915, y: 405, w: 35, h: 215, type: 'wall' },
      { x: 915, y: 745, w: 35, h: 245, type: 'wall' },
      { x: 60, y: 990, w: 120, h: 35, type: 'wall' },
      { x: 320, y: 990, w: 365, h: 35, type: 'wall' },
      { x: 830, y: 990, w: 365, h: 35, type: 'wall' },
      { x: 1350, y: 990, w: 190, h: 35, type: 'wall' },
      // Silo, Hut, Red Box, Reactor Cylinders
      { x: 175, y: 215, w: 60, h: 60, type: 'crate' },
      { x: 1225, y: 195, w: 64, h: 64, type: 'crate' },
      { x: 1385, y: 540, w: 68, h: 68, type: 'crate' }, // Outside Red Box
      { x: 635, y: 585, w: 62, h: 62, type: 'crate' },  // Silo
      { x: 190, y: 690, w: 56, h: 56, type: 'crate' },
      { x: 470, y: 1145, w: 56, h: 52, type: 'crate' },
      { x: 1000, y: 1150, w: 56, h: 52, type: 'crate' },
    ],
    floorZones: [
      { x: 60, y: 60, w: 360, h: 360, kind: 'steel' },
      { x: 1065, y: 60, w: 475, h: 370, kind: 'steel' },
      { x: 455, y: 60, w: 575, h: 310, kind: 'concrete' },
      { x: 60, y: 455, w: 330, h: 535, kind: 'hazard' }, // Ramp
      { x: 950, y: 405, w: 590, h: 585, kind: 'concrete' }, // Yard
      { x: 580, y: 1185, w: 340, h: 155, kind: 'steel' },
    ],
    sites: { A: { label: 'A', x: 1190, y: 145, w: 195, h: 180, cx: 1295, cy: 235 }, B: { label: 'B', x: 145, y: 170, w: 195, h: 165, cx: 245, cy: 255 } },
    callouts: [
      { name: 'Site A (Hut)', x: 1165, y: 60, w: 375, h: 320 }, { name: 'Site B (Reactor)', x: 60, y: 60, w: 360, h: 360 },
      { name: 'CT Spawn', x: 455, y: 60, w: 575, h: 310 }, { name: 'Ramp', x: 60, y: 455, w: 330, h: 535 },
      { name: 'Outside / Yard', x: 950, y: 405, w: 590, h: 585 }, { name: 'Lobby', x: 425, y: 405, w: 490, h: 585 },
      { name: 'T Spawn', x: 520, y: 1170, w: 420, h: 170 },
    ],
  });

  // 3. DE_OVERPASS — Berlin park greenery, concrete & water canal
  const OVERPASS = makeMap({
    id: 'overpass', name: 'DE_OVERPASS', label: 'Overpass',
    palette: {
      base: '#9ba88d', grid: 'rgba(40,56,36,0.11)',
      wallOuter: '#4b5563', wallCap: '#6b7280', wallStroke: '#1f2937',
      crateOuter: '#6b533b', crateInner: '#8a6b4d', crateStroke: '#3b2c1d',
    },
    obstacles: [
      { x: 420, y: 60, w: 35, h: 105, type: 'wall' },
      { x: 420, y: 295, w: 35, h: 160, type: 'wall' },
      { x: 60, y: 420, w: 120, h: 35, type: 'wall' },
      { x: 315, y: 420, w: 105, h: 35, type: 'wall' },
      { x: 1030, y: 60, w: 35, h: 95, type: 'wall' },
      { x: 1030, y: 290, w: 35, h: 115, type: 'wall' },
      { x: 455, y: 370, w: 230, h: 35, type: 'wall' },
      { x: 825, y: 370, w: 205, h: 35, type: 'wall' },
      { x: 390, y: 455, w: 35, h: 170, type: 'wall' },
      { x: 390, y: 745, w: 35, h: 245, type: 'wall' },
      { x: 915, y: 405, w: 35, h: 215, type: 'wall' },
      { x: 915, y: 745, w: 35, h: 245, type: 'wall' },
      { x: 60, y: 990, w: 120, h: 35, type: 'wall' },
      { x: 320, y: 990, w: 365, h: 35, type: 'wall' },
      { x: 830, y: 990, w: 365, h: 35, type: 'wall' },
      { x: 1350, y: 990, w: 190, h: 35, type: 'wall' },
      // Pillar, Truck, Barrels, Playground boxes
      { x: 175, y: 220, w: 54, h: 54, type: 'crate' }, // B Pillar
      { x: 1215, y: 195, w: 54, h: 72, type: 'crate' }, // A Truck
      { x: 1390, y: 690, w: 54, h: 54, type: 'crate' },
      { x: 620, y: 580, w: 52, h: 52, type: 'crate' },
      { x: 165, y: 640, w: 54, h: 54, type: 'crate' },
      { x: 470, y: 1145, w: 56, h: 52, type: 'crate' },
      { x: 1000, y: 1150, w: 56, h: 52, type: 'crate' },
    ],
    floorZones: [
      { x: 60, y: 455, w: 330, h: 535, kind: 'water' }, // Canal / Monster
      { x: 950, y: 405, w: 590, h: 585, kind: 'grass' }, // Park / Long A
      { x: 60, y: 60, w: 360, h: 360, kind: 'concrete' },
      { x: 1065, y: 60, w: 475, h: 370, kind: 'concrete' },
      { x: 455, y: 60, w: 575, h: 310, kind: 'concrete' },
      { x: 580, y: 1185, w: 340, h: 155, kind: 'concrete' },
    ],
    sites: { A: { label: 'A', x: 1190, y: 145, w: 195, h: 180, cx: 1295, cy: 235 }, B: { label: 'B', x: 145, y: 170, w: 195, h: 165, cx: 245, cy: 255 } },
    callouts: [
      { name: 'Bombsite A', x: 1165, y: 60, w: 375, h: 320 }, { name: 'Bombsite B', x: 60, y: 60, w: 360, h: 360 },
      { name: 'CT Spawn', x: 455, y: 60, w: 575, h: 310 }, { name: 'Canal / Monster', x: 60, y: 455, w: 330, h: 535 },
      { name: 'Park / Long A', x: 950, y: 405, w: 590, h: 585 }, { name: 'Bathrooms', x: 425, y: 405, w: 490, h: 585 },
      { name: 'T Spawn', x: 520, y: 1170, w: 420, h: 170 },
    ],
  });

  // 4. DE_ANCIENT — Lush Mayan jungle ruins, mossy green stone & gold
  const ANCIENT = makeMap({
    id: 'ancient', name: 'DE_ANCIENT', label: 'Ancient',
    palette: {
      base: '#7d8a68', grid: 'rgba(34,48,28,0.14)',
      wallOuter: '#434d39', wallCap: '#5c694f', wallStroke: '#22281c',
      crateOuter: '#736746', crateInner: '#94865c', crateStroke: '#3b3522',
    },
    obstacles: [
      { x: 420, y: 60, w: 35, h: 105, type: 'wall' },
      { x: 420, y: 295, w: 35, h: 160, type: 'wall' },
      { x: 60, y: 420, w: 120, h: 35, type: 'wall' },
      { x: 315, y: 420, w: 105, h: 35, type: 'wall' },
      { x: 1030, y: 60, w: 35, h: 95, type: 'wall' },
      { x: 1030, y: 290, w: 35, h: 115, type: 'wall' },
      { x: 455, y: 370, w: 230, h: 35, type: 'wall' },
      { x: 825, y: 370, w: 205, h: 35, type: 'wall' },
      { x: 390, y: 455, w: 35, h: 170, type: 'wall' },
      { x: 390, y: 745, w: 35, h: 245, type: 'wall' },
      { x: 915, y: 405, w: 35, h: 215, type: 'wall' },
      { x: 915, y: 745, w: 35, h: 245, type: 'wall' },
      { x: 60, y: 990, w: 120, h: 35, type: 'wall' },
      { x: 320, y: 990, w: 365, h: 35, type: 'wall' },
      { x: 830, y: 990, w: 365, h: 35, type: 'wall' },
      { x: 1350, y: 990, w: 190, h: 35, type: 'wall' },
      // Mayan pillars & ruin blocks
      { x: 185, y: 225, w: 54, h: 54, type: 'crate' },
      { x: 1215, y: 210, w: 54, h: 54, type: 'crate' },
      { x: 1390, y: 120, w: 52, h: 52, type: 'crate' },
      { x: 635, y: 585, w: 56, h: 56, type: 'crate' },
      { x: 180, y: 690, w: 54, h: 54, type: 'crate' },
      { x: 1260, y: 720, w: 58, h: 54, type: 'crate' },
      { x: 470, y: 1145, w: 56, h: 52, type: 'crate' },
      { x: 1000, y: 1150, w: 56, h: 52, type: 'crate' },
    ],
    floorZones: [
      { x: 60, y: 60, w: 360, h: 360, kind: 'site' },
      { x: 1065, y: 60, w: 475, h: 370, kind: 'site' },
      { x: 425, y: 405, w: 490, h: 585, kind: 'grass' },
      { x: 60, y: 455, w: 330, h: 535, kind: 'tunnel' }, // Cave / Jaguar
      { x: 455, y: 60, w: 575, h: 310, kind: 'mosaic' }, // Temple
      { x: 580, y: 1185, w: 340, h: 155, kind: 'water' }, // T Spawn pool
    ],
    sites: { A: { label: 'A', x: 1190, y: 145, w: 195, h: 180, cx: 1295, cy: 235 }, B: { label: 'B', x: 145, y: 170, w: 195, h: 165, cx: 245, cy: 255 } },
    callouts: [
      { name: 'Bombsite A', x: 1165, y: 60, w: 375, h: 320 }, { name: 'Bombsite B', x: 60, y: 60, w: 360, h: 360 },
      { name: 'Temple / CT', x: 455, y: 60, w: 575, h: 310 }, { name: 'Cave / B Main', x: 60, y: 455, w: 330, h: 535 },
      { name: 'Donut / A Main', x: 950, y: 405, w: 590, h: 585 }, { name: 'Middle', x: 425, y: 405, w: 490, h: 585 },
      { name: 'T Spawn', x: 520, y: 1170, w: 420, h: 170 },
    ],
  });

  // 5. DE_VERTIGO — High-rise skyscraper construction site
  const VERTIGO = makeMap({
    id: 'vertigo', name: 'DE_VERTIGO', label: 'Vertigo',
    palette: {
      base: '#b8b2a6', grid: 'rgba(55,65,81,0.12)',
      wallOuter: '#475569', wallCap: '#64748b', wallStroke: '#1e293b',
      crateOuter: '#d97706', crateInner: '#f59e0b', crateStroke: '#78350f',
    },
    obstacles: [
      { x: 420, y: 60, w: 35, h: 105, type: 'wall' },
      { x: 420, y: 295, w: 35, h: 160, type: 'wall' },
      { x: 60, y: 420, w: 120, h: 35, type: 'wall' },
      { x: 315, y: 420, w: 105, h: 35, type: 'wall' },
      { x: 1030, y: 60, w: 35, h: 95, type: 'wall' },
      { x: 1030, y: 290, w: 35, h: 115, type: 'wall' },
      { x: 455, y: 370, w: 230, h: 35, type: 'wall' },
      { x: 825, y: 370, w: 205, h: 35, type: 'wall' },
      { x: 390, y: 455, w: 35, h: 170, type: 'wall' },
      { x: 390, y: 745, w: 35, h: 245, type: 'wall' },
      { x: 915, y: 405, w: 35, h: 215, type: 'wall' },
      { x: 915, y: 745, w: 35, h: 245, type: 'wall' },
      { x: 60, y: 990, w: 120, h: 35, type: 'wall' },
      { x: 320, y: 990, w: 365, h: 35, type: 'wall' },
      { x: 830, y: 990, w: 365, h: 35, type: 'wall' },
      { x: 1350, y: 990, w: 190, h: 35, type: 'wall' },
      // Sandbags, drywall pallets & cranes
      { x: 170, y: 215, w: 54, h: 52, type: 'crate' },
      { x: 1215, y: 210, w: 58, h: 48, type: 'crate' },
      { x: 1380, y: 560, w: 62, h: 50, type: 'crate' }, // Sandbags
      { x: 640, y: 575, w: 54, h: 54, type: 'crate' },
      { x: 175, y: 690, w: 52, h: 52, type: 'crate' },
      { x: 470, y: 1145, w: 56, h: 52, type: 'crate' },
      { x: 1000, y: 1150, w: 56, h: 52, type: 'crate' },
    ],
    floorZones: [
      { x: 60, y: 60, w: 360, h: 360, kind: 'hazard' },
      { x: 1065, y: 60, w: 475, h: 370, kind: 'hazard' },
      { x: 455, y: 60, w: 575, h: 310, kind: 'steel' },
      { x: 950, y: 405, w: 590, h: 585, kind: 'elevated' }, // A Ramp
      { x: 580, y: 1185, w: 340, h: 155, kind: 'concrete' },
    ],
    sites: { A: { label: 'A', x: 1190, y: 145, w: 195, h: 180, cx: 1295, cy: 235 }, B: { label: 'B', x: 145, y: 170, w: 195, h: 165, cx: 245, cy: 255 } },
    callouts: [
      { name: 'Bombsite A', x: 1165, y: 60, w: 375, h: 320 }, { name: 'Bombsite B', x: 60, y: 60, w: 360, h: 360 },
      { name: 'Elevator / CT', x: 455, y: 60, w: 575, h: 310 }, { name: 'B Stairs', x: 60, y: 455, w: 330, h: 535 },
      { name: 'A Ramp', x: 950, y: 405, w: 590, h: 585 }, { name: 'Middle', x: 425, y: 405, w: 490, h: 585 },
      { name: 'T Spawn', x: 520, y: 1170, w: 420, h: 170 },
    ],
  });

  // 6. DE_TRAIN — Soviet rail yard with iconic freight train cars!
  const TRAIN = makeMap({
    id: 'train', name: 'DE_TRAIN', label: 'Train',
    palette: {
      base: '#8d9196', grid: 'rgba(40,44,52,0.14)',
      wallOuter: '#3f444c', wallCap: '#59606b', wallStroke: '#1c1f24',
      crateOuter: '#7f1d1d', crateInner: '#991b1b', crateStroke: '#450a0a',
    },
    obstacles: [
      { x: 420, y: 60, w: 35, h: 105, type: 'wall' },
      { x: 420, y: 295, w: 35, h: 160, type: 'wall' },
      { x: 60, y: 420, w: 120, h: 35, type: 'wall' },
      { x: 315, y: 420, w: 105, h: 35, type: 'wall' },
      { x: 1030, y: 60, w: 35, h: 95, type: 'wall' },
      { x: 1030, y: 290, w: 35, h: 115, type: 'wall' },
      { x: 455, y: 370, w: 230, h: 35, type: 'wall' },
      { x: 825, y: 370, w: 205, h: 35, type: 'wall' },
      { x: 390, y: 455, w: 35, h: 170, type: 'wall' },
      { x: 390, y: 745, w: 35, h: 245, type: 'wall' },
      { x: 915, y: 405, w: 35, h: 215, type: 'wall' },
      { x: 915, y: 745, w: 35, h: 245, type: 'wall' },
      { x: 60, y: 990, w: 120, h: 35, type: 'wall' },
      { x: 320, y: 990, w: 365, h: 35, type: 'wall' },
      { x: 830, y: 990, w: 365, h: 35, type: 'wall' },
      { x: 1350, y: 990, w: 190, h: 35, type: 'wall' },
      // Long freight train cars across Sites A & B!
      { x: 95, y: 125, w: 46, h: 145, type: 'crate' },   // B Train 1
      { x: 300, y: 175, w: 46, h: 130, type: 'crate' },  // B Train 2
      { x: 1165, y: 120, w: 48, h: 150, type: 'crate' }, // A Red Train
      { x: 1405, y: 165, w: 48, h: 150, type: 'crate' }, // A Blue Train
      { x: 1250, y: 505, w: 48, h: 125, type: 'crate' }, // Yard train
      { x: 625, y: 515, w: 48, h: 115, type: 'crate' },  // Popdog train
      { x: 470, y: 1145, w: 56, h: 52, type: 'crate' },
      { x: 1000, y: 1150, w: 56, h: 52, type: 'crate' },
    ],
    floorZones: [
      { x: 60, y: 60, w: 360, h: 360, kind: 'rail' },
      { x: 1065, y: 60, w: 475, h: 370, kind: 'rail' },
      { x: 60, y: 645, w: 1480, h: 90, kind: 'rail' }, // Live Express Train Track (every 30s!)
      { x: 455, y: 60, w: 575, h: 310, kind: 'steel' },
      { x: 60, y: 455, w: 330, h: 535, kind: 'tunnel' }, // Brown Halls
      { x: 425, y: 405, w: 490, h: 585, kind: 'rail' },
      { x: 580, y: 1185, w: 340, h: 155, kind: 'concrete' },
    ],
    sites: { A: { label: 'A', x: 1225, y: 150, w: 170, h: 175, cx: 1310, cy: 235 }, B: { label: 'B', x: 150, y: 170, w: 145, h: 165, cx: 222, cy: 255 } },
    callouts: [
      { name: 'Bombsite A (Trains)', x: 1165, y: 60, w: 375, h: 320 }, { name: 'Bombsite B', x: 60, y: 60, w: 360, h: 360 },
      { name: 'CT Spawn / Z', x: 455, y: 60, w: 575, h: 310 }, { name: 'Brown Halls', x: 60, y: 455, w: 330, h: 535 },
      { name: 'Ivy / A Main', x: 950, y: 405, w: 590, h: 585 }, { name: 'Popdog / Mid', x: 425, y: 405, w: 490, h: 585 },
      { name: 'T Spawn', x: 520, y: 1170, w: 420, h: 170 },
    ],
  });

  // 7. CS_OFFICE — Snowy winter courtyard & cool corporate office rooms
  const OFFICE = makeMap({
    id: 'office', name: 'CS_OFFICE', label: 'Office',
    palette: {
      base: '#d8e0e8', grid: 'rgba(100,116,139,0.14)',
      wallOuter: '#4b5563', wallCap: '#6b7280', wallStroke: '#1f2937',
      crateOuter: '#7c5333', crateInner: '#a16f45', crateStroke: '#422814',
    },
    obstacles: [
      { x: 420, y: 60, w: 35, h: 105, type: 'wall' },
      { x: 420, y: 295, w: 35, h: 160, type: 'wall' },
      { x: 60, y: 420, w: 120, h: 35, type: 'wall' },
      { x: 315, y: 420, w: 105, h: 35, type: 'wall' },
      { x: 1030, y: 60, w: 35, h: 95, type: 'wall' },
      { x: 1030, y: 290, w: 35, h: 115, type: 'wall' },
      { x: 455, y: 370, w: 230, h: 35, type: 'wall' },
      { x: 685, y: 380, w: 32, h: 14, type: 'wood' },
      { x: 793, y: 380, w: 32, h: 14, type: 'wood' },
      { x: 825, y: 370, w: 205, h: 35, type: 'wall' },
      { x: 390, y: 455, w: 35, h: 170, type: 'wall' },
      { x: 390, y: 745, w: 35, h: 245, type: 'wall' },
      { x: 915, y: 405, w: 35, h: 215, type: 'wall' },
      { x: 915, y: 745, w: 35, h: 245, type: 'wall' },
      { x: 60, y: 990, w: 120, h: 35, type: 'wall' },
      { x: 320, y: 990, w: 365, h: 35, type: 'wall' },
      { x: 830, y: 990, w: 365, h: 35, type: 'wall' },
      { x: 1350, y: 990, w: 190, h: 35, type: 'wall' },
      // Office desks, conference table & copier cover
      { x: 155, y: 215, w: 68, h: 38, type: 'crate' }, // Desk B
      { x: 1210, y: 195, w: 84, h: 46, type: 'crate' }, // Conference table
      { x: 1390, y: 550, w: 58, h: 52, type: 'crate' }, // Vending/Projector
      { x: 615, y: 580, w: 68, h: 42, type: 'crate' },  // Cubicle desk
      { x: 170, y: 690, w: 54, h: 54, type: 'crate' },
      { x: 470, y: 1145, w: 56, h: 52, type: 'crate' },
      { x: 1000, y: 1150, w: 56, h: 52, type: 'crate' },
    ],
    floorZones: [
      { x: 60, y: 1025, w: 1480, h: 315, kind: 'snow' }, // Snowy courtyard!
      { x: 60, y: 60, w: 360, h: 360, kind: 'carpet' },  // Main Office
      { x: 1065, y: 60, w: 475, h: 370, kind: 'carpet' },// Conference Room
      { x: 455, y: 60, w: 575, h: 310, kind: 'steel' },  // Garage
    ],
    sites: { A: { label: 'A', x: 1190, y: 145, w: 195, h: 180, cx: 1295, cy: 235 }, B: { label: 'B', x: 145, y: 170, w: 195, h: 165, cx: 245, cy: 255 } },
    callouts: [
      { name: 'Conference', x: 1165, y: 60, w: 375, h: 320 }, { name: 'Main Office', x: 60, y: 60, w: 360, h: 360 },
      { name: 'Garage / CT', x: 455, y: 60, w: 575, h: 310 }, { name: 'Long Hall', x: 60, y: 455, w: 330, h: 535 },
      { name: 'Projector', x: 950, y: 405, w: 590, h: 585 }, { name: 'Front Hall', x: 425, y: 405, w: 490, h: 585 },
      { name: 'Snow Courtyard', x: 60, y: 1025, w: 1480, h: 315 },
    ],
  });

  // 8. CS_ITALY — Warm Tuscan cobblestone village, market & wine cellar
  const ITALY = makeMap({
    id: 'italy', name: 'CS_ITALY', label: 'Italy',
    palette: {
      base: '#d4b48a', grid: 'rgba(112,72,38,0.12)',
      wallOuter: '#8c5338', wallCap: '#b56e4b', wallStroke: '#422416',
      crateOuter: '#785636', crateInner: '#9e7147', crateStroke: '#3f2c1b',
    },
    obstacles: [
      { x: 420, y: 60, w: 35, h: 105, type: 'wall' },
      { x: 420, y: 295, w: 35, h: 160, type: 'wall' },
      { x: 60, y: 420, w: 120, h: 35, type: 'wall' },
      { x: 315, y: 420, w: 105, h: 35, type: 'wall' },
      { x: 1030, y: 60, w: 35, h: 95, type: 'wall' },
      { x: 1030, y: 290, w: 35, h: 115, type: 'wall' },
      { x: 455, y: 370, w: 230, h: 35, type: 'wall' },
      { x: 825, y: 370, w: 205, h: 35, type: 'wall' },
      { x: 390, y: 455, w: 35, h: 170, type: 'wall' },
      { x: 390, y: 745, w: 35, h: 245, type: 'wall' },
      { x: 915, y: 405, w: 35, h: 215, type: 'wall' },
      { x: 915, y: 745, w: 35, h: 245, type: 'wall' },
      { x: 60, y: 990, w: 120, h: 35, type: 'wall' },
      { x: 320, y: 990, w: 365, h: 35, type: 'wall' },
      { x: 830, y: 990, w: 365, h: 35, type: 'wall' },
      { x: 1350, y: 990, w: 190, h: 35, type: 'wall' },
      // Market stalls, barrels & fountain
      { x: 175, y: 215, w: 54, h: 52, type: 'crate' },
      { x: 1215, y: 210, w: 58, h: 52, type: 'crate' },
      { x: 625, y: 560, w: 58, h: 58, type: 'crate' }, // Fountain
      { x: 165, y: 690, w: 54, h: 60, type: 'crate' },
      { x: 1270, y: 695, w: 62, h: 48, type: 'crate' },
      { x: 470, y: 1145, w: 56, h: 52, type: 'crate' },
      { x: 1000, y: 1150, w: 56, h: 52, type: 'crate' },
    ],
    floorZones: [
      { x: 60, y: 60, w: 360, h: 360, kind: 'terracotta' },
      { x: 1065, y: 60, w: 475, h: 370, kind: 'terracotta' },
      { x: 425, y: 405, w: 490, h: 585, kind: 'cobble' }, // Market Plaza
      { x: 60, y: 455, w: 330, h: 535, kind: 'tunnel' },  // Wine Cellar
      { x: 580, y: 1185, w: 340, h: 155, kind: 'cobble' },
    ],
    sites: { A: { label: 'A', x: 1190, y: 145, w: 195, h: 180, cx: 1295, cy: 235 }, B: { label: 'B', x: 145, y: 170, w: 195, h: 165, cx: 245, cy: 255 } },
    callouts: [
      { name: 'Villa / A', x: 1165, y: 60, w: 375, h: 320 }, { name: 'Apartments / B', x: 60, y: 60, w: 360, h: 360 },
      { name: 'CT Spawn', x: 455, y: 60, w: 575, h: 310 }, { name: 'Wine Cellar', x: 60, y: 455, w: 330, h: 535 },
      { name: 'Long Alley', x: 950, y: 405, w: 590, h: 585 }, { name: 'Market', x: 425, y: 405, w: 490, h: 585 },
      { name: 'T Spawn', x: 520, y: 1170, w: 420, h: 170 },
    ],
  });

  // 9. DE_CACHE — Soviet concrete facility, teal moss & red containers
  const CACHE = makeMap({
    id: 'cache', name: 'DE_CACHE', label: 'Cache',
    palette: {
      base: '#9ea69c', grid: 'rgba(42,56,48,0.12)',
      wallOuter: '#42524c', wallCap: '#5c7068', wallStroke: '#1e2623',
      crateOuter: '#7c3232', crateInner: '#9e4242', crateStroke: '#3b1515',
    },
    obstacles: [
      { x: 420, y: 60, w: 35, h: 105, type: 'wall' },
      { x: 420, y: 295, w: 35, h: 160, type: 'wall' },
      { x: 60, y: 420, w: 120, h: 35, type: 'wall' },
      { x: 315, y: 420, w: 105, h: 35, type: 'wall' },
      { x: 1030, y: 60, w: 35, h: 95, type: 'wall' },
      { x: 1030, y: 290, w: 35, h: 115, type: 'wall' },
      { x: 455, y: 370, w: 230, h: 35, type: 'wall' },
      { x: 685, y: 380, w: 32, h: 14, type: 'wood' }, // Z / Squeaky door
      { x: 793, y: 380, w: 32, h: 14, type: 'wood' },
      { x: 825, y: 370, w: 205, h: 35, type: 'wall' },
      { x: 390, y: 455, w: 35, h: 170, type: 'wall' },
      { x: 390, y: 745, w: 35, h: 245, type: 'wall' },
      { x: 915, y: 405, w: 35, h: 215, type: 'wall' },
      { x: 915, y: 745, w: 35, h: 245, type: 'wall' },
      { x: 60, y: 990, w: 120, h: 35, type: 'wall' },
      { x: 320, y: 990, w: 365, h: 35, type: 'wall' },
      { x: 830, y: 990, w: 365, h: 35, type: 'wall' },
      { x: 1350, y: 990, w: 190, h: 35, type: 'wall' },
      // Forklift, Red Container, Checkers, Garage boxes
      { x: 185, y: 215, w: 58, h: 52, type: 'crate' }, // B Gen
      { x: 1215, y: 195, w: 68, h: 52, type: 'crate' }, // A Red
      { x: 1410, y: 310, w: 48, h: 48, type: 'crate' }, // Forklift
      { x: 625, y: 580, w: 56, h: 52, type: 'crate' },  // Mid White Box
      { x: 180, y: 690, w: 56, h: 52, type: 'crate' },
      { x: 470, y: 1145, w: 56, h: 52, type: 'crate' },
      { x: 1000, y: 1150, w: 56, h: 52, type: 'crate' },
    ],
    floorZones: [
      { x: 60, y: 60, w: 360, h: 360, kind: 'steel' },
      { x: 1065, y: 60, w: 475, h: 370, kind: 'concrete' },
      { x: 425, y: 405, w: 490, h: 585, kind: 'mosaic' }, // Mid Garage
      { x: 60, y: 455, w: 330, h: 535, kind: 'concrete' },// Checkers / B Main
      { x: 950, y: 405, w: 590, h: 585, kind: 'grass' },
    ],
    sites: { A: { label: 'A', x: 1190, y: 145, w: 195, h: 180, cx: 1295, cy: 235 }, B: { label: 'B', x: 145, y: 170, w: 195, h: 165, cx: 245, cy: 255 } },
    callouts: [
      { name: 'Bombsite A', x: 1165, y: 60, w: 375, h: 320 }, { name: 'Bombsite B', x: 60, y: 60, w: 360, h: 360 },
      { name: 'Z / CT', x: 455, y: 60, w: 575, h: 310 }, { name: 'Checkers / B', x: 60, y: 455, w: 330, h: 535 },
      { name: 'A Main / Squeaky', x: 950, y: 405, w: 590, h: 585 }, { name: 'Mid Garage', x: 425, y: 405, w: 490, h: 585 },
      { name: 'T Spawn', x: 520, y: 1170, w: 420, h: 170 },
    ],
  });

  // 10. DE_COBBLESTONE — Medieval French chateau stone & green gardens
  const COBBLESTONE = makeMap({
    id: 'cobblestone', name: 'DE_COBBLESTONE', label: 'Cobblestone',
    palette: {
      base: '#9f9b8c', grid: 'rgba(58,54,44,0.14)',
      wallOuter: '#524e42', wallCap: '#736d5d', wallStroke: '#26241d',
      crateOuter: '#6b5335', crateInner: '#8a6b45', crateStroke: '#382a1a',
    },
    obstacles: [
      { x: 420, y: 60, w: 35, h: 105, type: 'wall' },
      { x: 420, y: 295, w: 35, h: 160, type: 'wall' },
      { x: 60, y: 420, w: 120, h: 35, type: 'wall' },
      { x: 315, y: 420, w: 105, h: 35, type: 'wall' },
      { x: 1030, y: 60, w: 35, h: 95, type: 'wall' },
      { x: 1030, y: 290, w: 35, h: 115, type: 'wall' },
      { x: 455, y: 370, w: 230, h: 35, type: 'wall' },
      { x: 685, y: 380, w: 32, h: 14, type: 'wood' }, // Castle Doors
      { x: 793, y: 380, w: 32, h: 14, type: 'wood' },
      { x: 825, y: 370, w: 205, h: 35, type: 'wall' },
      { x: 390, y: 455, w: 35, h: 170, type: 'wall' },
      { x: 390, y: 745, w: 35, h: 245, type: 'wall' },
      { x: 915, y: 405, w: 35, h: 215, type: 'wall' },
      { x: 915, y: 745, w: 35, h: 245, type: 'wall' },
      { x: 60, y: 990, w: 120, h: 35, type: 'wall' },
      { x: 320, y: 990, w: 365, h: 35, type: 'wall' },
      { x: 830, y: 990, w: 365, h: 35, type: 'wall' },
      { x: 1350, y: 990, w: 190, h: 35, type: 'wall' },
      // Chateau stone blocks & statue cover
      { x: 170, y: 220, w: 58, h: 52, type: 'crate' }, // B Plat
      { x: 1215, y: 205, w: 56, h: 56, type: 'crate' }, // A Statue
      { x: 635, y: 575, w: 58, h: 54, type: 'crate' },  // Drop
      { x: 175, y: 690, w: 54, h: 52, type: 'crate' },
      { x: 1265, y: 700, w: 56, h: 52, type: 'crate' },
      { x: 470, y: 1145, w: 56, h: 52, type: 'crate' },
      { x: 1000, y: 1150, w: 56, h: 52, type: 'crate' },
    ],
    floorZones: [
      { x: 60, y: 60, w: 360, h: 360, kind: 'cobble' },
      { x: 1065, y: 60, w: 475, h: 370, kind: 'cobble' },
      { x: 455, y: 60, w: 575, h: 310, kind: 'cobble' },
      { x: 950, y: 405, w: 590, h: 585, kind: 'grass' }, // Chateau Gardens
      { x: 60, y: 455, w: 330, h: 535, kind: 'cobble' }, // B Plat / Coop
    ],
    sites: { A: { label: 'A', x: 1190, y: 145, w: 195, h: 180, cx: 1295, cy: 235 }, B: { label: 'B', x: 145, y: 170, w: 195, h: 165, cx: 245, cy: 255 } },
    callouts: [
      { name: 'Bombsite A', x: 1165, y: 60, w: 375, h: 320 }, { name: 'B Platform', x: 60, y: 60, w: 360, h: 360 },
      { name: 'Castle / CT', x: 455, y: 60, w: 575, h: 310 }, { name: 'Chicken Coop', x: 60, y: 455, w: 330, h: 535 },
      { name: 'Long A / Gardens', x: 950, y: 405, w: 590, h: 585 }, { name: 'Drop / Mid', x: 425, y: 405, w: 490, h: 585 },
      { name: 'T Spawn', x: 520, y: 1170, w: 420, h: 170 },
    ],
  });

  // 11. DE_JUNGLE — Custom lush tropical jungle map with a GIANT TREE in the dead center!
  const JUNGLE = makeMap({
    id: 'jungle', name: 'DE_JUNGLE', label: 'Jungle',
    palette: {
      base: '#4e733b', grid: 'rgba(22,42,16,0.13)',
      wallOuter: '#304723', wallCap: '#466931', wallStroke: '#1a2812',
      crateOuter: '#6b4423', crateInner: '#8f5d32', crateStroke: '#382210',
    },
    obstacles: [
      // MASSIVE GIANT TREE TRUNK dead center (players & bots must flank around it!)
      { x: 700, y: 590, w: 200, h: 200, type: 'tree' },
      // Natural mossy rock walls framing the jungle lanes
      { x: 355, y: 60, w: 35, h: 120, type: 'wall' },
      { x: 355, y: 310, w: 35, h: 110, type: 'wall' },
      { x: 1210, y: 60, w: 35, h: 120, type: 'wall' },
      { x: 1210, y: 310, w: 35, h: 110, type: 'wall' },
      // Outer jungle temple dividers (wide open flanks around the Great Tree!)
      { x: 60, y: 420, w: 135, h: 35, type: 'wall' },
      { x: 1405, y: 420, w: 135, h: 35, type: 'wall' },
      { x: 60, y: 945, w: 135, h: 35, type: 'wall' },
      { x: 1405, y: 945, w: 135, h: 35, type: 'wall' },
      // Flanking wooden logs & ancient stone cover around the Great Tree
      { x: 465, y: 645, w: 54, h: 90, type: 'crate' },   // West flank log
      { x: 1080, y: 645, w: 54, h: 90, type: 'crate' },  // East flank log
      { x: 750, y: 380, w: 100, h: 42, type: 'crate' },  // North root cover
      { x: 750, y: 965, w: 100, h: 42, type: 'crate' },  // South root cover
      // Small side trees / stumps
      { x: 245, y: 645, w: 80, h: 80, type: 'tree' },
      { x: 1275, y: 645, w: 80, h: 80, type: 'tree' },
      // Temple A & B site crates
      { x: 160, y: 210, w: 54, h: 52, type: 'crate' },
      { x: 1375, y: 210, w: 54, h: 52, type: 'crate' },
      { x: 470, y: 1145, w: 56, h: 52, type: 'crate' },
      { x: 1075, y: 1145, w: 56, h: 52, type: 'crate' },
    ],
    floorZones: [
      { x: 60, y: 60, w: 300, h: 360, kind: 'mosaic' },   // B Temple
      { x: 1245, y: 60, w: 295, h: 360, kind: 'mosaic' }, // A Temple
      { x: 460, y: 1020, w: 680, h: 320, kind: 'grass' }, // T Base
      { x: 460, y: 60, w: 680, h: 300, kind: 'grass' },   // CT Base
      // Turquoise jungle streams on west & east corners
      { x: 60, y: 455, w: 110, h: 490, kind: 'water' },
      { x: 1430, y: 455, w: 110, h: 490, kind: 'water' },
      // Dirt ring path winding around the Giant Tree!
      { x: 545, y: 445, w: 510, h: 490, kind: 'site' },
    ],
    sites: {
      A: { label: 'A', x: 1265, y: 150, w: 185, h: 170, cx: 1355, cy: 235 },
      B: { label: 'B', x: 150, y: 150, w: 185, h: 170, cx: 245, cy: 235 },
    },
    callouts: [
      { name: 'Great Tree (Mid)', x: 560, y: 450, w: 480, h: 480 },
      { name: 'West Jungle', x: 60, y: 455, w: 500, h: 490 },
      { name: 'East Jungle', x: 1040, y: 455, w: 500, h: 490 },
      { name: 'Temple A', x: 1210, y: 60, w: 330, h: 360 },
      { name: 'Temple B', x: 60, y: 60, w: 330, h: 360 },
      { name: 'CT Base', x: 390, y: 60, w: 820, h: 360 },
      { name: 'T Base', x: 390, y: 1020, w: 820, h: 320 },
    ],
    waypoints: [
      { id: 't_spawn', x: 800, y: 1245 },
      { id: 't_w', x: 430, y: 1150 },
      { id: 't_e', x: 1170, y: 1150 },
      { id: 'south_tree', x: 800, y: 1065 },
      { id: 'sw_tree', x: 590, y: 900 },
      { id: 'se_tree', x: 1010, y: 900 },
      { id: 'west_tree', x: 595, y: 690 },
      { id: 'east_tree', x: 1005, y: 690 },
      { id: 'far_w', x: 395, y: 690 },
      { id: 'far_e', x: 1205, y: 690 },
      { id: 'nw_tree', x: 590, y: 475 },
      { id: 'ne_tree', x: 1010, y: 475 },
      { id: 'north_tree', x: 800, y: 310 },
      { id: 'ct_spawn', x: 800, y: 150 },
      { id: 'ct_b', x: 495, y: 235 },
      { id: 'ct_a', x: 1105, y: 235 },
      { id: 'b_plant', x: 265, y: 235 },
      { id: 'a_plant', x: 1330, y: 235 },
      { id: 'b_entry', x: 265, y: 465 },
      { id: 'a_entry', x: 1335, y: 465 },
    ],
    edges: [
      ['t_spawn', 't_w'], ['t_spawn', 't_e'], ['t_spawn', 'south_tree'],
      ['south_tree', 'sw_tree'], ['south_tree', 'se_tree'],
      ['t_w', 'sw_tree'], ['t_w', 'far_w'],
      ['t_e', 'se_tree'], ['t_e', 'far_e'],
      ['sw_tree', 'west_tree'], ['west_tree', 'nw_tree'],
      ['se_tree', 'east_tree'], ['east_tree', 'ne_tree'],
      ['far_w', 'b_entry'], ['far_w', 'west_tree'],
      ['far_e', 'a_entry'], ['far_e', 'east_tree'],
      ['b_entry', 'b_plant'], ['b_entry', 'nw_tree'],
      ['a_entry', 'a_plant'], ['a_entry', 'ne_tree'],
      ['nw_tree', 'north_tree'], ['ne_tree', 'north_tree'],
      ['nw_tree', 'ct_b'], ['ne_tree', 'ct_a'],
      ['north_tree', 'ct_spawn'], ['ct_spawn', 'ct_b'], ['ct_spawn', 'ct_a'],
      ['ct_b', 'b_plant'], ['ct_a', 'a_plant'],
    ],
    aiSpots: {
      tA: [['a_plant', 'ne_tree', 'east_tree', 'a_entry', 'ct_a'], ['a_plant', 'far_e', 'a_entry', 'ne_tree', 'ct_a']],
      tB: [['b_plant', 'nw_tree', 'west_tree', 'b_entry', 'ct_b'], ['b_plant', 'far_w', 'b_entry', 'nw_tree', 'ct_b']],
      postA: ['a_plant', 'a_entry', 'ne_tree', 'ct_a'],
      postB: ['b_plant', 'b_entry', 'nw_tree', 'ct_b'],
      ctHolds: [
        { wp: 'nw_tree', look: Math.PI * 0.6 },
        { wp: 'ne_tree', look: Math.PI * 0.4 },
        { wp: 'west_tree', look: Math.PI * 0.5 },
        { wp: 'east_tree', look: Math.PI * 0.5 },
        { wp: 'north_tree', look: Math.PI * 0.5 },
      ],
      patrolCT: ['west_tree', 'east_tree', 'nw_tree', 'ne_tree', 'b_plant', 'a_plant', 'sw_tree', 'se_tree'],
      patrolT: ['west_tree', 'east_tree', 'north_tree', 'b_plant', 'a_plant', 'far_w', 'far_e'],
      smokeCallouts: ['Great Tree (Mid)', 'West Jungle', 'East Jungle'],
    },
  });

  // 12. CS_HOUSE — Cozy house interior with a MASSIVE IMPASSABLE ARMCHAIR dead center!
  const HOUSE = makeMap({
    id: 'house', name: 'CS_HOUSE', label: 'House',
    palette: {
      base: '#b8946e', grid: 'rgba(84,56,30,0.12)',
      wallOuter: '#e5dfd5', wallCap: '#f5f1eb', wallStroke: '#57534e',
      crateOuter: '#6e4c2e', crateInner: '#94673f', crateStroke: '#382516',
    },
    obstacles: [
      // MASSIVE IMPASSABLE GIANT ARMCHAIR in the middle of the living room!
      { x: 685, y: 580, w: 230, h: 195, type: 'armchair' },
      // Interior house room walls (with generous doorways)
      { x: 400, y: 60, w: 32, h: 130, type: 'wall' },
      { x: 400, y: 315, w: 32, h: 115, type: 'wall' },
      { x: 1168, y: 60, w: 32, h: 130, type: 'wall' },
      { x: 1168, y: 315, w: 32, h: 115, type: 'wall' },
      // Hallway dividers
      { x: 60, y: 425, w: 145, h: 32, type: 'wall' },
      { x: 1395, y: 425, w: 145, h: 32, type: 'wall' },
      { x: 60, y: 940, w: 145, h: 32, type: 'wall' },
      { x: 1395, y: 940, w: 145, h: 32, type: 'wall' },
      // Cozy furniture cover around the living room
      { x: 725, y: 845, w: 150, h: 48, type: 'crate' },  // Coffee table
      { x: 465, y: 640, w: 54, h: 96, type: 'crate' },   // Bookshelf / TV stand
      { x: 1080, y: 635, w: 68, h: 96, type: 'crate' },  // Dining table
      { x: 165, y: 215, w: 92, h: 52, type: 'crate' },   // Kitchen island
      { x: 1305, y: 120, w: 135, h: 90, type: 'crate' }, // Master bed
      { x: 470, y: 1145, w: 62, h: 52, type: 'crate' },  // Entry cabinet
      { x: 1068, y: 1145, w: 62, h: 52, type: 'crate' }, // Coat rack box
    ],
    floorZones: [
      { x: 60, y: 60, w: 1480, h: 1280, kind: 'parquet' },   // Warm hardwood throughout!
      { x: 60, y: 60, w: 340, h: 365, kind: 'concrete' },    // Kitchen tiles (B)
      { x: 1200, y: 60, w: 340, h: 365, kind: 'carpet' },    // Master Bedroom (A)
      { x: 560, y: 505, w: 480, h: 410, kind: 'carpet' },    // Giant living room rug!
      { x: 520, y: 1040, w: 560, h: 300, kind: 'mosaic' },   // Front foyer
    ],
    sites: {
      A: { label: 'A', x: 1260, y: 235, w: 190, h: 150, cx: 1355, cy: 310 },
      B: { label: 'B', x: 145, y: 280, w: 190, h: 125, cx: 240, cy: 340 },
    },
    callouts: [
      { name: 'Giant Armchair', x: 560, y: 505, w: 480, h: 410 },
      { name: 'Living Room (West)', x: 60, y: 455, w: 500, h: 485 },
      { name: 'Dining Room (East)', x: 1040, y: 455, w: 500, h: 485 },
      { name: 'Kitchen (Site B)', x: 60, y: 60, w: 340, h: 365 },
      { name: 'Bedroom (Site A)', x: 1200, y: 60, w: 340, h: 365 },
      { name: 'Upstairs Hall', x: 432, y: 60, w: 736, h: 365 },
      { name: 'Front Foyer', x: 432, y: 1000, w: 736, h: 340 },
    ],
    waypoints: [
      { id: 't_spawn', x: 800, y: 1245 },
      { id: 't_w', x: 410, y: 1140 },
      { id: 't_e', x: 1190, y: 1140 },
      { id: 'south_chair', x: 800, y: 1010 },
      { id: 'sw_chair', x: 585, y: 865 },
      { id: 'se_chair', x: 1015, y: 865 },
      { id: 'west_chair', x: 590, y: 685 },
      { id: 'east_chair', x: 1010, y: 685 },
      { id: 'far_w', x: 350, y: 685 },
      { id: 'far_e', x: 1255, y: 685 },
      { id: 'nw_chair', x: 590, y: 475 },
      { id: 'ne_chair', x: 1010, y: 475 },
      { id: 'north_chair', x: 800, y: 390 },
      { id: 'ct_spawn', x: 800, y: 150 },
      { id: 'ct_b', x: 500, y: 250 },
      { id: 'ct_a', x: 1100, y: 250 },
      { id: 'b_plant', x: 250, y: 335 },
      { id: 'a_plant', x: 1350, y: 310 },
      { id: 'b_entry', x: 270, y: 490 },
      { id: 'a_entry', x: 1330, y: 490 },
    ],
    edges: [
      ['t_spawn', 't_w'], ['t_spawn', 't_e'], ['t_spawn', 'south_chair'],
      ['south_chair', 'sw_chair'], ['south_chair', 'se_chair'],
      ['t_w', 'sw_chair'], ['t_w', 'far_w'],
      ['t_e', 'se_chair'], ['t_e', 'far_e'],
      ['sw_chair', 'west_chair'], ['west_chair', 'nw_chair'],
      ['se_chair', 'east_chair'], ['east_chair', 'ne_chair'],
      ['far_w', 'b_entry'], ['far_w', 'west_chair'],
      ['far_e', 'a_entry'], ['far_e', 'east_chair'],
      ['b_entry', 'b_plant'], ['b_entry', 'nw_chair'],
      ['a_entry', 'a_plant'], ['a_entry', 'ne_chair'],
      ['nw_chair', 'north_chair'], ['ne_chair', 'north_chair'],
      ['nw_chair', 'ct_b'], ['ne_chair', 'ct_a'],
      ['north_chair', 'ct_spawn'], ['ct_spawn', 'ct_b'], ['ct_spawn', 'ct_a'],
      ['ct_b', 'b_plant'], ['ct_a', 'a_plant'],
    ],
    aiSpots: {
      tA: [['a_plant', 'ne_chair', 'east_chair', 'a_entry', 'ct_a'], ['a_plant', 'far_e', 'a_entry', 'ne_chair', 'ct_a']],
      tB: [['b_plant', 'nw_chair', 'west_chair', 'b_entry', 'ct_b'], ['b_plant', 'far_w', 'b_entry', 'nw_chair', 'ct_b']],
      postA: ['a_plant', 'a_entry', 'ne_chair', 'ct_a'],
      postB: ['b_plant', 'b_entry', 'nw_chair', 'ct_b'],
      ctHolds: [
        { wp: 'nw_chair', look: Math.PI * 0.6 },
        { wp: 'ne_chair', look: Math.PI * 0.4 },
        { wp: 'west_chair', look: Math.PI * 0.5 },
        { wp: 'east_chair', look: Math.PI * 0.5 },
        { wp: 'north_chair', look: Math.PI * 0.5 },
      ],
      patrolCT: ['west_chair', 'east_chair', 'nw_chair', 'ne_chair', 'b_plant', 'a_plant', 'sw_chair', 'se_chair'],
      patrolT: ['west_chair', 'east_chair', 'north_chair', 'b_plant', 'a_plant', 'far_w', 'far_e'],
      smokeCallouts: ['Giant Armchair', 'Living Room (West)', 'Dining Room (East)'],
    },
  });

  window.CSPoolMaps = {
    inferno: INFERNO,
    nuke: NUKE,
    overpass: OVERPASS,
    ancient: ANCIENT,
    vertigo: VERTIGO,
    train: TRAIN,
    office: OFFICE,
    italy: ITALY,
    cache: CACHE,
    cobblestone: COBBLESTONE,
    jungle: JUNGLE,
    house: HOUSE,
  };
})();
