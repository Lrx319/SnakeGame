import { Direction, Point } from '../config/constants';

export class Snake {
  public segments: Point[] = [];
  private _direction: Direction = { x: 1, y: 0 };
  private _shouldGrow = false;

  constructor(startX: number, startY: number) {
    this.reset(startX, startY);
  }

  reset(startX: number, startY: number) {
    this.segments = [
      { x: startX, y: startY },
      { x: startX - 1, y: startY },
      { x: startX - 2, y: startY },
    ];
    this._direction = { x: 1, y: 0 };
    this._shouldGrow = false;
  }

  setDirection(dir: Direction) {
    const opposite = dir.x === -this._direction.x && dir.y === -this._direction.y;
    if (!opposite) {
      this._direction = dir;
    }
  }

  update(): Point {
    const head = this.segments[0];
    const newHead: Point = {
      x: head.x + this._direction.x,
      y: head.y + this._direction.y,
    };

    this.segments.unshift(newHead);

    if (!this._shouldGrow) {
      this.segments.pop();
    } else {
      this._shouldGrow = false;
    }

    return newHead;
  }

  grow() {
    this._shouldGrow = true;
  }

  get head(): Point {
    return this.segments[0];
  }

  get length(): number {
    return this.segments.length;
  }

  get direction(): Direction {
    return this._direction;
  }

  contains(x: number, y: number): boolean {
    return this.segments.some(seg => seg.x === x && seg.y === y);
  }

  intersects(x: number, y: number, skipHead = false): boolean {
    return this.segments.some((seg, i) => !(skipHead && i === 0) && seg.x === x && seg.y === y);
  }
}
