export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
  type: 'circle' | 'star' | 'confetti';
  rotation: number;
  vr: number;
}

export class ParticleEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private particles: Particle[] = [];
  private animationId: number = 0;
  private activeEffect: string | null = null;
  private width: number;
  private height: number;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
    this.width = canvas.width;
    this.height = canvas.height;
    
    window.addEventListener('resize', this.handleResize);
  }

  private handleResize = () => {
    if (this.canvas.parentElement) {
      this.width = this.canvas.parentElement.clientWidth;
      this.height = this.canvas.parentElement.clientHeight;
      this.canvas.width = this.width;
      this.canvas.height = this.height;
    }
  };

  public setEffect(effect: string | null) {
    this.activeEffect = effect;
  }

  public emitMagicDust(x: number, y: number) {
    for (let i = 0; i < 30; i++) {
      this.particles.push({
        x, y,
        vx: (Math.random() - 0.5) * 10,
        vy: (Math.random() - 0.5) * 10,
        life: 0,
        maxLife: 60 + Math.random() * 40,
        color: `hsl(${Math.random() * 60 + 40}, 100%, 70%)`,
        size: Math.random() * 6 + 2,
        type: 'star',
        rotation: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.2
      });
    }
  }

  public emitConfetti() {
    for (let i = 0; i < 100; i++) {
      this.particles.push({
        x: this.width / 2 + (Math.random() - 0.5) * 100,
        y: this.height,
        vx: (Math.random() - 0.5) * 15,
        vy: -(Math.random() * 15 + 10),
        life: 0,
        maxLife: 200 + Math.random() * 100,
        color: `hsl(${Math.random() * 360}, 100%, 50%)`,
        size: Math.random() * 10 + 5,
        type: 'confetti',
        rotation: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.2
      });
    }
  }

  private update() {
    // Global effects generator
    if (this.activeEffect === 'rain' && Math.random() < 0.3) {
      this.particles.push({
        x: Math.random() * this.width,
        y: -10,
        vx: 2,
        vy: 15 + Math.random() * 5,
        life: 0,
        maxLife: 100,
        color: 'rgba(100, 150, 255, 0.6)',
        size: Math.random() * 3 + 2,
        type: 'circle',
        rotation: 0, vr: 0
      });
    } else if (this.activeEffect === 'snow' && Math.random() < 0.1) {
      this.particles.push({
        x: Math.random() * this.width,
        y: -10,
        vx: (Math.random() - 0.5) * 2,
        vy: 2 + Math.random() * 2,
        life: 0,
        maxLife: 300,
        color: 'rgba(255, 255, 255, 0.8)',
        size: Math.random() * 4 + 2,
        type: 'circle',
        rotation: 0, vr: 0
      });
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life++;
      p.x += p.vx;
      p.y += p.vy;
      p.rotation += p.vr;

      if (p.type === 'confetti') {
        p.vy += 0.5; // gravity
      }

      if (p.life >= p.maxLife || p.y > this.height + 50) {
        this.particles.splice(i, 1);
      }
    }
  }

  private draw() {
    this.ctx.clearRect(0, 0, this.width, this.height);
    
    for (const p of this.particles) {
      this.ctx.save();
      this.ctx.translate(p.x, p.y);
      this.ctx.rotate(p.rotation);
      
      this.ctx.globalAlpha = 1 - (p.life / p.maxLife);
      this.ctx.fillStyle = p.color;

      if (p.type === 'circle') {
        this.ctx.beginPath();
        this.ctx.arc(0, 0, p.size, 0, Math.PI * 2);
        this.ctx.fill();
      } else if (p.type === 'confetti') {
        this.ctx.fillRect(-p.size / 2, -p.size, p.size, p.size * 2);
      } else if (p.type === 'star') {
        this.drawStar(this.ctx, 0, 0, 5, p.size, p.size / 2);
      }
      
      this.ctx.restore();
    }
  }

  private drawStar(ctx: CanvasRenderingContext2D, cx: number, cy: number, spikes: number, outerRadius: number, innerRadius: number) {
    let rot = Math.PI / 2 * 3;
    let x = cx;
    let y = cy;
    let step = Math.PI / spikes;

    ctx.beginPath();
    ctx.moveTo(cx, cy - outerRadius);
    for (let i = 0; i < spikes; i++) {
      x = cx + Math.cos(rot) * outerRadius;
      y = cy + Math.sin(rot) * outerRadius;
      ctx.lineTo(x, y);
      rot += step;

      x = cx + Math.cos(rot) * innerRadius;
      y = cy + Math.sin(rot) * innerRadius;
      ctx.lineTo(x, y);
      rot += step;
    }
    ctx.lineTo(cx, cy - outerRadius);
    ctx.closePath();
    ctx.fill();
  }

  private loop = () => {
    this.update();
    this.draw();
    this.animationId = requestAnimationFrame(this.loop);
  };

  public start() {
    if (!this.animationId) {
      this.loop();
    }
  }

  public stop() {
    cancelAnimationFrame(this.animationId);
    this.animationId = 0;
    this.particles = [];
    this.ctx.clearRect(0, 0, this.width, this.height);
  }

  public destroy() {
    this.stop();
    window.removeEventListener('resize', this.handleResize);
  }
}
