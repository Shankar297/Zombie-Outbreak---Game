import type { PlayerColor, Vector2 } from '../types';

export class BoardMapping {
  // Global path coordinates (0 to 51). Red starts at 0.
  public static readonly PATH: Vector2[] = [
    // Red stretch
    {x:1, y:6}, {x:2, y:6}, {x:3, y:6}, {x:4, y:6}, {x:5, y:6},
    {x:6, y:5}, {x:6, y:4}, {x:6, y:3}, {x:6, y:2}, {x:6, y:1}, {x:6, y:0},
    {x:7, y:0}, {x:8, y:0},
    // Green stretch
    {x:8, y:1}, {x:8, y:2}, {x:8, y:3}, {x:8, y:4}, {x:8, y:5},
    {x:9, y:6}, {x:10, y:6}, {x:11, y:6}, {x:12, y:6}, {x:13, y:6}, {x:14, y:6},
    {x:14, y:7}, {x:14, y:8},
    // Yellow stretch
    {x:13, y:8}, {x:12, y:8}, {x:11, y:8}, {x:10, y:8}, {x:9, y:8},
    {x:8, y:9}, {x:8, y:10}, {x:8, y:11}, {x:8, y:12}, {x:8, y:13}, {x:8, y:14},
    {x:7, y:14}, {x:6, y:14},
    // Blue stretch
    {x:6, y:13}, {x:6, y:12}, {x:6, y:11}, {x:6, y:10}, {x:6, y:9},
    {x:5, y:8}, {x:4, y:8}, {x:3, y:8}, {x:2, y:8}, {x:1, y:8}, {x:0, y:8},
    {x:0, y:7}, {x:0, y:6}
  ];

  // Home stretches (52 to 56)
  public static readonly HOME_PATH: Record<PlayerColor, Vector2[]> = {
    red:    [{x:1, y:7}, {x:2, y:7}, {x:3, y:7}, {x:4, y:7}, {x:5, y:7}],
    green:  [{x:7, y:1}, {x:7, y:2}, {x:7, y:3}, {x:7, y:4}, {x:7, y:5}],
    yellow: [{x:13,y:7}, {x:12,y:7}, {x:11,y:7}, {x:10,y:7}, {x:9, y:7}],
    blue:   [{x:7, y:13},{x:7, y:12},{x:7, y:11},{x:7, y:10},{x:7, y:9}]
  };

  // Home target (57)
  public static readonly HOME_TARGET: Record<PlayerColor, Vector2> = {
    red:    {x:6, y:7},
    green:  {x:7, y:6},
    yellow: {x:8, y:7},
    blue:   {x:7, y:8}
  };

  // 4 Tokens in base for each color (offset relatively within the 6x6 base)
  // Grid x, y mapped to 0..14. We will use floating coords for precise rendering
  public static readonly BASES: Record<PlayerColor, Vector2[]> = {
    red:    [{x:1.5, y:1.5}, {x:3.5, y:1.5}, {x:1.5, y:3.5}, {x:3.5, y:3.5}],
    green:  [{x:10.5, y:1.5}, {x:12.5, y:1.5}, {x:10.5, y:3.5}, {x:12.5, y:3.5}],
    yellow: [{x:10.5, y:10.5}, {x:12.5, y:10.5}, {x:10.5, y:12.5}, {x:12.5, y:12.5}],
    blue:   [{x:1.5, y:10.5}, {x:3.5, y:10.5}, {x:1.5, y:12.5}, {x:3.5, y:12.5}]
  };

  // Color start offsets (Red=0, Green=13, Yellow=26, Blue=39)
  public static readonly START_OFFSET: Record<PlayerColor, number> = {
    red: 0,
    green: 13,
    yellow: 26,
    blue: 39
  };

  /**
   * Convert a logical position (0-57) to grid coordinates.
   * position: -1 (base), 0-51 (global), 52-56 (home stretch), 57 (home)
   */
  public static getGridCoordinate(color: PlayerColor, tokenIndex: number, position: number): Vector2 {
    if (position === -1) {
      return this.BASES[color][tokenIndex];
    }
    
    if (position >= 0 && position <= 51) {
      // Offset position based on color
      const offset = this.START_OFFSET[color];
      const globalIndex = (position + offset) % 52;
      return this.PATH[globalIndex];
    }

    if (position >= 52 && position <= 56) {
      const homeIndex = position - 52;
      return this.HOME_PATH[color][homeIndex];
    }

    // position 57
    return this.HOME_TARGET[color];
  }
}
