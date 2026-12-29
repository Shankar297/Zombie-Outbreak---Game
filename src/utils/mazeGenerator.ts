export interface Cell {
  x: number;
  y: number;
  top: boolean;
  right: boolean;
  bottom: boolean;
  left: boolean;
  visited: boolean;
  isActive: boolean; // Retained for compatibility
}

export interface MazeData {
  grid: Cell[][];
  start: { x: number; y: number };
  end: { x: number; y: number };
}

// Generate Maze using Recursive Backtracker
export const generateMaze = (width: number, height: number): MazeData => {
  const grid: Cell[][] = [];
  
  // Initialize grid
  for (let y = 0; y < height; y++) {
    const row: Cell[] = [];
    for (let x = 0; x < width; x++) {
      row.push({
        x, y,
        top: true, right: true, bottom: true, left: true,
        visited: false,
        isActive: true
      });
    }
    grid.push(row);
  }

  const stack: Cell[] = [];
  
  let startX = 0;
  let startY = 0;
  let endX = width - 1;
  let endY = height - 1;

  let current = grid[startY][startX];
  current.visited = true;

  const getUnvisitedNeighbors = (cell: Cell): Cell[] => {
    const neighbors: Cell[] = [];
    const { x, y } = cell;

    // Top
    if (y > 0 && !grid[y - 1][x].visited) neighbors.push(grid[y - 1][x]); 
    // Bottom
    if (y < height - 1 && !grid[y + 1][x].visited) neighbors.push(grid[y + 1][x]);
    // Left
    if (x > 0 && !grid[y][x - 1].visited) neighbors.push(grid[y][x - 1]);
    // Right
    if (x < width - 1 && !grid[y][x + 1].visited) neighbors.push(grid[y][x + 1]);

    return neighbors;
  };

  const removeWalls = (a: Cell, b: Cell) => {
    const yDiff = a.y - b.y;
    if (yDiff === 1) {
      a.top = false;
      b.bottom = false;
    } else if (yDiff === -1) {
      a.bottom = false;
      b.top = false;
    }

    let xDiff = a.x - b.x;
    if (xDiff === 1) {
      a.left = false;
      b.right = false;
    } else if (xDiff === -1) {
      a.right = false;
      b.left = false;
    }
  };

  while (true) {
    const neighbors = getUnvisitedNeighbors(current);
    if (neighbors.length > 0) {
      const next = neighbors[Math.floor(Math.random() * neighbors.length)];
      stack.push(current);
      removeWalls(current, next);
      current = next;
      current.visited = true;
    } else if (stack.length > 0) {
      current = stack.pop()!;
    } else {
      break;
    }
  }

  return { grid, start: { x: startX, y: startY }, end: { x: endX, y: endY } };
};

// Solve Maze using BFS to find shortest path for hints
export const solveMaze = (grid: Cell[][], startX: number, startY: number, endX: number, endY: number): { x: number, y: number }[] => {
  if (!grid || grid.length === 0) return [];
  const height = grid.length;
  const width = grid[0].length;
  
  const queue: { x: number, y: number, path: { x: number, y: number }[] }[] = [];
  const visited = Array.from({ length: height }, () => Array(width).fill(false));

  queue.push({ x: startX, y: startY, path: [{ x: startX, y: startY }] });
  if(startY >= 0 && startY < height) visited[startY][startX] = true;

  while (queue.length > 0) {
    const { x, y, path } = queue.shift()!;

    if (x === endX && y === endY) {
      return path;
    }
    
    if (y < 0 || y >= height) continue;

    const cell = grid[y][x];

    const neighbors = [
      { nx: x, ny: y - 1, canMove: !cell.top },
      { nx: x + 1, ny: y, canMove: !cell.right },
      { nx: x, ny: y + 1, canMove: !cell.bottom },
      { nx: x - 1, ny: y, canMove: !cell.left }
    ];

    for (const { nx, ny, canMove } of neighbors) {
      if (canMove && ny >= 0 && ny < height && nx >= 0 && nx < width) {
        if (!visited[ny][nx]) {
          visited[ny][nx] = true;
          queue.push({ x: nx, y: ny, path: [...path, { x: nx, y: ny }] });
        }
      }
    }
  }

  return [];
};
