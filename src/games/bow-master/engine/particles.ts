import type { Vector2 } from './physics';

export interface Particle {
  pos: Vector2;
  vel: Vector2;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

export function createHitParticles(origin: Vector2, count: number): Particle[] {
  const particles: Particle[] = [];
  const colors = ['#EF4444', '#F59E0B', '#10B981', '#3B82F6', '#FFFFFF'];
  
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = Math.random() * 300 + 100;
    
    particles.push({
      pos: { x: origin.x, y: origin.y },
      vel: { 
        x: Math.cos(angle) * speed, 
        y: Math.sin(angle) * speed 
      },
      life: 0,
      maxLife: Math.random() * 0.5 + 0.3,
      color: colors[Math.floor(Math.random() * colors.length)],
      size: Math.random() * 4 + 2
    });
  }
  
  return particles;
}

export function createTrailParticle(origin: Vector2): Particle {
  return {
    pos: { x: origin.x, y: origin.y },
    vel: { 
      x: (Math.random() - 0.5) * 20, 
      y: (Math.random() - 0.5) * 20 
    },
    life: 0,
    maxLife: Math.random() * 0.2 + 0.1,
    color: '#FFFFFF88', // Semi-transparent white
    size: Math.random() * 3 + 1
  };
}

export function updateParticles(particles: Particle[], dt: number): Particle[] {
  return particles.filter(p => {
    p.pos.x += p.vel.x * dt;
    p.pos.y += p.vel.y * dt;
    // Add a little gravity to particles
    p.vel.y += 200 * dt; 
    p.life += dt;
    return p.life < p.maxLife;
  });
}

export function drawParticles(ctx: CanvasRenderingContext2D, particles: Particle[]) {
  particles.forEach(p => {
    const alpha = 1 - (p.life / p.maxLife);
    ctx.globalAlpha = Math.max(0, alpha);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.pos.x, p.pos.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.globalAlpha = 1.0;
}
