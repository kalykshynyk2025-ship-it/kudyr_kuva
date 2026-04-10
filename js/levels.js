export const GAME_CONFIG = {
  width: 960,
  height: 540,
  targetDelivered: 30,
  maxCarry: 6,
};

const base = {
  playerSpawn: { x: 80, y: 80 },
  homeZone: { x: 20, y: 430, w: 120, h: 90 },
  initialItems: 18,
};

export const levels = [
  {
    ...base,
    id: 0,
    name: 'Двор возле избы',
    background: '#16242e',
    obstacles: [
      { x: 250, y: 120, w: 160, h: 40 },
      { x: 610, y: 180, w: 140, h: 50 },
      { x: 320, y: 320, w: 120, h: 90 },
    ],
    lights: [
      { x: 170, y: 100, radius: 140, intensity: 0.9, flicker: 0.08 },
      { x: 500, y: 140, radius: 170, intensity: 1.0, flicker: 0.05 },
      { x: 770, y: 390, radius: 130, intensity: 0.85, flicker: 0.1 },
    ],
    enemies: [
      {
        x: 300,
        y: 240,
        speed: 78,
        behavior: 'patrol',
        patrol: [
          { x: 300, y: 240 },
          { x: 520, y: 260 },
          { x: 530, y: 410 },
          { x: 270, y: 400 },
        ],
      },
      {
        x: 730,
        y: 130,
        speed: 66,
        behavior: 'patrol',
        patrol: [
          { x: 730, y: 130 },
          { x: 860, y: 130 },
          { x: 860, y: 280 },
          { x: 730, y: 280 },
        ],
      },
    ],
  },
  {
    ...base,
    id: 1,
    name: 'Подпол',
    background: '#11171f',
    playerSpawn: { x: 130, y: 460 },
    homeZone: { x: 30, y: 40, w: 120, h: 80 },
    obstacles: [
      { x: 180, y: 50, w: 45, h: 440 },
      { x: 360, y: 0, w: 45, h: 380 },
      { x: 540, y: 120, w: 45, h: 420 },
      { x: 720, y: 0, w: 45, h: 380 },
    ],
    lights: [
      { x: 120, y: 250, radius: 95, intensity: 0.8, flicker: 0.16 },
      { x: 440, y: 460, radius: 85, intensity: 0.75, flicker: 0.22 },
      { x: 820, y: 110, radius: 90, intensity: 0.82, flicker: 0.14 },
    ],
    enemies: [
      {
        x: 460,
        y: 60,
        speed: 68,
        behavior: 'patrol',
        patrol: [
          { x: 460, y: 60 },
          { x: 460, y: 320 },
          { x: 640, y: 320 },
          { x: 640, y: 60 },
        ],
      },
      { x: 840, y: 420, speed: 62, behavior: 'wander' },
    ],
  },
  {
    ...base,
    id: 2,
    name: 'Сарай',
    background: '#1d1a18',
    playerSpawn: { x: 80, y: 120 },
    homeZone: { x: 780, y: 430, w: 150, h: 90 },
    obstacles: [
      { x: 180, y: 200, w: 120, h: 80 },
      { x: 370, y: 120, w: 70, h: 180 },
      { x: 500, y: 300, w: 230, h: 55 },
      { x: 760, y: 140, w: 100, h: 150 },
    ],
    lights: [
      { x: 230, y: 80, radius: 120, intensity: 0.9, flicker: 0.2 },
      { x: 540, y: 90, radius: 150, intensity: 1.0, flicker: 0.12 },
      { x: 910, y: 220, radius: 95, intensity: 0.78, flicker: 0.25 },
    ],
    enemies: [
      { x: 360, y: 400, speed: 76, behavior: 'wander' },
      { x: 710, y: 420, speed: 70, behavior: 'wander' },
      {
        x: 170,
        y: 420,
        speed: 65,
        behavior: 'patrol',
        patrol: [
          { x: 120, y: 420 },
          { x: 320, y: 420 },
          { x: 320, y: 500 },
          { x: 120, y: 500 },
        ],
      },
    ],
  },
];
