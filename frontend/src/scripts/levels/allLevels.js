export const ALL_LEVELS = [
  {
    levelNumber: 1,
    phaseNumber: 1,
    levelName: 'Awakening Forest',
    phaseName: 'First Awakening',
    skyTop: '#FFF8EE',
    skyBottom: '#EADBC8',
    accent: '#10B981',
    worldWidth: 1800,
    worldHeight: 600,
    spawn: { x: 80, y: 380 },
    portal: { x: 1640, y: 370, width: 46, height: 70 },
    platforms: [
      { x: 0, y: 460, width: 520, height: 140, type: 'normal' },
      { x: 580, y: 410, width: 220, height: 32, type: 'normal' },
      { x: 850, y: 360, width: 200, height: 32, type: 'normal' },
      { x: 1090, y: 440, width: 710, height: 160, type: 'normal' },
      { x: 1280, y: 300, width: 32, height: 140, type: 'phase_barrier' },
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
  },
  {
    levelNumber: 2,
    phaseNumber: 4,
    levelName: 'Crystal Caverns',
    phaseName: 'Crystal Hunt',
    skyTop: '#F3EEFF',
    skyBottom: '#D8CEF5',
    accent: '#8B5CF6',
    worldWidth: 1900,
    worldHeight: 600,
    spawn: { x: 80, y: 380 },
    portal: { x: 1740, y: 290, width: 46, height: 70 },
    platforms: [
      { x: 0, y: 460, width: 420, height: 140, type: 'normal' },
      { x: 490, y: 390, width: 160, height: 26, type: 'ghost_platform' },
      { x: 720, y: 340, width: 220, height: 32, type: 'normal' },
      { x: 1020, y: 380, width: 180, height: 26, type: 'ghost_platform' },
      { x: 1280, y: 360, width: 580, height: 240, type: 'normal' },
      { x: 1440, y: 220, width: 32, height: 140, type: 'phase_barrier' }
    ],
    collectibles: [
      { x: 240, y: 410, collected: false },
      { x: 560, y: 345, collected: false },
      { x: 820, y: 290, collected: false },
      { x: 1100, y: 330, collected: false },
      { x: 1580, y: 310, collected: false }
    ],
    hints: [
      { x: 460, y: 280, text: 'Use Ghost Mode (E) to stand on violet crystal platforms!' }
    ]
  },
  {
    levelNumber: 3,
    phaseNumber: 7,
    levelName: 'Inferno Realm',
    phaseName: 'Burning Path',
    skyTop: '#FFF1EB',
    skyBottom: '#FAD4C0',
    accent: '#F59E0B',
    worldWidth: 1950,
    worldHeight: 600,
    spawn: { x: 70, y: 380 },
    portal: { x: 1800, y: 320, width: 46, height: 70 },
    platforms: [
      { x: 0, y: 460, width: 380, height: 140, type: 'normal' },
      { x: 460, y: 410, width: 150, height: 26, type: 'normal' },
      { x: 690, y: 350, width: 150, height: 26, type: 'ghost_platform' },
      { x: 920, y: 300, width: 200, height: 30, type: 'normal' },
      { x: 1200, y: 370, width: 160, height: 26, type: 'ghost_platform' },
      { x: 1440, y: 390, width: 480, height: 210, type: 'normal' },
      { x: 1560, y: 250, width: 32, height: 140, type: 'phase_barrier' }
    ],
    collectibles: [
      { x: 520, y: 360, collected: false },
      { x: 760, y: 300, collected: false },
      { x: 1020, y: 250, collected: false },
      { x: 1280, y: 320, collected: false },
      { x: 1680, y: 340, collected: false }
    ],
    hints: [
      { x: 100, y: 330, text: 'Inferno Realm: Time your jumps and dimension switches!' }
    ]
  },
  {
    levelNumber: 4,
    phaseNumber: 10,
    levelName: 'Shadow Dimension',
    phaseName: 'Invisible Reality',
    skyTop: '#ECEFF8',
    skyBottom: '#CFD6EB',
    accent: '#6366F1',
    worldWidth: 2000,
    worldHeight: 600,
    spawn: { x: 70, y: 380 },
    portal: { x: 1840, y: 290, width: 46, height: 70 },
    platforms: [
      { x: 0, y: 460, width: 340, height: 140, type: 'normal' },
      { x: 420, y: 400, width: 140, height: 24, type: 'ghost_platform' },
      { x: 640, y: 340, width: 140, height: 24, type: 'normal' },
      { x: 860, y: 280, width: 140, height: 24, type: 'ghost_platform' },
      { x: 1080, y: 360, width: 220, height: 30, type: 'normal' },
      { x: 1180, y: 220, width: 30, height: 140, type: 'phase_barrier' },
      { x: 1380, y: 360, width: 580, height: 240, type: 'normal' }
    ],
    collectibles: [
      { x: 490, y: 350, collected: false },
      { x: 710, y: 290, collected: false },
      { x: 930, y: 230, collected: false },
      { x: 1260, y: 310, collected: false },
      { x: 1680, y: 310, collected: false }
    ],
    hints: [
      { x: 100, y: 330, text: 'Shadow Dimension: Master alternating Solid & Ghost platforms!' }
    ]
  },
  {
    levelNumber: 5,
    phaseNumber: 13,
    levelName: 'Final Dimension',
    phaseName: 'Restore the Dimensions',
    skyTop: '#FFF6E5',
    skyBottom: '#FDE2B8',
    accent: '#FF6B57',
    worldWidth: 2100,
    worldHeight: 600,
    spawn: { x: 70, y: 380 },
    portal: { x: 1940, y: 280, width: 50, height: 74 },
    platforms: [
      { x: 0, y: 460, width: 320, height: 140, type: 'normal' },
      { x: 400, y: 390, width: 140, height: 24, type: 'ghost_platform' },
      { x: 620, y: 330, width: 140, height: 24, type: 'normal' },
      { x: 840, y: 270, width: 150, height: 24, type: 'ghost_platform' },
      { x: 1080, y: 340, width: 180, height: 28, type: 'normal' },
      { x: 1340, y: 300, width: 150, height: 24, type: 'ghost_platform' },
      { x: 1560, y: 350, width: 500, height: 250, type: 'normal' },
      { x: 1700, y: 210, width: 32, height: 140, type: 'phase_barrier' }
    ],
    collectibles: [
      { x: 470, y: 340, collected: false },
      { x: 690, y: 280, collected: false },
      { x: 910, y: 220, collected: false },
      { x: 1410, y: 250, collected: false },
      { x: 1820, y: 300, collected: false }
    ],
    hints: [
      { x: 100, y: 330, text: 'Final Dimension: Reach the Core Portal to restore all 5 dimensions!' }
    ]
  }
];

