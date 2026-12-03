export const LEVEL_1_PHASES = [
  {
    phaseNumber: 1,
    levelNumber: 1,
    levelName: 'Awakening Forest',
    phaseName: 'First Awakening',
    worldWidth: 1800,
    worldHeight: 600,
    spawn: { x: 80, y: 380 },
    portal: { x: 1640, y: 370, width: 46, height: 70 },
    platforms: [
      { x: 0, y: 460, width: 520, height: 140, type: 'normal' },
      { x: 580, y: 410, width: 220, height: 32, type: 'normal' },
      { x: 850, y: 360, width: 200, height: 32, type: 'normal' },
      { x: 1090, y: 440, width: 710, height: 160, type: 'normal' },
      // Phase barrier: blocks Solid form, passable in Ghost form
      { x: 1280, y: 300, width: 32, height: 140, type: 'phase_barrier' },
      // Ghost-only elevated platform
      { x: 640, y: 290, width: 140, height: 22, type: 'ghost_platform' }
    ],
    collectibles: [
      { x: 260, y: 410, collected: false },
      { x: 670, y: 360, collected: false },
      { x: 700, y: 245, collected: false },
      { x: 940, y: 310, collected: false },
      { x: 1460, y: 390, collected: false }
    ],
    hints: [
      { x: 120, y: 330, text: 'Move: A/D or Arrows • Jump: Space' },
      { x: 1180, y: 260, text: 'Press E to switch to GHOST to pass the barrier!' }
    ]
  }
];

