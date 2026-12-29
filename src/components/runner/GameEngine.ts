export interface GameConfig {
  theme: string;
  character: string; // Emoji
  playMode: 'horizontal' | 'vertical';
  babyMode: boolean;
  onScoreUpdate: (score: number) => void;
  onCoinCollect: () => void;
  onGameOver: () => void;
  onJump: () => void;
}

export class RunnerEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private config: GameConfig;
  
  private animationId: number = 0;
  private isRunning: boolean = false;
  
  // Game metrics
  private score: number = 0;
  private speed: number = 5;
  private distance: number = 0;
  
  // Player state
  private player = {
    x: 50,
    y: 0,
    size: 40,
    vy: 0,
    gravity: 0.6,
    jumpStrength: -12,
    isJumping: false,
    lane: 0, // 0: Left, 1: Right (for vertical mode)
  };
  
  // Ground
  private groundY: number = 0;
  
  // Entities
  private obstacles: { x: number, y: number, width: number, height: number, type: string }[] = [];
  private coins: { x: number, y: number, size: number, collected: boolean }[] = [];
  
  // Background/Theme elements
  private bgOffset: number = 0;
  private clouds: { x: number, y: number, speed: number, size: number, isRight?: boolean }[] = [];
  
  private frames: number = 0;

  constructor(canvas: HTMLCanvasElement, config: GameConfig) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
    this.config = config;
    
    this.resize();
    window.addEventListener('resize', this.resize);
    
    // Init background decorations (clouds/trees/stars)
    for (let i = 0; i < 8; i++) {
      this.clouds.push({
        x: Math.random() * this.canvas.width,
        y: Math.random() * (this.config.playMode === 'horizontal' ? (this.canvas.height / 2) : this.canvas.height),
        speed: 0.5 + Math.random() * 1.5,
        size: 30 + Math.random() * 40,
        isRight: Math.random() > 0.5
      });
    }
  }

  private resize = () => {
    this.canvas.width = this.canvas.clientWidth;
    this.canvas.height = this.canvas.clientHeight;
    this.groundY = this.canvas.height - 80;
    
    if (this.config.playMode === 'horizontal') {
      if (this.player.y === 0 || this.player.y > this.groundY - this.player.size) {
        this.player.y = this.groundY - this.player.size;
      }
    } else {
      this.player.y = this.canvas.height - 120;
      this.player.x = this.getLaneX(this.player.lane) - this.player.size / 2;
    }
  };

  private getLaneX(lane: number) {
    const roadWidth = this.canvas.width * 0.6; // middle 60% of screen is road
    const roadStartX = this.canvas.width * 0.2;
    const laneWidth = roadWidth / 3;
    return roadStartX + laneWidth * lane + laneWidth / 2;
  }

  public start() {
    if (this.isRunning) return;
    this.isRunning = true;
    this.score = 0;
    this.speed = 5;
    this.distance = 0;
    this.obstacles = [];
    this.coins = [];
    this.frames = 0;
    
    if (this.config.playMode === 'horizontal') {
      this.player.x = 50;
      this.player.y = this.groundY - this.player.size;
      this.player.vy = 0;
      this.player.isJumping = false;
    } else {
      this.player.lane = 1; // Middle lane
      this.player.y = this.canvas.height - 120;
      this.player.x = this.getLaneX(this.player.lane) - this.player.size / 2;
    }
    
    this.config.onScoreUpdate(0);
    this.loop();
  }

  public stop() {
    this.isRunning = false;
    cancelAnimationFrame(this.animationId);
  }

  public destroy() {
    this.stop();
    window.removeEventListener('resize', this.resize);
  }

  public jump(direction?: 'left' | 'right') {
    if (this.config.playMode === 'horizontal') {
      if (!this.player.isJumping) {
        this.player.vy = this.player.jumpStrength;
        this.player.isJumping = true;
        this.config.onJump();
      }
    } else {
      // In vertical mode, jump means switch lane
      if (direction === 'left' && this.player.lane > 0) {
        this.player.lane--;
        this.config.onJump();
      } else if (direction === 'right' && this.player.lane < 2) {
        this.player.lane++;
        this.config.onJump();
      }
    }
  }

  private loop = () => {
    if (!this.isRunning) return;
    this.update();
    this.draw();
    this.animationId = requestAnimationFrame(this.loop);
  };

  private update() {
    this.frames++;
    this.distance += this.speed / 10;
    this.bgOffset += this.speed * 0.5;
    
    if (this.frames % 600 === 0) {
      this.speed += 0.5;
    }

    if (this.config.playMode === 'horizontal') {
      this.player.y += this.player.vy;
      this.player.vy += this.player.gravity;
      
      if (this.player.y >= this.groundY - this.player.size) {
        this.player.y = this.groundY - this.player.size;
        this.player.vy = 0;
        this.player.isJumping = false;
      }
    } else {
      // Smooth lane switching
      const targetX = this.getLaneX(this.player.lane) - this.player.size / 2;
      this.player.x += (targetX - this.player.x) * 0.2;
    }

    // Spawn Obstacles
    if (this.frames % Math.floor(Math.random() * 60 + 80) === 0) {
      const type = this.config.theme === 'jungle' ? (Math.random() > 0.5 ? '🌳' : '🪨') : (Math.random() > 0.5 ? '🛸' : '☄️');
      const height = 40 + Math.random() * 30;
      
      if (this.config.playMode === 'horizontal') {
        const lastObs = this.obstacles[this.obstacles.length - 1];
        if (!lastObs || this.canvas.width - lastObs.x > 300) {
          this.obstacles.push({
            x: this.canvas.width,
            y: this.groundY - height,
            width: 30,
            height: height,
            type
          });
        }
      } else {
        const lane = Math.floor(Math.random() * 3);
        this.obstacles.push({
          x: this.getLaneX(lane) - 15, // center obstacle in lane
          y: -height - 50, // spawn off top
          width: 30,
          height: height,
          type
        });
      }
    }

    // Spawn Coins
    if (this.frames % Math.floor(Math.random() * 100 + 50) === 0) {
      if (this.config.playMode === 'horizontal') {
        const pattern = Math.random();
        if (pattern > 0.7) {
          for (let i = 0; i < 3; i++) {
            this.coins.push({
              x: this.canvas.width + i * 50,
              y: this.groundY - 100 - Math.sin(i * Math.PI/2) * 50,
              size: 25,
              collected: false
            });
          }
        } else {
          this.coins.push({
            x: this.canvas.width,
            y: this.groundY - 40 - Math.random() * 100,
            size: 25,
            collected: false
          });
        }
      } else {
        // Vertical coin spawning
        const lane = Math.floor(Math.random() * 3);
        for (let i = 0; i < 3; i++) {
          this.coins.push({
            x: this.getLaneX(lane) - 12.5, // center coin
            y: -100 - (i * 40), // line of 3 coins
            size: 25,
            collected: false
          });
        }
      }
    }

    // Move & Collide Obstacles
    for (let i = this.obstacles.length - 1; i >= 0; i--) {
      const obs = this.obstacles[i];
      if (this.config.playMode === 'horizontal') {
        obs.x -= this.speed;
      } else {
        obs.y += this.speed;
      }
      
      const hitBoxShrink = 10;
      if (
        !this.config.babyMode &&
        this.player.x + hitBoxShrink < obs.x + obs.width &&
        this.player.x + this.player.size - hitBoxShrink > obs.x &&
        this.player.y + hitBoxShrink < obs.y + obs.height &&
        this.player.y + this.player.size - hitBoxShrink > obs.y
      ) {
        this.gameOver();
        return;
      }
      
      if (this.config.playMode === 'horizontal' && obs.x + obs.width < 0) {
        this.obstacles.splice(i, 1);
        this.score += 10;
        this.config.onScoreUpdate(this.score);
      } else if (this.config.playMode === 'vertical' && obs.y > this.canvas.height) {
        this.obstacles.splice(i, 1);
        this.score += 10;
        this.config.onScoreUpdate(this.score);
      }
    }

    // Move & Collect Coins
    for (let i = this.coins.length - 1; i >= 0; i--) {
      const coin = this.coins[i];
      if (coin.collected) continue;
      
      if (this.config.playMode === 'horizontal') {
        coin.x -= this.speed;
      } else {
        coin.y += this.speed;
      }
      
      const hitBoxShrink = 5;
      if (
        this.player.x + hitBoxShrink < coin.x + coin.size &&
        this.player.x + this.player.size - hitBoxShrink > coin.x &&
        this.player.y + hitBoxShrink < coin.y + coin.size &&
        this.player.y + this.player.size - hitBoxShrink > coin.y
      ) {
        coin.collected = true;
        this.score += 5;
        this.config.onScoreUpdate(this.score);
        this.config.onCoinCollect();
      }
      
      if (this.config.playMode === 'horizontal' && (coin.x + coin.size < 0 || coin.collected)) {
        this.coins.splice(i, 1);
      } else if (this.config.playMode === 'vertical' && (coin.y > this.canvas.height || coin.collected)) {
        this.coins.splice(i, 1);
      }
    }
    
    // Update background decorations
    this.clouds.forEach(c => {
      if (this.config.playMode === 'horizontal') {
        c.x -= c.speed;
        if (c.x + c.size * 2 < 0) {
          c.x = this.canvas.width;
          c.y = Math.random() * (this.canvas.height / 2);
        }
      } else {
        c.y += c.speed;
        if (c.y > this.canvas.height) {
          c.y = -c.size * 2;
          // In vertical mode, keep decorations on the edges
          c.x = c.isRight 
            ? (this.canvas.width * 0.8 + Math.random() * this.canvas.width * 0.2) 
            : (Math.random() * this.canvas.width * 0.2);
        }
      }
    });
  }

  private gameOver() {
    this.isRunning = false;
    this.config.onGameOver();
  }

  private draw() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    if (this.config.playMode === 'horizontal') {
      this.drawHorizontalBackground();
    } else {
      this.drawVerticalBackground();
    }

    // Draw Obstacles
    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'bottom';
    this.obstacles.forEach(obs => {
      this.ctx.font = `${obs.height}px Arial`;
      this.ctx.fillText(obs.type, obs.x + obs.width/2, obs.y + obs.height + 5);
    });

    // Draw Coins
    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'middle';
    this.coins.forEach(coin => {
      this.ctx.font = `${coin.size}px Arial`;
      this.ctx.fillText(this.config.theme === 'space' ? '💎' : '🪙', coin.x + coin.size/2, coin.y + coin.size/2);
    });

    // Draw Player
    this.ctx.font = `${this.player.size}px Arial`;
    this.ctx.textAlign = 'left';
    this.ctx.textBaseline = 'top';
    
    let yOffset = 0;
    if (!this.player.isJumping && this.isRunning) {
      yOffset = Math.sin(this.frames * 0.4) * 3;
    }
    
    this.ctx.fillText(this.config.character, this.player.x, this.player.y + yOffset);
  }

  private drawHorizontalBackground() {
    if (this.config.theme === 'jungle') {
      this.ctx.fillStyle = '#87CEEB';
      this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
      
      this.ctx.font = '40px Arial';
      this.ctx.textAlign = 'center';
      this.ctx.textBaseline = 'middle';
      this.clouds.forEach(c => {
        this.ctx.font = `${c.size}px Arial`;
        this.ctx.fillText('☁️', c.x, c.y);
      });
      
      this.ctx.fillStyle = '#8B4513';
      this.ctx.fillRect(0, this.groundY, this.canvas.width, this.canvas.height - this.groundY);
      this.ctx.fillStyle = '#228B22';
      this.ctx.fillRect(0, this.groundY, this.canvas.width, 20);
    } else if (this.config.theme === 'industrial') {
      this.ctx.fillStyle = '#4B5563';
      this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
      
      this.ctx.fillStyle = '#374151';
      this.clouds.forEach(c => {
        this.ctx.fillRect(c.x, c.y, c.size, c.size / 2);
      });
      
      this.ctx.fillStyle = '#1F2937'; 
      this.ctx.fillRect(0, this.groundY, this.canvas.width, this.canvas.height - this.groundY);
      this.ctx.fillStyle = '#9CA3AF'; 
      this.ctx.fillRect(0, this.groundY, this.canvas.width, 10);
    } else if (this.config.theme === 'flowerpark') {
      this.ctx.fillStyle = '#FBCFE8';
      this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
      
      this.ctx.font = '40px Arial';
      this.ctx.textAlign = 'center';
      this.ctx.textBaseline = 'middle';
      this.clouds.forEach(c => {
        this.ctx.font = `${c.size}px Arial`;
        this.ctx.fillText('🌸', c.x, c.y);
      });
      
      this.ctx.fillStyle = '#A3E635';
      this.ctx.fillRect(0, this.groundY, this.canvas.width, this.canvas.height - this.groundY);
      this.ctx.fillStyle = '#84CC16';
      this.ctx.fillRect(0, this.groundY, this.canvas.width, 20);
    } else if (this.config.theme === 'heaven') {
      this.ctx.fillStyle = '#BAE6FD';
      this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
      
      this.ctx.font = '40px Arial';
      this.ctx.textAlign = 'center';
      this.ctx.textBaseline = 'middle';
      this.clouds.forEach(c => {
        this.ctx.font = `${c.size}px Arial`;
        this.ctx.fillText('☁️', c.x, c.y);
      });
      
      this.ctx.fillStyle = '#FDE047'; // Gold road
      this.ctx.fillRect(0, this.groundY, this.canvas.width, this.canvas.height - this.groundY);
      this.ctx.fillStyle = '#FACC15';
      this.ctx.fillRect(0, this.groundY, this.canvas.width, 20);
    } else if (this.config.theme === 'hell') {
      this.ctx.fillStyle = '#450a0a';
      this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
      
      this.ctx.font = '40px Arial';
      this.ctx.textAlign = 'center';
      this.ctx.textBaseline = 'middle';
      this.clouds.forEach(c => {
        this.ctx.font = `${c.size}px Arial`;
        this.ctx.fillText('🔥', c.x, c.y);
      });
      
      this.ctx.fillStyle = '#7f1d1d';
      this.ctx.fillRect(0, this.groundY, this.canvas.width, this.canvas.height - this.groundY);
      this.ctx.fillStyle = '#991b1b';
      this.ctx.fillRect(0, this.groundY, this.canvas.width, 20);
    } else {
      this.ctx.fillStyle = '#0B0B2A';
      this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
      
      this.ctx.fillStyle = '#FFF';
      this.clouds.forEach(c => {
        this.ctx.beginPath();
        this.ctx.arc(c.x, c.y, c.size / 15, 0, Math.PI * 2);
        this.ctx.fill();
      });
      
      this.ctx.fillStyle = '#444'; 
      this.ctx.fillRect(0, this.groundY, this.canvas.width, this.canvas.height - this.groundY);
      this.ctx.fillStyle = '#666'; 
      this.ctx.fillRect(0, this.groundY, this.canvas.width, 10);
    }
  }

  private drawVerticalBackground() {
    const roadStartX = this.canvas.width * 0.2;
    const roadWidth = this.canvas.width * 0.6;
    
    if (this.config.theme === 'jungle') {
      // Grass background
      this.ctx.fillStyle = '#228B22';
      this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
      
      // Dirt road
      this.ctx.fillStyle = '#8B4513';
      this.ctx.fillRect(roadStartX, 0, roadWidth, this.canvas.height);
      
      // Draw road borders
      this.ctx.fillStyle = '#654321';
      this.ctx.fillRect(roadStartX - 5, 0, 5, this.canvas.height);
      this.ctx.fillRect(roadStartX + roadWidth, 0, 5, this.canvas.height);

      // Trees on sides
      this.ctx.textAlign = 'center';
      this.ctx.textBaseline = 'middle';
      this.clouds.forEach(c => {
        this.ctx.font = `${c.size}px Arial`;
        this.ctx.fillText('🌲', c.x, c.y);
      });
    } else if (this.config.theme === 'industrial') {
      // Factory background
      this.ctx.fillStyle = '#4B5563';
      this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
      
      // Metal road
      this.ctx.fillStyle = '#9CA3AF';
      this.ctx.fillRect(roadStartX, 0, roadWidth, this.canvas.height);
      
      // Draw road borders
      this.ctx.fillStyle = '#374151';
      this.ctx.fillRect(roadStartX - 5, 0, 5, this.canvas.height);
      this.ctx.fillRect(roadStartX + roadWidth, 0, 5, this.canvas.height);

      // Crates on sides
      this.ctx.textAlign = 'center';
      this.ctx.textBaseline = 'middle';
      this.clouds.forEach((c, i) => {
        this.ctx.font = '40px Arial';
        const sideX = i % 2 === 0 ? roadStartX - 30 : roadStartX + roadWidth + 30;
        this.ctx.fillText('📦', sideX, (c.y + this.bgOffset) % this.canvas.height);
      });
    } else if (this.config.theme === 'flowerpark') {
      // Park background
      this.ctx.fillStyle = '#FBCFE8';
      this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
      
      // Grass road
      this.ctx.fillStyle = '#A3E635';
      this.ctx.fillRect(roadStartX, 0, roadWidth, this.canvas.height);
      
      // Draw road borders
      this.ctx.fillStyle = '#84CC16';
      this.ctx.fillRect(roadStartX - 5, 0, 5, this.canvas.height);
      this.ctx.fillRect(roadStartX + roadWidth, 0, 5, this.canvas.height);

      // Flowers on sides
      this.ctx.textAlign = 'center';
      this.ctx.textBaseline = 'middle';
      this.clouds.forEach((c, i) => {
        this.ctx.font = '40px Arial';
        const sideX = i % 2 === 0 ? roadStartX - 30 : roadStartX + roadWidth + 30;
        this.ctx.fillText(i % 3 === 0 ? '🌷' : '🌻', sideX, (c.y + this.bgOffset) % this.canvas.height);
      });
    } else if (this.config.theme === 'heaven') {
      // Heaven background
      this.ctx.fillStyle = '#BAE6FD';
      this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
      
      // Gold road
      this.ctx.fillStyle = '#FDE047';
      this.ctx.fillRect(roadStartX, 0, roadWidth, this.canvas.height);
      
      // Draw road borders
      this.ctx.fillStyle = '#FACC15';
      this.ctx.fillRect(roadStartX - 5, 0, 5, this.canvas.height);
      this.ctx.fillRect(roadStartX + roadWidth, 0, 5, this.canvas.height);

      // Clouds/Angels on sides
      this.ctx.textAlign = 'center';
      this.ctx.textBaseline = 'middle';
      this.clouds.forEach((c, i) => {
        this.ctx.font = '40px Arial';
        const sideX = i % 2 === 0 ? roadStartX - 30 : roadStartX + roadWidth + 30;
        this.ctx.fillText(i % 3 === 0 ? '👼' : '☁️', sideX, (c.y + this.bgOffset) % this.canvas.height);
      });
    } else if (this.config.theme === 'hell') {
      // Hell background
      this.ctx.fillStyle = '#450a0a';
      this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
      
      // Magma road
      this.ctx.fillStyle = '#7f1d1d';
      this.ctx.fillRect(roadStartX, 0, roadWidth, this.canvas.height);
      
      // Draw road borders
      this.ctx.fillStyle = '#991b1b';
      this.ctx.fillRect(roadStartX - 5, 0, 5, this.canvas.height);
      this.ctx.fillRect(roadStartX + roadWidth, 0, 5, this.canvas.height);

      // Flames on sides
      this.ctx.textAlign = 'center';
      this.ctx.textBaseline = 'middle';
      this.clouds.forEach((c, i) => {
        this.ctx.font = '40px Arial';
        const sideX = i % 2 === 0 ? roadStartX - 30 : roadStartX + roadWidth + 30;
        this.ctx.fillText('🔥', sideX, (c.y + this.bgOffset) % this.canvas.height);
      });
    } else {
      // Space background
      this.ctx.fillStyle = '#0B0B2A';
      this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
      
      
      // Space track
      this.ctx.fillStyle = '#222';
      this.ctx.fillRect(roadStartX, 0, roadWidth, this.canvas.height);
      
      // Neon borders
      this.ctx.fillStyle = '#0FF';
      this.ctx.fillRect(roadStartX - 2, 0, 2, this.canvas.height);
      this.ctx.fillRect(roadStartX + roadWidth, 0, 2, this.canvas.height);
    }
    
    // Lane dividers (2 dashed lines)
    this.ctx.strokeStyle = this.config.theme === 'jungle' ? '#DAA520' : '#0FF';
    this.ctx.lineWidth = 4;
    this.ctx.setLineDash([20, 20]);
    this.ctx.lineDashOffset = -this.bgOffset;
    
    this.ctx.beginPath();
    this.ctx.moveTo(roadStartX + roadWidth / 3, 0);
    this.ctx.lineTo(roadStartX + roadWidth / 3, this.canvas.height);
    this.ctx.stroke();

    this.ctx.beginPath();
    this.ctx.moveTo(roadStartX + (roadWidth / 3) * 2, 0);
    this.ctx.lineTo(roadStartX + (roadWidth / 3) * 2, this.canvas.height);
    this.ctx.stroke();
    
    this.ctx.setLineDash([]); // Reset
  }
}
