import { BOARD_CELLS } from '../constants/config';
import type { LudoTheme } from '../constants/themes';
import type { GameState, Token } from '../types';

export class Renderer {
  private ctx: CanvasRenderingContext2D;
  private canvasSize: number;
  private cellSize: number;
  private offsetX: number;
  private offsetY: number;
  private theme: LudoTheme;

  constructor(ctx: CanvasRenderingContext2D, width: number, height: number, theme: LudoTheme) {
    this.ctx = ctx;
    // On portrait mobile width < height — use width for board size so it fills horizontally
    // Leave ~130px top (HUD + player names) and ~90px bottom (player names)
    const topReserved = 130;
    const bottomReserved = 90;
    const availableHeight = height - topReserved - bottomReserved;
    this.canvasSize = Math.min(width * 0.98, availableHeight);
    this.cellSize = this.canvasSize / BOARD_CELLS;
    this.offsetX = (width - this.canvasSize) / 2;
    // Push board down to sit below HUD area, centered in the remaining space
    this.offsetY = topReserved + (availableHeight - this.canvasSize) / 2;
    this.theme = theme;
  }

  public render(state: GameState, movableTokens: Token[], bestToken?: Token | null) {
    this.ctx.clearRect(0, 0, this.ctx.canvas.width, this.ctx.canvas.height);

    this.ctx.save();
    this.ctx.translate(this.offsetX, this.offsetY);

    this.drawBoardBackground();
    this.drawBases(state);
    this.drawPaths();
    this.drawHome();
    
    // Draw outer board border over everything
    this.ctx.strokeStyle = '#000000';
    this.ctx.lineWidth = 4;
    this.ctx.strokeRect(2, 2, this.canvasSize - 4, this.canvasSize - 4);

    
    // Draw state
    if (state.players.length > 0) {
      this.drawTokens(state, movableTokens, bestToken);
      this.drawDice(state);
    }

    this.ctx.restore();
  }

  private drawTokens(state: GameState, movableTokens: Token[], bestToken?: Token | null) {
    const time = performance.now();
    state.players.forEach(p => {
      p.tokens.forEach(t => {
        const cx = t.visualX * this.cellSize + (this.cellSize / 2);
        const cy = t.visualY * this.cellSize + (this.cellSize / 2);
        const isMovable = movableTokens.some(mt => mt.id === t.id);

        if (isMovable) {
          const pulse = Math.sin(time / 200) * 0.05; 
          const radius = this.cellSize * 0.55 + pulse * this.cellSize;

          this.ctx.save();
          this.ctx.translate(cx, cy);
          this.ctx.rotate(time / 500); // Rotate outer ring

          // Outer glowing dashed ring (Player Color or Amber)
          this.ctx.beginPath();
          this.ctx.arc(0, 0, radius, 0, Math.PI * 2);
          this.ctx.lineWidth = 4;
          this.ctx.setLineDash([15, 10]);
          
          if (bestToken && bestToken.id === t.id) {
            this.ctx.strokeStyle = '#eab308'; // Amber
            this.ctx.shadowColor = '#eab308';
            this.ctx.shadowBlur = 15;
          } else {
            this.ctx.strokeStyle = this.theme[t.color].base;
            this.ctx.shadowColor = '#ffffff';
            this.ctx.shadowBlur = 10;
          }
          this.ctx.stroke();

          // Inner white dashed ring rotating opposite way (creates the 2-color mix effect)
          this.ctx.rotate(-time / 250); 
          this.ctx.beginPath();
          this.ctx.arc(0, 0, radius - 4, 0, Math.PI * 2);
          this.ctx.strokeStyle = '#ffffff';
          this.ctx.setLineDash([10, 15]);
          this.ctx.lineWidth = 2;
          this.ctx.stroke();

          this.ctx.restore();
        }

        // Token body
        this.ctx.save();
        this.ctx.translate(cx, cy);

        // Gentle scale pulse for movable tokens
        if (isMovable) {
          const scale = 1 + Math.sin(time / 150) * 0.08;
          this.ctx.scale(scale, scale);
        }

        if (t.emoji) {
          // Draw emoji token
          const fontSize = this.cellSize * 0.65;
          this.ctx.font = `${fontSize}px serif`;
          this.ctx.textAlign = 'center';
          this.ctx.textBaseline = 'middle';
          this.ctx.fillText(t.emoji, 0, 0);
        } else {
          // Draw classic circle token
          this.ctx.beginPath();
          this.ctx.arc(0, 0, this.cellSize * 0.4, 0, Math.PI * 2);
          this.ctx.fillStyle = this.theme[t.color].dark;
          this.ctx.fill();

          this.ctx.beginPath();
          this.ctx.arc(0, 0, this.cellSize * 0.3, 0, Math.PI * 2);
          this.ctx.fillStyle = this.theme[t.color].base;
          this.ctx.fill();
          
          this.ctx.strokeStyle = '#ffffff';
          this.ctx.lineWidth = 2;
          this.ctx.stroke();
        }

        this.ctx.restore();
      });
    });
  }

  private drawDice(state: GameState) {
    // Draw dice in the center home area
    const cx = this.canvasSize / 2;
    const cy = this.canvasSize / 2;
    const size = this.cellSize * 2;
    
    this.ctx.save();
    
    // Tumbling animation logic
    let displayValue = state.diceValue;
    if (state.isRolling) {
      const t = performance.now();
      // Rapidly change faces
      displayValue = (Math.floor(t / 50) % 6) + 1;
      
      // Scale and rotate
      const scale = 1 + Math.abs(Math.sin(t / 60)) * 0.3; // Bounces between 1.0 and 1.3
      const angle = t / 50; // Fast continuous rotation
      
      this.ctx.translate(cx, cy);
      this.ctx.scale(scale, scale);
      this.ctx.rotate(angle);
      this.ctx.translate(-size/2, -size/2);
    } else {
      this.ctx.translate(cx - size/2, cy - size/2);
    }

    // Dice background
    this.ctx.fillStyle = this.theme[state.currentTurn].base;
    this.ctx.shadowColor = 'rgba(0,0,0,0.5)';
    this.ctx.shadowBlur = 10;
    this.ctx.shadowOffsetY = 5;
    
    this.ctx.beginPath();
    this.ctx.roundRect(0, 0, size, size, 12);
    this.ctx.fill();

    this.ctx.shadowColor = 'transparent';
    this.ctx.strokeStyle = 'white';
    this.ctx.lineWidth = 3;
    this.ctx.stroke();

    // Snake animation indicating it's time to roll
    if (!state.hasRolled && !state.isRolling && state.status === 'playing') {
      const t = performance.now();
      const perimeter = size * 4;
      const snakeLength = perimeter * 0.25;
      const gapLength = perimeter * 0.75;

      this.ctx.save();
      this.ctx.lineDashOffset = -(t / 3) % perimeter;
      this.ctx.setLineDash([snakeLength, gapLength]);
      this.ctx.lineJoin = 'round';
      this.ctx.lineCap = 'round';
      
      this.ctx.lineWidth = 8;
      this.ctx.strokeStyle = this.theme[state.currentTurn].base;
      this.ctx.shadowColor = this.theme[state.currentTurn].base;
      this.ctx.shadowBlur = 15;
      this.ctx.beginPath();
      this.ctx.roundRect(0, 0, size, size, 12);
      this.ctx.stroke();

      this.ctx.lineWidth = 3;
      this.ctx.strokeStyle = '#ffffff';
      this.ctx.shadowBlur = 8;
      this.ctx.stroke();
      this.ctx.restore();
    }

    // Draw dots based on value
    this.ctx.fillStyle = 'white';
    const r = size * 0.1;
    const c = size / 2;
    const q1 = size * 0.25;
    const q3 = size * 0.75;
    const v = displayValue;

    if (v === 1 || v === 3 || v === 5) this.drawDot(c, c, r); // Center
    if (v === 2 || v === 3 || v === 4 || v === 5 || v === 6) {
      this.drawDot(q1, q1, r); // Top Left
      this.drawDot(q3, q3, r); // Bottom Right
    }
    if (v === 4 || v === 5 || v === 6) {
      this.drawDot(q3, q1, r); // Top Right
      this.drawDot(q1, q3, r); // Bottom Left
    }
    if (v === 6) {
      this.drawDot(q1, c, r); // Middle Left
      this.drawDot(q3, c, r); // Middle Right
    }

    this.ctx.restore();
  }

  private drawDot(x: number, y: number, r: number) {
    this.ctx.beginPath();
    this.ctx.arc(x, y, r, 0, Math.PI * 2);
    this.ctx.fill();
  }

  // --- Previous unchanging board drawing methods below ---

  private drawBoardBackground() {
    this.ctx.fillStyle = this.theme.board;
    this.ctx.fillRect(0, 0, this.canvasSize, this.canvasSize);
  }

  private drawBases(state: GameState) {
    const baseSize = this.cellSize * 6;
    
    const bases = [
      { id: 'red', color: this.theme.red.base, x: 0, y: 0 },
      { id: 'green', color: this.theme.green.base, x: this.canvasSize - baseSize, y: 0 },
      { id: 'yellow', color: this.theme.yellow.base, x: this.canvasSize - baseSize, y: this.canvasSize - baseSize },
      { id: 'blue', color: this.theme.blue.base, x: 0, y: this.canvasSize - baseSize }
    ];

    const t = performance.now();

    bases.forEach(base => {
      this.ctx.fillStyle = base.color;
      this.ctx.fillRect(base.x, base.y, baseSize, baseSize);
      
      this.ctx.strokeStyle = '#000000';
      this.ctx.lineWidth = 2;
      this.ctx.strokeRect(base.x, base.y, baseSize, baseSize);
      
      // Highlight current player's base (Neon Snake Glow)
      if (state.currentTurn === base.id) {
        this.ctx.save();
        
        const perimeter = baseSize * 4;
        const snakeLength = perimeter * 0.25; // Snake takes up 1 side
        const gapLength = perimeter * 0.75;
        
        // Negative offset makes it move clockwise
        this.ctx.lineDashOffset = -(t / 3) % perimeter;
        this.ctx.setLineDash([snakeLength, gapLength]);
        this.ctx.lineJoin = 'round';
        this.ctx.lineCap = 'round';
        
        // 1. Wide faint colored glow
        this.ctx.lineWidth = 15;
        this.ctx.strokeStyle = base.color;
        this.ctx.shadowColor = base.color;
        this.ctx.shadowBlur = 25;
        this.ctx.strokeRect(base.x, base.y, baseSize, baseSize);
        
        // 2. Medium bright white/colored core
        this.ctx.lineWidth = 6;
        this.ctx.strokeStyle = '#ffffff';
        this.ctx.shadowBlur = 10;
        this.ctx.strokeRect(base.x, base.y, baseSize, baseSize);

        this.ctx.restore();
      }

      const innerMargin = this.cellSize;
      const innerSize = baseSize - (innerMargin * 2);
      this.ctx.fillStyle = '#ffffff';
      this.ctx.fillRect(base.x + innerMargin, base.y + innerMargin, innerSize, innerSize);
      
      this.ctx.strokeStyle = '#000000';
      this.ctx.lineWidth = 2;
      this.ctx.strokeRect(base.x + innerMargin, base.y + innerMargin, innerSize, innerSize);

      // Draw Player Name
      const player = state.players.find(p => p.color === base.id);
      if (player && player.name) {
        this.ctx.fillStyle = '#000000';
        this.ctx.font = 'bold 25px Nunito, sans-serif';
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        
        const centerX = base.x + baseSize / 2;
        const centerY = base.y + baseSize / 2;
        
        this.ctx.fillText(player.name, centerX, centerY);
      }
    });
  }

  private drawPaths() {
    this.ctx.strokeStyle = '#000000';
    this.ctx.lineWidth = 2;

    const t = performance.now();
    const starPulse = Math.abs(Math.sin(t / 400)); // 0.0 to 1.0

    for (let i = 0; i < BOARD_CELLS; i++) {
      for (let j = 0; j < BOARD_CELLS; j++) {
        if (i < 6 && j < 6) continue;
        if (i > 8 && j < 6) continue;
        if (i < 6 && j > 8) continue;
        if (i > 8 && j > 8) continue;
        if (i >= 6 && i <= 8 && j >= 6 && j <= 8) continue;

        const x = i * this.cellSize;
        const y = j * this.cellSize;
        
        let fillStyle = null;
        let isSafeStar = false;

        if (i > 0 && i < 6 && j === 7) fillStyle = this.theme.red.base;
        if (j > 0 && j < 6 && i === 7) fillStyle = this.theme.green.base;
        if (i > 8 && i < 14 && j === 7) fillStyle = this.theme.yellow.base;
        if (j > 8 && j < 14 && i === 7) fillStyle = this.theme.blue.base;

        if (i === 1 && j === 6) fillStyle = this.theme.red.base;
        if (i === 8 && j === 1) fillStyle = this.theme.green.base;
        if (i === 13 && j === 8) fillStyle = this.theme.yellow.base;
        if (i === 6 && j === 13) fillStyle = this.theme.blue.base;

        if (i === 2 && j === 8) isSafeStar = true;
        if (i === 6 && j === 2) isSafeStar = true;
        if (i === 12 && j === 6) isSafeStar = true;
        if (i === 8 && j === 12) isSafeStar = true;

        if (isSafeStar) {
           fillStyle = this.theme.safeStar;
        }

        let arrowColor = null;
        let arrowDirection = null;
        if (i === 7 && j === 0) { arrowColor = this.theme.green.base; arrowDirection = 'down'; }
        if (i === 14 && j === 7) { arrowColor = this.theme.yellow.base; arrowDirection = 'left'; }
        if (i === 7 && j === 14) { arrowColor = this.theme.blue.base; arrowDirection = 'up'; }
        if (i === 0 && j === 7) { arrowColor = this.theme.red.base; arrowDirection = 'right'; }

        if (fillStyle) {
           this.ctx.fillStyle = fillStyle;
           this.ctx.fillRect(x, y, this.cellSize, this.cellSize);
        }

        if (arrowColor && arrowDirection) {
           this.drawArrow(x, y, arrowColor, arrowDirection as any);
        }

        if (isSafeStar) {
           // Draw pulsating glow
           this.ctx.fillStyle = `rgba(255, 255, 255, ${0.1 + starPulse * 0.3})`;
           this.ctx.fillRect(x, y, this.cellSize, this.cellSize);
           
           // Draw a small star shape
           this.ctx.save();
           this.ctx.translate(x + this.cellSize / 2, y + this.cellSize / 2);
           this.ctx.rotate(t / 1000);
           this.ctx.fillStyle = `rgba(255, 255, 255, ${0.5 + starPulse * 0.5})`;
           this.drawStar(0, 0, 5, this.cellSize * 0.3, this.cellSize * 0.15);
           this.ctx.fill();
           this.ctx.restore();
        }

        this.ctx.strokeRect(x, y, this.cellSize, this.cellSize);
      }
    }
  }

  private drawArrow(x: number, y: number, color: string, direction: 'up' | 'down' | 'left' | 'right') {
    this.ctx.save();
    this.ctx.translate(x + this.cellSize / 2, y + this.cellSize / 2);
    
    switch (direction) {
      case 'up': this.ctx.rotate(0); break;
      case 'right': this.ctx.rotate(Math.PI / 2); break;
      case 'down': this.ctx.rotate(Math.PI); break;
      case 'left': this.ctx.rotate(-Math.PI / 2); break;
    }

    const s = this.cellSize * 0.25;

    this.ctx.beginPath();
    this.ctx.moveTo(-s, s * 0.3);
    this.ctx.lineTo(0, -s * 0.5);
    this.ctx.lineTo(s, s * 0.3);
    
    this.ctx.strokeStyle = color;
    this.ctx.lineWidth = 4;
    this.ctx.lineCap = 'round';
    this.ctx.lineJoin = 'round';
    this.ctx.stroke();

    this.ctx.restore();
  }

  private drawStar(cx: number, cy: number, spikes: number, outerRadius: number, innerRadius: number) {
    let rot = Math.PI / 2 * 3;
    let x = cx;
    let y = cy;
    let step = Math.PI / spikes;

    this.ctx.beginPath();
    this.ctx.moveTo(cx, cy - outerRadius);
    for (let i = 0; i < spikes; i++) {
        x = cx + Math.cos(rot) * outerRadius;
        y = cy + Math.sin(rot) * outerRadius;
        this.ctx.lineTo(x, y);
        rot += step;

        x = cx + Math.cos(rot) * innerRadius;
        y = cy + Math.sin(rot) * innerRadius;
        this.ctx.lineTo(x, y);
        rot += step;
    }
    this.ctx.lineTo(cx, cy - outerRadius);
    this.ctx.closePath();
  }

  private drawHome() {
    const cx = this.canvasSize / 2;
    const cy = this.canvasSize / 2;
    const size = this.cellSize * 1.5;

    this.ctx.strokeStyle = '#000000';
    this.ctx.lineWidth = 2;

    this.ctx.beginPath();
    this.ctx.moveTo(cx, cy);
    this.ctx.lineTo(cx - size, cy - size);
    this.ctx.lineTo(cx - size, cy + size);
    this.ctx.fillStyle = this.theme.red.base;
    this.ctx.fill();
    this.ctx.stroke();

    this.ctx.beginPath();
    this.ctx.moveTo(cx, cy);
    this.ctx.lineTo(cx - size, cy - size);
    this.ctx.lineTo(cx + size, cy - size);
    this.ctx.fillStyle = this.theme.green.base;
    this.ctx.fill();
    this.ctx.stroke();

    this.ctx.beginPath();
    this.ctx.moveTo(cx, cy);
    this.ctx.lineTo(cx + size, cy - size);
    this.ctx.lineTo(cx + size, cy + size);
    this.ctx.fillStyle = this.theme.yellow.base;
    this.ctx.fill();
    this.ctx.stroke();

    this.ctx.beginPath();
    this.ctx.moveTo(cx, cy);
    this.ctx.lineTo(cx - size, cy + size);
    this.ctx.lineTo(cx + size, cy + size);
    this.ctx.fillStyle = this.theme.blue.base;
    this.ctx.fill();
    this.ctx.stroke();
  }

  public getCellSize() { return this.cellSize; }
  public getOffsets() { return { x: this.offsetX, y: this.offsetY }; }
  public getCanvasSize() { return this.canvasSize; }
}
