// Starforge Survey — Voyage of the Kestrel - Particle System

import { RNG } from './random.js';

const rng = new RNG(1337);

export class ParticleSystem {
  constructor() {
    this.particles = [];
  }

  emitThrust(x, y, angle, speed) {
    // Emit exhaust particles behind the ship
    const backAngle = angle + Math.PI + (rng.next() - 0.5) * 0.5;
    const pSpeed = 2 + rng.next() * 4;
    this.particles.push({
      x: x - Math.cos(angle) * 16,
      y: y - Math.sin(angle) * 16,
      vx: Math.cos(backAngle) * pSpeed,
      vy: Math.sin(backAngle) * pSpeed,
      life: 1.0,
      decay: 0.03 + rng.next() * 0.04,
      size: 2 + rng.next() * 3,
      color: rng.next() > 0.5 ? '#00ffff' : '#ffaa33',
      type: 'exhaust'
    });
  }

  emitScanRing(x, y, radius, color = '#00ffff') {
    this.particles.push({
      x,
      y,
      radius: radius * 0.2,
      maxRadius: radius,
      life: 1.0,
      decay: 0.02,
      color,
      type: 'ring'
    });
  }

  emitImpactSparks(x, y) {
    for (let i = 0; i < 12; i++) {
      const angle = rng.next() * Math.PI * 2;
      const speed = 1 + rng.next() * 5;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1.0,
        decay: 0.05 + rng.next() * 0.05,
        size: 1.5 + rng.next() * 2,
        color: '#ffcc00',
        type: 'spark'
      });
    }
  }

  update() {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.life -= p.decay;

      if (p.type === 'ring') {
        p.radius += (p.maxRadius - p.radius) * 0.1;
      }

      if (p.life <= 0) {
        this.particles.splice(i, 1);
      }
    }
  }

  draw(ctx) {
    for (const p of this.particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life);
      if (p.type === 'ring') {
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }
}
