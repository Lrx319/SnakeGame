import { Direction } from '../config/constants';

export class InputSystem {
  private directionQueue: Direction[] = [];
  private maxQueue = 2;
  private onPause?: () => void;

  setPauseHandler(callback: () => void) {
    this.onPause = callback;
  }

  register() {
    window.addEventListener('keydown', (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();

      if (key === 'p' || key === 'escape') {
        this.onPause?.();
        e.preventDefault();
        return;
      }

      const dirMap: Record<string, Direction> = {
        arrowup: { x: 0, y: -1 },
        w: { x: 0, y: -1 },
        arrowdown: { x: 0, y: 1 },
        s: { x: 0, y: 1 },
        arrowleft: { x: -1, y: 0 },
        a: { x: -1, y: 0 },
        arrowright: { x: 1, y: 0 },
        d: { x: 1, y: 0 },
      };

      if (dirMap[key]) {
        this.enqueueDirection(dirMap[key]);
        e.preventDefault();
      }
    });
  }

  enqueueDirection(dir: Direction) {
    if (this.directionQueue.length < this.maxQueue) {
      this.directionQueue.push(dir);
    }
  }

  consumeDirection(currentDir: Direction): Direction {
    if (this.directionQueue.length > 0) {
      const next = this.directionQueue.shift()!;
      const opposite = next.x === -currentDir.x && next.y === -currentDir.y;
      if (!opposite) {
        return next;
      }
    }
    return currentDir;
  }
}
