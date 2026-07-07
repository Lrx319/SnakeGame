import { GameConfig } from '../config/constants';

export class Renderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private gridCanvas: HTMLCanvasElement | null = null;

  constructor(canvasId: string) {
    this.canvas = document.getElementById(canvasId) as HTMLCanvasElement;
    if (!this.canvas) {
      throw new Error('Canvas element not found');
    }
    const ctx = this.canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not get 2d context');
    }
    this.ctx = ctx;
    this.resize();
    this.createGridCache();
    window.addEventListener('resize', () => {
      this.resize();
      this.createGridCache();
    });
  }

  private resize() {
    const size = Math.min(window.innerWidth - 40, window.innerHeight - 200, 600);
    this.canvas.width = size;
    this.canvas.height = size;
  }

  private createGridCache() {
    this.gridCanvas = document.createElement('canvas');
    this.gridCanvas.width = this.canvas.width;
    this.gridCanvas.height = this.canvas.height;
    const gctx = this.gridCanvas.getContext('2d')!;
    gctx.fillStyle = GameConfig.COLORS.BACKGROUND;
    gctx.fillRect(0, 0, this.gridCanvas.width, this.gridCanvas.height);

    const cellW = this.gridCanvas.width / GameConfig.COLS;
    const cellH = this.gridCanvas.height / GameConfig.ROWS;

    gctx.strokeStyle = GameConfig.COLORS.GRID;
    gctx.lineWidth = 0.5;

    for (let i = 0; i <= GameConfig.COLS; i++) {
      gctx.beginPath();
      gctx.moveTo(i * cellW, 0);
      gctx.lineTo(i * cellW, this.gridCanvas.height);
      gctx.stroke();
    }

    for (let i = 0; i <= GameConfig.ROWS; i++) {
      gctx.beginPath();
      gctx.moveTo(0, i * cellH);
      gctx.lineTo(this.gridCanvas.width, i * cellH);
      gctx.stroke();
    }
  }

  clear() {
    if (this.gridCanvas) {
      this.ctx.drawImage(this.gridCanvas, 0, 0);
    } else {
      this.ctx.fillStyle = GameConfig.COLORS.BACKGROUND;
      this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    }
  }

  drawRect(x: number, y: number, w: number, h: number, color: string) {
    this.ctx.fillStyle = color;
    this.ctx.fillRect(x, y, w, h);
  }

  drawCircle(x: number, y: number, radius: number, color: string) {
    this.ctx.fillStyle = color;
    this.ctx.beginPath();
    this.ctx.arc(x, y, radius, 0, Math.PI * 2);
    this.ctx.fill();
  }

  drawGlowCircle(x: number, y: number, radius: number, color: string, blur: number) {
    this.ctx.shadowColor = color;
    this.ctx.shadowBlur = blur;
    this.ctx.fillStyle = color;
    this.ctx.beginPath();
    this.ctx.arc(x, y, radius, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.shadowBlur = 0;
  }

  drawText(text: string, x: number, y: number, color: string, size = 16) {
    this.ctx.fillStyle = color;
    this.ctx.font = `${size}px "Courier New", monospace`;
    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'middle';
    this.ctx.fillText(text, x, y);
  }

  getCanvas(): HTMLCanvasElement {
    return this.canvas;
  }

  getContext(): CanvasRenderingContext2D {
    return this.ctx;
  }

  getWidth(): number {
    return this.canvas.width;
  }

  getHeight(): number {
    return this.canvas.height;
  }
}
