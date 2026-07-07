import { GameConfig, GameState, Difficulty, Point } from '../config/constants';
import { Snake } from '../entities/Snake';
import { Food } from '../entities/Food';
import { ParticleSystem } from '../entities/Particle';
import { InputSystem } from '../systems/InputSystem';
import { Renderer } from '../systems/Renderer';

export class Game {
  private snake: Snake;
  private food: Food;
  private particles: ParticleSystem;
  private input: InputSystem;
  private renderer: Renderer;

  private state: GameState = 'menu';
  private score = 0;
  private highScore = 0;
  private difficulty: Difficulty = 'normal';

  private lastTick = 0;
  private tickInterval = GameConfig.SPEED_LEVELS[0];
  private levelIndex = 0;

  private uiElements!: Record<string, HTMLElement>;

  constructor() {
    this.snake = new Snake(Math.floor(GameConfig.COLS / 2), Math.floor(GameConfig.ROWS / 2));
    this.food = new Food();
    this.particles = new ParticleSystem();
    this.renderer = new Renderer('gameCanvas');
    this.input = new InputSystem();
    this.input.setPauseHandler(() => this.handleStateChange('paused'));
    this.input.register();

    this.highScore = parseInt(localStorage.getItem('snakeHighScoreV2') || '0', 10);
    this.cacheUI();
    this.bindUI();
    this.startLoop();
  }

  private cacheUI() {
    this.uiElements = {
      mainMenu: document.getElementById('mainMenu')!,
      pauseMenu: document.getElementById('pauseMenu')!,
      gameOverMenu: document.getElementById('gameOverMenu')!,
      startBtn: document.getElementById('startBtn')!,
      resumeBtn: document.getElementById('resumeBtn')!,
      restartFromPause: document.getElementById('restartFromPause')!,
      restartBtn: document.getElementById('restartBtn')!,
      menuBtn: document.getElementById('menuBtn')!,
      finalScoreText: document.getElementById('finalScoreText')!,
      difficultySelect: document.getElementById('difficultySelect')!,
    };
  }

  private bindUI() {
    this.uiElements.startBtn.addEventListener('click', () => this.startGame());
    this.uiElements.resumeBtn.addEventListener('click', () => this.resumeGame());
    this.uiElements.restartFromPause.addEventListener('click', () => this.startGame());
    this.uiElements.restartBtn.addEventListener('click', () => this.startGame());
    this.uiElements.menuBtn.addEventListener('click', () => this.showMenu());
    this.uiElements.difficultySelect.addEventListener('change', (e) => {
      this.difficulty = (e.target as HTMLSelectElement).value as Difficulty;
    });
  }

  private startLoop() {
    const loop = (time: number) => {
      this.update(time);
      this.render();
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  private update(time: number) {
    if (this.state !== 'playing') return;

    if (time - this.lastTick >= this.tickInterval) {
      this.lastTick = time;
      this.gameTick();
    }
  }

  private gameTick() {
    const nextDir = this.input.consumeDirection(this.snake.direction);
    this.snake.setDirection(nextDir);

    const newHead = this.snake.update();

    if (
      newHead.x < 0 ||
      newHead.x >= GameConfig.COLS ||
      newHead.y < 0 ||
      newHead.y >= GameConfig.ROWS ||
      this.snake.intersects(newHead.x, newHead.y, true)
    ) {
      this.endGame();
      return;
    }

    if (newHead.x === this.food.position.x && newHead.y === this.food.position.y) {
      this.score++;
      this.emmitParticles(newHead);
      this.snake.grow();
      this.food.randomize(this.snake.segments);
      this.updateDifficulty();
      this.updateHighScore();
    }
  }

  private updateDifficulty() {
    const speeds =
      this.difficulty === 'easy'
        ? GameConfig.EASY_SPEED_LEVELS
        : this.difficulty === 'hard'
        ? GameConfig.HARD_SPEED_LEVELS
        : GameConfig.SPEED_LEVELS;

    let newLevel = 0;
    for (let i = speeds.length - 1; i >= 0; i--) {
      if (this.score >= GameConfig.LEVEL_UP_SCORES[i] || i === 0) {
        newLevel = i;
        break;
      }
    }

    if (newLevel !== this.levelIndex) {
      this.levelIndex = newLevel;
      this.tickInterval = speeds[newLevel];
    }
  }

  private emmitParticles(head: Point) {
    const cellW = this.renderer.getWidth() / GameConfig.COLS;
    const cellH = this.renderer.getHeight() / GameConfig.ROWS;
    const cx = head.x * cellW + cellW / 2;
    const cy = head.y * cellH + cellH / 2;
    this.particles.emit(cx, cy);
  }

  private render() {
    const width = this.renderer.getWidth();
    const height = this.renderer.getHeight();
    const cellW = width / GameConfig.COLS;
    const cellH = height / GameConfig.ROWS;

    this.renderer.clear();

    if (this.state === 'menu') {
      this.renderMenu(width, height);
      return;
    }

    this.drawSnake(cellW, cellH);
    this.drawFood(cellW, cellH);
    this.drawParticles();
    this.drawHUD(width);
  }

  private drawSnake(cellW: number, cellH: number) {
    const len = this.snake.length;
    this.snake.segments.forEach((seg, i) => {
      const ratio = i / len;
      const g = 255 - Math.floor(ratio * 120);
      const r = Math.floor(ratio * 80);
      const color = i === 0 ? GameConfig.COLORS.SNAKE_HEAD : `rgb(${r}, ${g}, ${Math.floor(r * 0.3)})`;

      const x = seg.x * cellW + 1;
      const y = seg.y * cellH + 1;
      const w = cellW - 2;
      const h = cellH - 2;

      if (i === 0) {
        this.renderer.drawGlowCircle(
          x + w / 2,
          y + h / 2,
          Math.min(w, h) / 2 - 1,
          color,
          12
        );
        this.drawEyes(seg, cellW, cellH);
      } else {
        this.renderer.drawRect(x, y, w, h, color);
      }
    });
  }

  private drawEyes(head: Point, cellW: number, cellH: number) {
    const eyeSize = Math.min(cellW, cellH) / 5;
    const margin = Math.min(cellW, cellH) * 0.25;
    const ctx = this.renderer.getContext();
    ctx.fillStyle = '#000';

    const positions: { x: number; y: number }[] = [];

    if (this.snake.head.x > 0) {
      positions.push({ x: head.x * cellW + margin, y: head.y * cellH + margin });
      positions.push({ x: head.x * cellW + margin, y: head.y * cellH + cellH - margin - eyeSize });
    } else if (this.snake.head.x < 0) {
      positions.push({ x: head.x * cellW + cellW - margin - eyeSize, y: head.y * cellH + margin });
      positions.push({ x: head.x * cellW + cellW - margin - eyeSize, y: head.y * cellH + cellH - margin - eyeSize });
    }

    if (this.snake.head.y > 0) {
      if (positions.length === 0) {
        positions.push({ x: head.x * cellW + margin, y: head.y * cellH + margin });
        positions.push({ x: head.x * cellW + cellW - margin - eyeSize, y: head.y * cellH + margin });
      }
    } else if (this.snake.head.y < 0) {
      if (positions.length === 0) {
        positions.push({ x: head.x * cellW + margin, y: head.y * cellH + cellH - margin - eyeSize });
        positions.push({ x: head.x * cellW + cellW - margin - eyeSize, y: head.y * cellH + cellH - margin - eyeSize });
      }
    }

    positions.forEach(pos => {
      ctx.fillRect(pos.x, pos.y, eyeSize, eyeSize);
    });
  }

  private drawFood(cellW: number, cellH: number) {
    const cx = this.food.position.x * cellW + cellW / 2;
    const cy = this.food.position.y * cellH + cellH / 2;
    const radius = Math.min(cellW, cellH) / 2 - 2;
    const pulse = Math.sin(Date.now() / 150) * 1.5;
    this.renderer.drawGlowCircle(cx, cy, radius, GameConfig.COLORS.FOOD, 10);
    this.renderer.drawCircle(cx, cy, radius + pulse, 'rgba(255, 51, 51, 0.2)');
  }

  private drawParticles() {
    const particles = this.particles.update();
    const ctx = this.renderer.getContext();
    for (const p of particles) {
      ctx.globalAlpha = p.life;
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - 2, p.y - 2, 4, 4);
    }
    ctx.globalAlpha = 1;
  }

  private drawHUD(width: number) {
    const y = 24;
    this.renderer.drawText(`Score: ${this.score}`, width / 2 - 80, y, '#00ff00', 14);
    this.renderer.drawText(`Best: ${this.highScore}`, width / 2 + 80, y, '#00ffff', 14);
  }

  private renderMenu(width: number, height: number) {
    this.renderer.drawText('SNAKE', width / 2, height / 2 - 80, GameConfig.COLORS.TEXT, 48);
    this.renderer.drawText('v2.0 TypeScript', width / 2, height / 2 - 40, '#00ffff', 14);
  }

  private handleStateChange(newState: GameState) {
    if (newState === 'paused') {
      if (this.state === 'playing') {
        this.state = 'paused';
        this.showScreen('pauseMenu');
      } else if (this.state === 'paused') {
        this.state = 'playing';
        this.hideAllScreens();
      }
    }
  }

  private startGame() {
    this.snake.reset(Math.floor(GameConfig.COLS / 2), Math.floor(GameConfig.ROWS / 2));
    this.food.randomize(this.snake.segments);
    this.particles.clear();
    this.score = 0;
    this.levelIndex = 0;
    this.tickInterval =
      this.difficulty === 'easy'
        ? GameConfig.EASY_SPEED_LEVELS[0]
        : this.difficulty === 'hard'
        ? GameConfig.HARD_SPEED_LEVELS[0]
        : GameConfig.SPEED_LEVELS[0];
    this.state = 'playing';
    this.hideAllScreens();
  }

  private resumeGame() {
    this.state = 'playing';
    this.hideAllScreens();
  }

  private endGame() {
    this.state = 'gameover';
    this.updateHighScore();
    this.uiElements.finalScoreText.textContent = `得分：${this.score}`;
    this.showScreen('gameOverMenu');
  }

  private showMenu() {
    this.state = 'menu';
    this.showScreen('mainMenu');
  }

  private updateHighScore() {
    if (this.score > this.highScore) {
      this.highScore = this.score;
      localStorage.setItem('snakeHighScoreV2', this.highScore.toString());
    }
  }

  private showScreen(id: string) {
    this.hideAllScreens();
    document.getElementById(id)?.classList.add('active');
  }

  private hideAllScreens() {
    document.querySelectorAll('.screen').forEach(el => el.classList.remove('active'));
  }
}
