// Removed hardcoded CANDY_COLORS import

export type CandyType = 'normal' | 'horizontal_bomb' | 'vertical_bomb' | 'color_bomb' | 'wrapped_bomb';

export interface Tile {
  id: string; // Unique ID for React keys to animate properly
  x: number;
  y: number;
  color: string; // Emoji
  type: CandyType;
  isMatched: boolean;
}

export type Grid = (Tile | null)[][];

export class Match3Engine {
  public width: number;
  public height: number;
  public grid: Grid = [];
  private colorPalette: string[] = [];

  constructor(width: number = 8, height: number = 8, colorsCount: number = 4, palette: string[] = ['🍎', '🍌', '🍇', '🫐', '🍊', '🥥']) {
    this.width = width;
    this.height = height;
    this.colorPalette = palette.slice(0, colorsCount);
    this.initGrid();
  }

  private initGrid() {
    this.grid = [];
    for (let y = 0; y < this.height; y++) {
      const row: (Tile | null)[] = [];
      for (let x = 0; x < this.width; x++) {
        // Prevent initial matches
        let color;
        do {
          color = this.getRandomColor();
        } while (
          (x >= 2 && row[x - 1]?.color === color && row[x - 2]?.color === color) ||
          (y >= 2 && this.grid[y - 1][x]?.color === color && this.grid[y - 2][x]?.color === color)
        );
        
        row.push(this.createTile(x, y, color));
      }
      this.grid.push(row);
    }
  }

  private getRandomColor(): string {
    return this.colorPalette[Math.floor(Math.random() * this.colorPalette.length)];
  }

  private createTile(x: number, y: number, color: string, type: CandyType = 'normal'): Tile {
    return {
      id: Math.random().toString(36).substr(2, 9),
      x, y, color, type, isMatched: false
    };
  }

  public swap(x1: number, y1: number, x2: number, y2: number): boolean {
    const tile1 = this.grid[y1][x1];
    const tile2 = this.grid[y2][x2];

    if (!tile1 || !tile2) return false;

    // Temporarily swap
    this.grid[y1][x1] = tile2;
    this.grid[y2][x2] = tile1;
    tile1.x = x2; tile1.y = y2;
    tile2.x = x1; tile2.y = y1;

    // Check matches
    const matches = this.findMatches();
    
    // If no match, revert swap
    if (matches.length === 0) {
      this.grid[y1][x1] = tile1;
      this.grid[y2][x2] = tile2;
      tile1.x = x1; tile1.y = y1;
      tile2.x = x2; tile2.y = y2;
      return false;
    }

    return true;
  }

  public findMatches(): Tile[] {
    const matchedTiles = new Set<Tile>();

    // Horizontal check
    for (let y = 0; y < this.height; y++) {
      for (let x = 0; x < this.width - 2; x++) {
        const t1 = this.grid[y][x];
        const t2 = this.grid[y][x+1];
        const t3 = this.grid[y][x+2];
        if (t1 && t2 && t3 && t1.color === t2.color && t2.color === t3.color) {
          matchedTiles.add(t1).add(t2).add(t3);
        }
      }
    }

    // Vertical check
    for (let x = 0; x < this.width; x++) {
      for (let y = 0; y < this.height - 2; y++) {
        const t1 = this.grid[y][x];
        const t2 = this.grid[y+1][x];
        const t3 = this.grid[y+2][x];
        if (t1 && t2 && t3 && t1.color === t2.color && t2.color === t3.color) {
          matchedTiles.add(t1).add(t2).add(t3);
        }
      }
    }

    return Array.from(matchedTiles);
  }

  public processMatches(matches: Tile[]): { removed: Record<string, number>, score: number } {
    let score = 0;
    const removed: Record<string, number> = {};

    matches.forEach(tile => {
      tile.isMatched = true;
      score += 10;
      removed[tile.color] = (removed[tile.color] || 0) + 1;
    });

    // Remove matched from grid
    for (let y = 0; y < this.height; y++) {
      for (let x = 0; x < this.width; x++) {
        if (this.grid[y][x]?.isMatched) {
          this.grid[y][x] = null;
        }
      }
    }

    // Give bonus points for larger matches
    if (matches.length > 3) {
      score += (matches.length - 3) * 20;
    }

    return { removed, score };
  }

  public applyGravity(): boolean {
    let moved = false;
    
    // Bottom up, column by column
    for (let x = 0; x < this.width; x++) {
      for (let y = this.height - 1; y >= 0; y--) {
        if (this.grid[y][x] === null) {
          // Find first non-null above
          for (let y2 = y - 1; y2 >= 0; y2--) {
            if (this.grid[y2][x] !== null) {
              const tile = this.grid[y2][x]!;
              this.grid[y][x] = tile;
              this.grid[y2][x] = null;
              tile.y = y; // update internal coords for animation
              moved = true;
              break;
            }
          }
        }
      }
    }

    return moved;
  }

  public spawnNewTiles(): Tile[] {
    const spawned: Tile[] = [];
    for (let x = 0; x < this.width; x++) {
      for (let y = 0; y < this.height; y++) {
        if (this.grid[y][x] === null) {
          const tile = this.createTile(x, y, this.getRandomColor());
          this.grid[y][x] = tile;
          spawned.push(tile);
        }
      }
    }
    return spawned;
  }
}
