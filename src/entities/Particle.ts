export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
}

export class ParticleSystem {
  private particles: Particle[] = [];

  emit(x: number, y: number, count = 12) {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.5;
      const speed = 1.5 + Math.random() * 3;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1,
        color: `hsl(${Math.random() * 60 + 100}, 100%, 50%)`,
      });
    }
  }

  update(): Particle[] {
    const alive: Particle[] = [];

    for (const p of this.particles) {
      p.x += p.vx;
      p.y += p.vy;
      p.life -= 0.03;
      if (p.life > 0) {
        alive.push(p);
      }
    }

    this.particles = alive;
    return this.particles;
  }

  clear() {
    this.particles = [];
  }
}
