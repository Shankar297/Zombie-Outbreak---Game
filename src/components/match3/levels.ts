export const CANDY_COLORS = ['🍎', '🍌', '🍇', '🫐', '🍊', '🥥'];

export interface LevelTarget {
  type: 'score' | 'collect';
  amount: number;
  item?: string; // e.g., '🍎', if type is 'collect'
  itemIndex?: number;
}

export interface LevelConfig {
  id: number;
  moves: number;
  targets: LevelTarget[];
  colorsCount: number; // How many different colors of candies to use (min 3, max 6)
  title: string;
}

export const LEVELS: LevelConfig[] = [
  {
    id: 1,
    title: "Collect Apples!",
    moves: 15,
    colorsCount: 4,
    targets: [
      { type: 'collect', amount: 15, itemIndex: 0 }
    ]
  },
  {
    id: 2,
    title: "Reach the Score",
    moves: 20,
    colorsCount: 5,
    targets: [
      { type: 'score', amount: 2000 }
    ]
  },
  {
    id: 3,
    title: "Banana Bonanza",
    moves: 15,
    colorsCount: 5,
    targets: [
      { type: 'collect', amount: 20, itemIndex: 1 }
    ]
  },
  {
    id: 4,
    title: "Fruit Salad",
    moves: 20,
    colorsCount: 5,
    targets: [
      { type: 'collect', amount: 10, itemIndex: 2 },
      { type: 'collect', amount: 10, itemIndex: 4 }
    ]
  },
  {
    id: 5,
    title: "Master Chef",
    moves: 25,
    colorsCount: 6,
    targets: [
      { type: 'score', amount: 5000 }
    ]
  },
  {
    id: 6,
    title: "Blueberry Blast",
    moves: 18,
    colorsCount: 5,
    targets: [
      { type: 'collect', amount: 25, itemIndex: 3 }
    ]
  },
  {
    id: 7,
    title: "High Score Hero",
    moves: 30,
    colorsCount: 6,
    targets: [
      { type: 'score', amount: 8000 }
    ]
  },
  {
    id: 8,
    title: "Tropical Mix",
    moves: 25,
    colorsCount: 5,
    targets: [
      { type: 'collect', amount: 15, itemIndex: 1 },
      { type: 'collect', amount: 15, itemIndex: 5 }
    ]
  },
  {
    id: 9,
    title: "Grape Escape",
    moves: 20,
    colorsCount: 4,
    targets: [
      { type: 'collect', amount: 30, itemIndex: 2 }
    ]
  },
  {
    id: 10,
    title: "Candy Crusher",
    moves: 35,
    colorsCount: 6,
    targets: [
      { type: 'score', amount: 12000 }
    ]
  },
  {
    id: 11,
    title: "Triple Threat",
    moves: 25,
    colorsCount: 5,
    targets: [
      { type: 'collect', amount: 12, itemIndex: 0 },
      { type: 'collect', amount: 12, itemIndex: 1 },
      { type: 'collect', amount: 12, itemIndex: 2 }
    ]
  },
  {
    id: 12,
    title: "Fast Paced",
    moves: 12,
    colorsCount: 4,
    targets: [
      { type: 'score', amount: 3500 }
    ]
  },
  {
    id: 13,
    title: "Coconut Craze",
    moves: 22,
    colorsCount: 5,
    targets: [
      { type: 'collect', amount: 25, itemIndex: 5 }
    ]
  },
  {
    id: 14,
    title: "Juice Maker",
    moves: 28,
    colorsCount: 6,
    targets: [
      { type: 'collect', amount: 20, itemIndex: 3 },
      { type: 'collect', amount: 20, itemIndex: 4 }
    ]
  },
  {
    id: 15,
    title: "Ultimate Champion",
    moves: 40,
    colorsCount: 6,
    targets: [
      { type: 'score', amount: 20000 }
    ]
  },
  {
    id: 16,
    title: "Sweet Sixteen",
    moves: 16,
    colorsCount: 4,
    targets: [
      { type: 'collect', amount: 40, itemIndex: 0 }
    ]
  },
  {
    id: 17,
    title: "Lucky Number",
    moves: 17,
    colorsCount: 5,
    targets: [
      { type: 'score', amount: 7777 }
    ]
  },
  {
    id: 18,
    title: "Double Trouble",
    moves: 20,
    colorsCount: 4,
    targets: [
      { type: 'collect', amount: 25, itemIndex: 2 },
      { type: 'collect', amount: 25, itemIndex: 3 }
    ]
  },
  {
    id: 19,
    title: "The Grind",
    moves: 45,
    colorsCount: 6,
    targets: [
      { type: 'score', amount: 30000 }
    ]
  },
  {
    id: 20,
    title: "SURPRISE! Cascade!",
    moves: 10,
    colorsCount: 3, // Only 3 colors = massive automatic chain reactions!
    targets: [
      { type: 'score', amount: 50000 }
    ]
  },
  {
    id: 21,
    title: "Rainbow Road",
    moves: 25,
    colorsCount: 5,
    targets: [
      { type: 'collect', amount: 15, itemIndex: 0 },
      { type: 'collect', amount: 15, itemIndex: 1 },
      { type: 'collect', amount: 15, itemIndex: 2 },
      { type: 'collect', amount: 15, itemIndex: 3 },
      { type: 'collect', amount: 15, itemIndex: 4 }
    ]
  },
  {
    id: 22,
    title: "Sugar Rush",
    moves: 15,
    colorsCount: 3, // 3 colors again!
    targets: [
      { type: 'collect', amount: 100, itemIndex: 5 }
    ]
  },
  {
    id: 23,
    title: "Mastermind",
    moves: 12,
    colorsCount: 6,
    targets: [
      { type: 'score', amount: 4000 }
    ]
  },
  {
    id: 24,
    title: "Almost There",
    moves: 30,
    colorsCount: 5,
    targets: [
      { type: 'score', amount: 25000 }
    ]
  },
  {
    id: 25,
    title: "THE GRAND FINALE!",
    moves: 35,
    colorsCount: 3, // The ultimate chain reaction surprise
    targets: [
      { type: 'score', amount: 250000 }
    ]
  }
];
