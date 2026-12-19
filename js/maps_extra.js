// Additional CS2 Top-Down Maps: DE_MIRAGE & DE_ANUBIS
(function () {
  const W = 1600;
  const H = 1400;

  const MIRAGE = {
    id: 'mirage',
    name: 'DE_MIRAGE',
    label: 'Mirage',
    palette: {
      base: '#cbb08a',
      grid: 'rgba(102, 68, 36, 0.11)',
      wallOuter: '#6a4f38',
      wallCap: '#8c694a',
      wallStroke: '#38281b',
      crateOuter: '#7d5634',
      crateInner: '#9e6f46',
      crateStroke: '#4c321b',
    },
    obstacles: [
      // Outer perimeter
      { x: 0, y: 0, w: W, h: 60, type: 'wall' },
      { x: 0, y: H - 60, w: W, h: 60, type: 'wall' },
      { x: 0, y: 60, w: 60, h: H - 120, type: 'wall' },
      { x: W - 60, y: 60, w: 60, h: H - 120, type: 'wall' },

      // B Site / CT (Market & Kitchen) divider (x: 420..455)
      { x: 420, y: 60, w: 35, h: 90, type: 'wall' },
      // Market Window gap: y 150..235 (85px)
      { x: 420, y: 235, w: 35, h: 55, type: 'wall' },
      // Market Door gap: y 290..375 (85px)
      { x: 430, y: 290, w: 14, h: 18, type: 'wood' },
      { x: 430, y: 357, w: 14, h: 18, type: 'wood' },
      { x: 420, y: 375, w: 35, h: 80, type: 'wall' },

      // B Site / B Apps divider (y: 420..455)
      { x: 60, y: 420, w: 115, h: 35, type: 'wall' },
      // Apps Balcony Exit: x 175..305 (130px)
      { x: 305, y: 420, w: 115, h: 35, type: 'wall' },

      // CT Spawn / A Site divider (x: 1030..1065)
      { x: 1030, y: 60, w: 35, h: 95, type: 'wall' },
      // CT / Ticket to A gap: y 155..275 (120px)
      { x: 1030, y: 275, w: 35, h: 130, type: 'wall' },

      // Window / Mid divider (y: 370..405)
      { x: 455, y: 370, w: 220, h: 35, type: 'wall' },
      // Sniper's Nest Window gap: x 675..805 (130px)
      { x: 805, y: 370, w: 225, h: 35, type: 'wall' },

      // B Apps / Mid divider (x: 390..425)
      { x: 390, y: 455, w: 35, h: 125, type: 'wall' },
      // Underpass to B Apps gap: y 580..695 (115px)
      { x: 390, y: 695, w: 35, h: 295, type: 'wall' },

      // Connector & Mid / A Ramp divider
      { x: 915, y: 405, w: 35, h: 95, type: 'wall' },
      // Connector gap: y 500..615 (115px)
      { x: 915, y: 615, w: 35, h: 375, type: 'wall' },
      // Separator between Connector exit and A Ramp
      { x: 950, y: 515, w: 215, h: 35, type: 'wall' },

      // Palace inner wall (right east lane x: 1410..1445)
      { x: 1410, y: 440, w: 35, h: 450, type: 'wall' },

      // South wall band (T Spawn at y: 990..1025)
      { x: 60, y: 990, w: 100, h: 35, type: 'wall' },
      // T-Apps entry: x 160..300 (140px)
      { x: 300, y: 990, w: 380, h: 35, type: 'wall' },
      // Top Mid entry: x 680..820 (140px)
      { x: 820, y: 990, w: 365, h: 35, type: 'wall' },
      // A Ramp entry: x 1185..1345 (160px)
      { x: 1345, y: 990, w: 195, h: 35, type: 'wall' },

      // Tactical crates & Mirage landmarks
      // B Site (Van, Default, Pillar)
      { x: 255, y: 215, w: 54, h: 52, type: 'crate' },
      { x: 95, y: 265, w: 56, h: 72, type: 'crate' },   // Bench/Van cover
      { x: 165, y: 92, w: 48, h: 42, type: 'crate' },

      // CT / Market
      { x: 615, y: 245, w: 50, h: 48, type: 'crate' },

      // A Site (Triple, Default, Tetris, Firebox, Ticket)
      { x: 1220, y: 215, w: 54, h: 54, type: 'crate' }, // Triple
      { x: 1315, y: 260, w: 48, h: 48, type: 'crate' }, // Default
      { x: 1125, y: 120, w: 52, h: 42, type: 'crate' }, // Ticket box
      { x: 1375, y: 395, w: 44, h: 44, type: 'crate' }, // Tetris

      // Mid (Mid boxes, Chair)
      { x: 660, y: 610, w: 58, h: 58, type: 'crate' },
      { x: 745, y: 780, w: 56, h: 42, type: 'crate' },
      { x: 185, y: 660, w: 52, h: 56, type: 'crate' },  // Apps pillar
      { x: 1205, y: 745, w: 56, h: 50, type: 'crate' }, // A Ramp box
      { x: 470, y: 1145, w: 56, h: 52, type: 'crate' },
      { x: 995, y: 1150, w: 56, h: 50, type: 'crate' },
    ],
    floorZones: [
      { x: 60, y: 455, w: 330, h: 535, kind: 'tunnel' },
      { x: 1445, y: 440, w: 95, h: 550, kind: 'terracotta' },
      { x: 455, y: 60, w: 575, h: 310, kind: 'mosaic' },
      { x: 60, y: 60, w: 360, h: 360, kind: 'site' },
      { x: 65, y: 65, w: 295, h: 105, kind: 'elevated' },
      { x: 1065, y: 60, w: 475, h: 370, kind: 'site' },
      { x: 1180, y: 130, w: 280, h: 225, kind: 'elevated' },
      { x: 950, y: 405, w: 215, h: 110, kind: 'elevated' },
      { x: 580, y: 1185, w: 340, h: 155, kind: 'concrete' },
    ],
    sites: {
      A: { label: 'A', x: 1195, y: 145, w: 195, h: 180, cx: 1295, cy: 235 },
      B: { label: 'B', x: 145, y: 180, w: 190, h: 155, cx: 220, cy: 255 },
    },
    callouts: [
      { name: 'Bombsite A', x: 1160, y: 60, w: 380, h: 315 },
      { name: 'Bombsite B', x: 60, y: 60, w: 360, h: 360 },
      { name: 'Market', x: 455, y: 140, w: 195, h: 230 },
      { name: 'CT Spawn', x: 650, y: 60, w: 380, h: 260 },
      { name: 'Window', x: 650, y: 320, w: 200, h: 110 },
      { name: 'Connector', x: 915, y: 405, w: 250, h: 210 },
      { name: 'Palace', x: 1410, y: 440, w: 130, h: 550 },
      { name: 'A Ramp', x: 1100, y: 550, w: 310, h: 440 },
      { name: 'B Apartments', x: 60, y: 455, w: 330, h: 535 },
      { name: 'Underpass', x: 390, y: 570, w: 165, h: 140 },
      { name: 'Middle', x: 425, y: 405, w: 490, h: 585 },
      { name: 'Top Mid', x: 640, y: 990, w: 220, h: 165 },
      { name: 'T Spawn', x: 520, y: 1170, w: 420, h: 170 },
    ],
    spawns: {
      T: [
        { x: 640, y: 1255 }, { x: 700, y: 1275 }, { x: 760, y: 1250 },
        { x: 820, y: 1275 }, { x: 880, y: 1255 },
      ],
      CT: [
        { x: 650, y: 125 }, { x: 710, y: 110 }, { x: 770, y: 125 },
        { x: 830, y: 110 }, { x: 890, y: 135 },
      ],
    },
    waypoints: [
      { id: 't_spawn', x: 755, y: 1245 },
      { id: 't_west', x: 375, y: 1225 },
      { id: 't_apps', x: 230, y: 1110 },
      { id: 't_mid', x: 750, y: 1090 },
      { id: 't_east', x: 1070, y: 1220 },
      { id: 't_ramp', x: 1265, y: 1100 },
      { id: 'apps_s', x: 230, y: 920 },
      { id: 'apps_w', x: 125, y: 690 },
      { id: 'apps_e', x: 315, y: 635 },
      { id: 'apps_n', x: 240, y: 500 },
      { id: 'under_m', x: 495, y: 635 },
      { id: 'b_exit', x: 240, y: 385 },
      { id: 'b_plant', x: 205, y: 245 },
      { id: 'b_plat', x: 255, y: 145 },
      { id: 'b_back', x: 365, y: 190 },
      { id: 'b_mkt_in', x: 365, y: 332 },
      { id: 'b_mkt_out', x: 505, y: 332 },
      { id: 'b_win_out', x: 505, y: 190 },
      { id: 'ct_spawn', x: 755, y: 145 },
      { id: 'ct_mkt', x: 560, y: 185 },
      { id: 'ct_win', x: 740, y: 325 },
      { id: 'ct_a_in', x: 960, y: 215 },
      { id: 'mid_win_s', x: 740, y: 465 },
      { id: 'mid_c', x: 575, y: 635 },
      { id: 'mid_s', x: 750, y: 910 },
      { id: 'conn_in', x: 845, y: 558 },
      { id: 'conn_out', x: 1020, y: 455 },
      { id: 'a_ct_in', x: 1125, y: 215 },
      { id: 'a_plant', x: 1325, y: 185 },
      { id: 'a_ramp', x: 1295, y: 385 },
      { id: 'a_ramp_mid', x: 1310, y: 650 },
      { id: 'a_ramp_s', x: 1265, y: 920 },
      { id: 'palace_s', x: 1492, y: 910 },
      { id: 'palace_n', x: 1492, y: 400 },
    ],
    edges: [
      ['t_spawn', 't_west'], ['t_spawn', 't_mid'], ['t_spawn', 't_east'],
      ['t_west', 't_apps'], ['t_apps', 'apps_s'],
      ['t_mid', 'mid_s'],
      ['t_east', 't_ramp'], ['t_ramp', 'a_ramp_s'], ['t_ramp', 'palace_s'],
      ['palace_s', 'palace_n'], ['palace_n', 'a_plant'],
      ['apps_s', 'apps_w'], ['apps_s', 'apps_e'],
      ['apps_w', 'apps_n'], ['apps_e', 'apps_n'], ['apps_e', 'under_m'],
      ['under_m', 'mid_c'], ['apps_n', 'b_exit'],
      ['b_exit', 'b_plant'], ['b_exit', 'b_mkt_in'],
      ['b_plant', 'b_plat'], ['b_plat', 'b_back'],
      ['b_back', 'b_win_out'], ['b_mkt_in', 'b_mkt_out'],
      ['b_win_out', 'ct_mkt'], ['b_mkt_out', 'ct_mkt'], ['b_mkt_out', 'ct_win'],
      ['ct_mkt', 'ct_spawn'], ['ct_spawn', 'ct_win'], ['ct_spawn', 'ct_a_in'],
      ['ct_win', 'mid_win_s'], ['mid_win_s', 'mid_c'], ['mid_win_s', 'conn_in'],
      ['mid_c', 'mid_s'], ['mid_c', 'conn_in'],
      ['conn_in', 'conn_out'], ['conn_out', 'a_ct_in'], ['conn_out', 'a_ramp'],
      ['ct_a_in', 'a_ct_in'], ['a_ct_in', 'a_plant'], ['a_plant', 'a_ramp'],
      ['a_ramp', 'a_ramp_mid'], ['a_ramp_mid', 'a_ramp_s'],
    ],
    aiSpots: {
      tA: [['a_plant', 'a_ramp_mid', 'palace_n', 'conn_out', 'a_ramp'], ['a_plant', 'conn_out', 'conn_in', 'a_ramp_mid', 'a_ramp']],
      tB: [['b_plant', 'b_plat', 'b_back', 'b_mkt_in', 'b_exit'], ['b_plant', 'b_plat', 'under_m', 'mid_win_s', 'b_exit']],
      postA: ['a_plant', 'a_ramp', 'conn_out', 'a_ct_in'],
      postB: ['b_plat', 'b_back', 'b_exit', 'b_mkt_in'],
      ctHolds: [
        { wp: 'a_ramp', look: Math.PI * 0.45 },
        { wp: 'a_ramp_mid', look: Math.PI * 0.55 },
        { wp: 'ct_win', look: Math.PI * 0.5 },
        { wp: 'b_plat', look: Math.PI * 0.5 },
        { wp: 'b_back', look: Math.PI * 0.72 },
      ],
      patrolCT: ['ct_win', 'mid_win_s', 'a_ramp', 'a_ramp_mid', 'conn_out', 'b_plat', 'b_exit', 'mid_c'],
      patrolT: ['a_plant', 'b_plant', 'mid_c', 'conn_out', 'a_ramp_mid', 'b_exit', 'a_ramp'],
      smokeCallouts: ['Middle', 'A Ramp', 'B Apartments', 'Connector'],
    },
  };

  const ANUBIS = {
    id: 'anubis',
    name: 'DE_ANUBIS',
    label: 'Anubis',
    palette: {
      base: '#d2b684',
      grid: 'rgba(110, 82, 38, 0.1)',
      wallOuter: '#6b5535',
      wallCap: '#9a7b4f',
      wallStroke: '#382c18',
      crateOuter: '#8d6c3d',
      crateInner: '#b28c53',
      crateStroke: '#4c381c',
    },
    obstacles: [
      // Outer perimeter
      { x: 0, y: 0, w: W, h: 60, type: 'wall' },
      { x: 0, y: H - 60, w: W, h: 60, type: 'wall' },
      { x: 0, y: 60, w: 60, h: H - 120, type: 'wall' },
      { x: W - 60, y: 60, w: 60, h: H - 120, type: 'wall' },

      // B Site / CT (Street & Palace) divider (x: 420..455)
      { x: 420, y: 60, w: 35, h: 105, type: 'wall' },
      // B Street gap: y 165..295 (130px)
      { x: 420, y: 295, w: 35, h: 160, type: 'wall' },

      // B Site / B Main divider (y: 420..455)
      { x: 60, y: 420, w: 120, h: 35, type: 'wall' },
      // B Main entrance: x 180..315 (135px)
      { x: 315, y: 420, w: 105, h: 35, type: 'wall' },

      // CT / A Site (Heaven/Temple) divider (x: 1030..1065)
      { x: 1030, y: 60, w: 35, h: 100, type: 'wall' },
      // Temple gap: y 160..285 (125px)
      { x: 1030, y: 285, w: 35, h: 120, type: 'wall' },

      // Bridge / CT Temple divider (y: 370..405)
      { x: 455, y: 370, w: 230, h: 35, type: 'wall' },
      // Mid Bridge Doors gap: x 685..820 (135px) with sandstone wood leaves
      { x: 685, y: 380, w: 32, h: 14, type: 'wood' },
      { x: 788, y: 380, w: 32, h: 14, type: 'wood' },
      { x: 820, y: 370, w: 210, h: 35, type: 'wall' },

      // B Main / Canal divider (x: 390..425)
      { x: 390, y: 455, w: 35, h: 155, type: 'wall' },
      // Dark / Canal-to-B gap: y 610..735 (125px)
      { x: 390, y: 735, w: 35, h: 255, type: 'wall' },

      // Mid / A Main divider (x: 915..950)
      { x: 915, y: 405, w: 35, h: 195, type: 'wall' },
      // Canal-to-A Connector gap: y 600..735 (135px)
      { x: 915, y: 735, w: 35, h: 255, type: 'wall' },

      // Boat / A Main lower pillar wall
      { x: 1185, y: 485, w: 210, h: 35, type: 'wall' },

      // South T Spawn divider (y: 990..1025)
      { x: 60, y: 990, w: 120, h: 35, type: 'wall' },
      // B Outside entry: x 180..320 (140px)
      { x: 320, y: 990, w: 365, h: 35, type: 'wall' },
      // Mid Bridge entry: x 685..830 (145px)
      { x: 830, y: 990, w: 350, h: 35, type: 'wall' },
      // A Main entry: x 1180..1345 (165px)
      { x: 1345, y: 990, w: 195, h: 35, type: 'wall' },

      // Pillars & Egyptian Crates
      // B Site pillars
      { x: 195, y: 215, w: 50, h: 50, type: 'crate' },
      { x: 295, y: 125, w: 46, h: 46, type: 'crate' },
      { x: 95, y: 265, w: 48, h: 64, type: 'crate' },
      // A Site pillars & fountain
      { x: 1240, y: 195, w: 52, h: 52, type: 'crate' },
      { x: 1385, y: 125, w: 50, h: 50, type: 'crate' },
      { x: 1445, y: 310, w: 52, h: 52, type: 'crate' },
      // Mid / Bridge / Canal
      { x: 620, y: 550, w: 52, h: 52, type: 'crate' },
      { x: 740, y: 780, w: 62, h: 44, type: 'crate' },
      // B Main & A Main
      { x: 175, y: 690, w: 54, h: 54, type: 'crate' },
      { x: 1235, y: 740, w: 58, h: 54, type: 'crate' },
      { x: 1460, y: 575, w: 48, h: 72, type: 'crate' },
      { x: 475, y: 1140, w: 54, h: 54, type: 'crate' },
      { x: 990, y: 1145, w: 54, h: 54, type: 'crate' },
    ],
    floorZones: [
      // Iconic turquoise Anubis canal cutting through Mid!
      { x: 425, y: 615, w: 720, h: 120, kind: 'water' },
      { x: 695, y: 590, w: 120, h: 170, kind: 'elevated' }, // Mid stone bridge!
      // Sites & Temple
      { x: 60, y: 60, w: 360, h: 360, kind: 'site' },
      { x: 1065, y: 60, w: 475, h: 370, kind: 'site' },
      { x: 1165, y: 105, w: 325, h: 245, kind: 'elevated' },
      { x: 455, y: 60, w: 575, h: 310, kind: 'mosaic' },
      { x: 60, y: 455, w: 330, h: 535, kind: 'tunnel' },
      { x: 580, y: 1185, w: 340, h: 155, kind: 'concrete' },
    ],
    sites: {
      A: { label: 'A', x: 1215, y: 150, w: 190, h: 175, cx: 1320, cy: 235 },
      B: { label: 'B', x: 145, y: 185, w: 195, h: 165, cx: 255, cy: 280 },
    },
    callouts: [
      { name: 'Bombsite A', x: 1165, y: 60, w: 375, h: 320 },
      { name: 'Bombsite B', x: 60, y: 60, w: 360, h: 360 },
      { name: 'Temple', x: 920, y: 60, w: 220, h: 310 },
      { name: 'CT Spawn', x: 455, y: 60, w: 465, h: 310 },
      { name: 'Canal', x: 425, y: 600, w: 720, h: 145 },
      { name: 'Bridge', x: 640, y: 405, w: 230, h: 195 },
      { name: 'Middle', x: 425, y: 405, w: 490, h: 585 },
      { name: 'B Main', x: 60, y: 455, w: 330, h: 535 },
      { name: 'A Main', x: 950, y: 520, w: 590, h: 470 },
      { name: 'T Spawn', x: 520, y: 1170, w: 420, h: 170 },
    ],
    spawns: {
      T: [
        { x: 640, y: 1255 }, { x: 700, y: 1275 }, { x: 760, y: 1250 },
        { x: 820, y: 1275 }, { x: 880, y: 1255 },
      ],
      CT: [
        { x: 650, y: 125 }, { x: 710, y: 110 }, { x: 770, y: 125 },
        { x: 830, y: 110 }, { x: 890, y: 135 },
      ],
    },
    waypoints: [
      { id: 't_spawn', x: 755, y: 1245 },
      { id: 't_west', x: 390, y: 1225 },
      { id: 't_b_out', x: 250, y: 1110 },
      { id: 't_mid', x: 755, y: 1090 },
      { id: 't_east', x: 1065, y: 1220 },
      { id: 't_a_out', x: 1265, y: 1100 },
      { id: 'bm_s', x: 250, y: 920 },
      { id: 'bm_w', x: 125, y: 710 },
      { id: 'bm_e', x: 320, y: 670 },
      { id: 'bm_n', x: 245, y: 500 },
      { id: 'canal_w', x: 500, y: 675 },
      { id: 'canal_m', x: 755, y: 675 },
      { id: 'canal_e', x: 1030, y: 675 },
      { id: 'b_exit', x: 245, y: 385 },
      { id: 'b_plant', x: 270, y: 295 },
      { id: 'b_back', x: 215, y: 135 },
      { id: 'b_str_in', x: 375, y: 230 },
      { id: 'b_str_out', x: 505, y: 230 },
      { id: 'ct_spawn', x: 755, y: 145 },
      { id: 'ct_b', x: 580, y: 165 },
      { id: 'ct_mid', x: 755, y: 325 },
      { id: 'ct_temple', x: 960, y: 220 },
      { id: 'mid_doors_s', x: 755, y: 470 },
      { id: 'mid_s', x: 755, y: 910 },
      { id: 'a_temple_in', x: 1125, y: 220 },
      { id: 'a_plant', x: 1320, y: 185 },
      { id: 'a_main_n', x: 1455, y: 460 },
      { id: 'a_main_m', x: 1380, y: 720 },
      { id: 'a_main_s', x: 1265, y: 920 },
    ],
    edges: [
      ['t_spawn', 't_west'], ['t_spawn', 't_mid'], ['t_spawn', 't_east'],
      ['t_west', 't_b_out'], ['t_b_out', 'bm_s'],
      ['t_mid', 'mid_s'], ['t_east', 't_a_out'], ['t_a_out', 'a_main_s'],
      ['bm_s', 'bm_w'], ['bm_s', 'bm_e'], ['bm_w', 'bm_n'], ['bm_e', 'bm_n'],
      ['bm_e', 'canal_w'], ['canal_w', 'canal_m'], ['canal_m', 'canal_e'],
      ['mid_s', 'canal_m'], ['canal_m', 'mid_doors_s'], ['canal_e', 'a_main_m'],
      ['bm_n', 'b_exit'], ['b_exit', 'b_plant'], ['b_plant', 'b_str_in'],
      ['b_plant', 'b_back'], ['b_back', 'b_str_in'], ['b_str_in', 'b_str_out'],
      ['b_str_out', 'ct_b'], ['ct_b', 'ct_spawn'], ['ct_spawn', 'ct_mid'],
      ['ct_spawn', 'ct_temple'], ['ct_mid', 'mid_doors_s'],
      ['ct_temple', 'a_temple_in'], ['a_temple_in', 'a_plant'],
      ['a_plant', 'a_main_n'], ['a_main_n', 'a_main_m'], ['a_main_m', 'a_main_s'],
    ],
    aiSpots: {
      tA: [['a_plant', 'a_main_n', 'a_main_m', 'canal_e', 'a_temple_in'], ['a_plant', 'canal_e', 'canal_m', 'a_main_m', 'a_main_n']],
      tB: [['b_plant', 'b_back', 'b_str_in', 'canal_w', 'b_exit'], ['b_plant', 'b_back', 'b_exit', 'canal_w', 'b_str_in']],
      postA: ['a_plant', 'a_main_n', 'a_temple_in', 'a_main_m'],
      postB: ['b_back', 'b_exit', 'b_str_in', 'b_plant'],
      ctHolds: [
        { wp: 'a_main_n', look: Math.PI * 0.5 },
        { wp: 'a_temple_in', look: 0 },
        { wp: 'ct_mid', look: Math.PI * 0.5 },
        { wp: 'b_back', look: Math.PI * 0.5 },
        { wp: 'b_str_in', look: Math.PI * 0.72 },
      ],
      patrolCT: ['ct_mid', 'mid_doors_s', 'a_main_n', 'a_main_m', 'canal_m', 'b_back', 'b_exit', 'canal_w'],
      patrolT: ['a_plant', 'b_plant', 'canal_m', 'canal_e', 'a_main_m', 'b_exit', 'mid_doors_s'],
      smokeCallouts: ['Middle', 'Bridge', 'Canal', 'A Main', 'B Main'],
    },
  };

  window.CSExtraMaps = {
    mirage: MIRAGE,
    anubis: ANUBIS,
  };
})();
