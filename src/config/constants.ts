export const GameConfig = Object.freeze({
  GRID_SIZE: 20,
  COLS: 20,
  ROWS: 20,
  FPS: 60,
  BASE_SPEED_MS: 130,
  LEVEL_UP_SCORES: [0, 10, 25, 45, 70, 100, 150],
  SPEED_LEVELS: [150, 130, 110, 95, 80, 65, 50],
  HARD_SPEED_LEVELS: [120, 100, 80, 65, 50, 40, 30],
  EASY_SPEED_LEVELS: [180, 160, 140, 120, 100, 80, 60],
  COLORS: {
    BACKGROUND: '#0a0a0a',
    GRID: '#111111',
    SNAKE_HEAD: '#00ff00',
    SNAKE_BODY: '#00cc00',
    SNAKE_TAIL: '#008800',
    FOOD: '#ff3333',
    PARTICLE: '#ffff00',
    TEXT: '#00ff00',
    UI_BG: 'rgba(0, 0, 0, 0.85)',
  } as const,
});

export type Direction = { x: number; y: number };
export type Point = { x: number; y: number };
export type GameState = 'menu' | 'playing' | 'paused' | 'gameover';
export type Difficulty = 'easy' | 'normal' | 'hard';
