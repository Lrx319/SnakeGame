import { Point, GameConfig } from '../config/constants';

export class Food {
  public position: Point = { x: 0, y: 0 };

  randomize(snakeSegments: Point[]) {
    let pos: Point;
    let attempts = 0;
    const maxAttempts = 1000;

    do {
      pos = {
        x: Math.floor(Math.random() * GameConfig.COLS),
        y: Math.floor(Math.random() * GameConfig.ROWS),
      };
      attempts++;
    } while (
      attempts < maxAttempts &&
      snakeSegments.some(seg => seg.x === pos.x && seg.y === pos.y)
    );

    this.position = pos;
  }
}
