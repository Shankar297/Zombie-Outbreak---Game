export interface DotPair {
  id: string;
  color: string;
  colorName: string;
  bgTint: string;
  start: [number, number];
  end: [number, number];
  solution: [number, number][];
}

export interface LevelConfig {
  level: number;
  size: number;
  pairs: DotPair[];
}

export const LEVELS: LevelConfig[] = [
  {
    "level": 1,
    "size": 5,
    "pairs": [
      {
        "id": "yellow",
        "color": "#FFCC00",
        "colorName": "Yellow",
        "bgTint": "rgba(255, 204, 0, 0.22)",
        "start": [
          3,
          0
        ],
        "end": [
          1,
          3
        ],
        "solution": [
          [
            3,
            0
          ],
          [
            2,
            0
          ],
          [
            1,
            0
          ],
          [
            0,
            0
          ],
          [
            0,
            1
          ],
          [
            0,
            2
          ],
          [
            0,
            3
          ],
          [
            0,
            4
          ],
          [
            1,
            4
          ],
          [
            1,
            3
          ]
        ]
      },
      {
        "id": "red",
        "color": "#FF2D55",
        "colorName": "Red",
        "bgTint": "rgba(255, 45, 85, 0.22)",
        "start": [
          4,
          0
        ],
        "end": [
          4,
          4
        ],
        "solution": [
          [
            4,
            0
          ],
          [
            4,
            1
          ],
          [
            4,
            2
          ],
          [
            4,
            3
          ],
          [
            4,
            4
          ]
        ]
      },
      {
        "id": "blue",
        "color": "#007AFF",
        "colorName": "Blue",
        "bgTint": "rgba(0, 122, 255, 0.22)",
        "start": [
          2,
          3
        ],
        "end": [
          3,
          2
        ],
        "solution": [
          [
            2,
            3
          ],
          [
            2,
            4
          ],
          [
            3,
            4
          ],
          [
            3,
            3
          ],
          [
            3,
            2
          ]
        ]
      },
      {
        "id": "green",
        "color": "#34C759",
        "colorName": "Green",
        "bgTint": "rgba(52, 199, 89, 0.22)",
        "start": [
          1,
          1
        ],
        "end": [
          3,
          1
        ],
        "solution": [
          [
            1,
            1
          ],
          [
            1,
            2
          ],
          [
            2,
            2
          ],
          [
            2,
            1
          ],
          [
            3,
            1
          ]
        ]
      }
    ]
  },
  {
    "level": 2,
    "size": 5,
    "pairs": [
      {
        "id": "yellow",
        "color": "#FFCC00",
        "colorName": "Yellow",
        "bgTint": "rgba(255, 204, 0, 0.22)",
        "start": [
          4,
          0
        ],
        "end": [
          4,
          2
        ],
        "solution": [
          [
            4,
            0
          ],
          [
            4,
            1
          ],
          [
            3,
            1
          ],
          [
            3,
            2
          ],
          [
            4,
            2
          ]
        ]
      },
      {
        "id": "red",
        "color": "#FF2D55",
        "colorName": "Red",
        "bgTint": "rgba(255, 45, 85, 0.22)",
        "start": [
          4,
          4
        ],
        "end": [
          0,
          0
        ],
        "solution": [
          [
            4,
            4
          ],
          [
            4,
            3
          ],
          [
            3,
            3
          ],
          [
            3,
            4
          ],
          [
            2,
            4
          ],
          [
            1,
            4
          ],
          [
            0,
            4
          ],
          [
            0,
            3
          ],
          [
            1,
            3
          ],
          [
            2,
            3
          ],
          [
            2,
            2
          ],
          [
            1,
            2
          ],
          [
            0,
            2
          ],
          [
            0,
            1
          ],
          [
            1,
            1
          ],
          [
            1,
            0
          ],
          [
            0,
            0
          ]
        ]
      },
      {
        "id": "blue",
        "color": "#007AFF",
        "colorName": "Blue",
        "bgTint": "rgba(0, 122, 255, 0.22)",
        "start": [
          2,
          1
        ],
        "end": [
          3,
          0
        ],
        "solution": [
          [
            2,
            1
          ],
          [
            2,
            0
          ],
          [
            3,
            0
          ]
        ]
      }
    ]
  },
  {
    "level": 3,
    "size": 5,
    "pairs": [
      {
        "id": "yellow",
        "color": "#FFCC00",
        "colorName": "Yellow",
        "bgTint": "rgba(255, 204, 0, 0.22)",
        "start": [
          4,
          3
        ],
        "end": [
          4,
          2
        ],
        "solution": [
          [
            4,
            3
          ],
          [
            3,
            3
          ],
          [
            3,
            2
          ],
          [
            4,
            2
          ]
        ]
      },
      {
        "id": "red",
        "color": "#FF2D55",
        "colorName": "Red",
        "bgTint": "rgba(255, 45, 85, 0.22)",
        "start": [
          2,
          2
        ],
        "end": [
          4,
          4
        ],
        "solution": [
          [
            2,
            2
          ],
          [
            2,
            3
          ],
          [
            1,
            3
          ],
          [
            1,
            2
          ],
          [
            0,
            2
          ],
          [
            0,
            3
          ],
          [
            0,
            4
          ],
          [
            1,
            4
          ],
          [
            2,
            4
          ],
          [
            3,
            4
          ],
          [
            4,
            4
          ]
        ]
      },
      {
        "id": "blue",
        "color": "#007AFF",
        "colorName": "Blue",
        "bgTint": "rgba(0, 122, 255, 0.22)",
        "start": [
          1,
          0
        ],
        "end": [
          1,
          1
        ],
        "solution": [
          [
            1,
            0
          ],
          [
            0,
            0
          ],
          [
            0,
            1
          ],
          [
            1,
            1
          ]
        ]
      },
      {
        "id": "green",
        "color": "#34C759",
        "colorName": "Green",
        "bgTint": "rgba(52, 199, 89, 0.22)",
        "start": [
          4,
          0
        ],
        "end": [
          3,
          0
        ],
        "solution": [
          [
            4,
            0
          ],
          [
            4,
            1
          ],
          [
            3,
            1
          ],
          [
            2,
            1
          ],
          [
            2,
            0
          ],
          [
            3,
            0
          ]
        ]
      }
    ]
  },
  {
    "level": 4,
    "size": 5,
    "pairs": [
      {
        "id": "yellow",
        "color": "#FFCC00",
        "colorName": "Yellow",
        "bgTint": "rgba(255, 204, 0, 0.22)",
        "start": [
          3,
          1
        ],
        "end": [
          2,
          1
        ],
        "solution": [
          [
            3,
            1
          ],
          [
            3,
            0
          ],
          [
            2,
            0
          ],
          [
            1,
            0
          ],
          [
            0,
            0
          ],
          [
            0,
            1
          ],
          [
            1,
            1
          ],
          [
            2,
            1
          ]
        ]
      },
      {
        "id": "red",
        "color": "#FF2D55",
        "colorName": "Red",
        "bgTint": "rgba(255, 45, 85, 0.22)",
        "start": [
          3,
          4
        ],
        "end": [
          2,
          4
        ],
        "solution": [
          [
            3,
            4
          ],
          [
            4,
            4
          ],
          [
            4,
            3
          ],
          [
            3,
            3
          ],
          [
            2,
            3
          ],
          [
            1,
            3
          ],
          [
            1,
            4
          ],
          [
            2,
            4
          ]
        ]
      },
      {
        "id": "blue",
        "color": "#007AFF",
        "colorName": "Blue",
        "bgTint": "rgba(0, 122, 255, 0.22)",
        "start": [
          4,
          0
        ],
        "end": [
          0,
          4
        ],
        "solution": [
          [
            4,
            0
          ],
          [
            4,
            1
          ],
          [
            4,
            2
          ],
          [
            3,
            2
          ],
          [
            2,
            2
          ],
          [
            1,
            2
          ],
          [
            0,
            2
          ],
          [
            0,
            3
          ],
          [
            0,
            4
          ]
        ]
      }
    ]
  },
  {
    "level": 5,
    "size": 5,
    "pairs": [
      {
        "id": "yellow",
        "color": "#FFCC00",
        "colorName": "Yellow",
        "bgTint": "rgba(255, 204, 0, 0.22)",
        "start": [
          1,
          0
        ],
        "end": [
          3,
          3
        ],
        "solution": [
          [
            1,
            0
          ],
          [
            2,
            0
          ],
          [
            2,
            1
          ],
          [
            2,
            2
          ],
          [
            2,
            3
          ],
          [
            2,
            4
          ],
          [
            3,
            4
          ],
          [
            4,
            4
          ],
          [
            4,
            3
          ],
          [
            3,
            3
          ]
        ]
      },
      {
        "id": "red",
        "color": "#FF2D55",
        "colorName": "Red",
        "bgTint": "rgba(255, 45, 85, 0.22)",
        "start": [
          1,
          4
        ],
        "end": [
          0,
          2
        ],
        "solution": [
          [
            1,
            4
          ],
          [
            0,
            4
          ],
          [
            0,
            3
          ],
          [
            1,
            3
          ],
          [
            1,
            2
          ],
          [
            0,
            2
          ]
        ]
      },
      {
        "id": "blue",
        "color": "#007AFF",
        "colorName": "Blue",
        "bgTint": "rgba(0, 122, 255, 0.22)",
        "start": [
          1,
          1
        ],
        "end": [
          0,
          0
        ],
        "solution": [
          [
            1,
            1
          ],
          [
            0,
            1
          ],
          [
            0,
            0
          ]
        ]
      },
      {
        "id": "green",
        "color": "#34C759",
        "colorName": "Green",
        "bgTint": "rgba(52, 199, 89, 0.22)",
        "start": [
          3,
          0
        ],
        "end": [
          3,
          1
        ],
        "solution": [
          [
            3,
            0
          ],
          [
            4,
            0
          ],
          [
            4,
            1
          ],
          [
            4,
            2
          ],
          [
            3,
            2
          ],
          [
            3,
            1
          ]
        ]
      }
    ]
  },
  {
    "level": 6,
    "size": 5,
    "pairs": [
      {
        "id": "yellow",
        "color": "#FFCC00",
        "colorName": "Yellow",
        "bgTint": "rgba(255, 204, 0, 0.22)",
        "start": [
          1,
          3
        ],
        "end": [
          0,
          1
        ],
        "solution": [
          [
            1,
            3
          ],
          [
            1,
            4
          ],
          [
            0,
            4
          ],
          [
            0,
            3
          ],
          [
            0,
            2
          ],
          [
            1,
            2
          ],
          [
            1,
            1
          ],
          [
            2,
            1
          ],
          [
            2,
            0
          ],
          [
            1,
            0
          ],
          [
            0,
            0
          ],
          [
            0,
            1
          ]
        ]
      },
      {
        "id": "red",
        "color": "#FF2D55",
        "colorName": "Red",
        "bgTint": "rgba(255, 45, 85, 0.22)",
        "start": [
          2,
          4
        ],
        "end": [
          3,
          0
        ],
        "solution": [
          [
            2,
            4
          ],
          [
            2,
            3
          ],
          [
            2,
            2
          ],
          [
            3,
            2
          ],
          [
            3,
            1
          ],
          [
            4,
            1
          ],
          [
            4,
            0
          ],
          [
            3,
            0
          ]
        ]
      },
      {
        "id": "blue",
        "color": "#007AFF",
        "colorName": "Blue",
        "bgTint": "rgba(0, 122, 255, 0.22)",
        "start": [
          4,
          4
        ],
        "end": [
          4,
          2
        ],
        "solution": [
          [
            4,
            4
          ],
          [
            3,
            4
          ],
          [
            3,
            3
          ],
          [
            4,
            3
          ],
          [
            4,
            2
          ]
        ]
      }
    ]
  },
  {
    "level": 7,
    "size": 5,
    "pairs": [
      {
        "id": "yellow",
        "color": "#FFCC00",
        "colorName": "Yellow",
        "bgTint": "rgba(255, 204, 0, 0.22)",
        "start": [
          1,
          2
        ],
        "end": [
          2,
          0
        ],
        "solution": [
          [
            1,
            2
          ],
          [
            1,
            3
          ],
          [
            2,
            3
          ],
          [
            2,
            2
          ],
          [
            2,
            1
          ],
          [
            2,
            0
          ]
        ]
      },
      {
        "id": "red",
        "color": "#FF2D55",
        "colorName": "Red",
        "bgTint": "rgba(255, 45, 85, 0.22)",
        "start": [
          0,
          3
        ],
        "end": [
          1,
          1
        ],
        "solution": [
          [
            0,
            3
          ],
          [
            0,
            2
          ],
          [
            0,
            1
          ],
          [
            0,
            0
          ],
          [
            1,
            0
          ],
          [
            1,
            1
          ]
        ]
      },
      {
        "id": "blue",
        "color": "#007AFF",
        "colorName": "Blue",
        "bgTint": "rgba(0, 122, 255, 0.22)",
        "start": [
          0,
          4
        ],
        "end": [
          3,
          4
        ],
        "solution": [
          [
            0,
            4
          ],
          [
            1,
            4
          ],
          [
            2,
            4
          ],
          [
            3,
            4
          ]
        ]
      },
      {
        "id": "green",
        "color": "#34C759",
        "colorName": "Green",
        "bgTint": "rgba(52, 199, 89, 0.22)",
        "start": [
          4,
          4
        ],
        "end": [
          4,
          2
        ],
        "solution": [
          [
            4,
            4
          ],
          [
            4,
            3
          ],
          [
            3,
            3
          ],
          [
            3,
            2
          ],
          [
            3,
            1
          ],
          [
            3,
            0
          ],
          [
            4,
            0
          ],
          [
            4,
            1
          ],
          [
            4,
            2
          ]
        ]
      }
    ]
  },
  {
    "level": 8,
    "size": 5,
    "pairs": [
      {
        "id": "yellow",
        "color": "#FFCC00",
        "colorName": "Yellow",
        "bgTint": "rgba(255, 204, 0, 0.22)",
        "start": [
          2,
          0
        ],
        "end": [
          1,
          2
        ],
        "solution": [
          [
            2,
            0
          ],
          [
            1,
            0
          ],
          [
            0,
            0
          ],
          [
            0,
            1
          ],
          [
            1,
            1
          ],
          [
            2,
            1
          ],
          [
            2,
            2
          ],
          [
            1,
            2
          ]
        ]
      },
      {
        "id": "red",
        "color": "#FF2D55",
        "colorName": "Red",
        "bgTint": "rgba(255, 45, 85, 0.22)",
        "start": [
          0,
          2
        ],
        "end": [
          4,
          4
        ],
        "solution": [
          [
            0,
            2
          ],
          [
            0,
            3
          ],
          [
            0,
            4
          ],
          [
            1,
            4
          ],
          [
            1,
            3
          ],
          [
            2,
            3
          ],
          [
            2,
            4
          ],
          [
            3,
            4
          ],
          [
            4,
            4
          ]
        ]
      },
      {
        "id": "blue",
        "color": "#007AFF",
        "colorName": "Blue",
        "bgTint": "rgba(0, 122, 255, 0.22)",
        "start": [
          3,
          0
        ],
        "end": [
          3,
          1
        ],
        "solution": [
          [
            3,
            0
          ],
          [
            4,
            0
          ],
          [
            4,
            1
          ],
          [
            4,
            2
          ],
          [
            4,
            3
          ],
          [
            3,
            3
          ],
          [
            3,
            2
          ],
          [
            3,
            1
          ]
        ]
      }
    ]
  },
  {
    "level": 9,
    "size": 5,
    "pairs": [
      {
        "id": "yellow",
        "color": "#FFCC00",
        "colorName": "Yellow",
        "bgTint": "rgba(255, 204, 0, 0.22)",
        "start": [
          1,
          4
        ],
        "end": [
          3,
          0
        ],
        "solution": [
          [
            1,
            4
          ],
          [
            1,
            3
          ],
          [
            1,
            2
          ],
          [
            1,
            1
          ],
          [
            1,
            0
          ],
          [
            2,
            0
          ],
          [
            3,
            0
          ]
        ]
      },
      {
        "id": "red",
        "color": "#FF2D55",
        "colorName": "Red",
        "bgTint": "rgba(255, 45, 85, 0.22)",
        "start": [
          4,
          0
        ],
        "end": [
          2,
          1
        ],
        "solution": [
          [
            4,
            0
          ],
          [
            4,
            1
          ],
          [
            4,
            2
          ],
          [
            3,
            2
          ],
          [
            3,
            1
          ],
          [
            2,
            1
          ]
        ]
      },
      {
        "id": "blue",
        "color": "#007AFF",
        "colorName": "Blue",
        "bgTint": "rgba(0, 122, 255, 0.22)",
        "start": [
          2,
          2
        ],
        "end": [
          2,
          4
        ],
        "solution": [
          [
            2,
            2
          ],
          [
            2,
            3
          ],
          [
            3,
            3
          ],
          [
            4,
            3
          ],
          [
            4,
            4
          ],
          [
            3,
            4
          ],
          [
            2,
            4
          ]
        ]
      },
      {
        "id": "green",
        "color": "#34C759",
        "colorName": "Green",
        "bgTint": "rgba(52, 199, 89, 0.22)",
        "start": [
          0,
          4
        ],
        "end": [
          0,
          0
        ],
        "solution": [
          [
            0,
            4
          ],
          [
            0,
            3
          ],
          [
            0,
            2
          ],
          [
            0,
            1
          ],
          [
            0,
            0
          ]
        ]
      }
    ]
  },
  {
    "level": 10,
    "size": 5,
    "pairs": [
      {
        "id": "yellow",
        "color": "#FFCC00",
        "colorName": "Yellow",
        "bgTint": "rgba(255, 204, 0, 0.22)",
        "start": [
          4,
          1
        ],
        "end": [
          1,
          3
        ],
        "solution": [
          [
            4,
            1
          ],
          [
            4,
            2
          ],
          [
            3,
            2
          ],
          [
            3,
            1
          ],
          [
            2,
            1
          ],
          [
            2,
            2
          ],
          [
            2,
            3
          ],
          [
            3,
            3
          ],
          [
            4,
            3
          ],
          [
            4,
            4
          ],
          [
            3,
            4
          ],
          [
            2,
            4
          ],
          [
            1,
            4
          ],
          [
            0,
            4
          ],
          [
            0,
            3
          ],
          [
            1,
            3
          ]
        ]
      },
      {
        "id": "red",
        "color": "#FF2D55",
        "colorName": "Red",
        "bgTint": "rgba(255, 45, 85, 0.22)",
        "start": [
          2,
          0
        ],
        "end": [
          4,
          0
        ],
        "solution": [
          [
            2,
            0
          ],
          [
            3,
            0
          ],
          [
            4,
            0
          ]
        ]
      },
      {
        "id": "blue",
        "color": "#007AFF",
        "colorName": "Blue",
        "bgTint": "rgba(0, 122, 255, 0.22)",
        "start": [
          0,
          1
        ],
        "end": [
          0,
          0
        ],
        "solution": [
          [
            0,
            1
          ],
          [
            0,
            2
          ],
          [
            1,
            2
          ],
          [
            1,
            1
          ],
          [
            1,
            0
          ],
          [
            0,
            0
          ]
        ]
      }
    ]
  },
  {
    "level": 11,
    "size": 6,
    "pairs": [
      {
        "id": "yellow",
        "color": "#FFCC00",
        "colorName": "Yellow",
        "bgTint": "rgba(255, 204, 0, 0.22)",
        "start": [
          1,
          3
        ],
        "end": [
          0,
          5
        ],
        "solution": [
          [
            1,
            3
          ],
          [
            0,
            3
          ],
          [
            0,
            4
          ],
          [
            0,
            5
          ]
        ]
      },
      {
        "id": "red",
        "color": "#FF2D55",
        "colorName": "Red",
        "bgTint": "rgba(255, 45, 85, 0.22)",
        "start": [
          1,
          5
        ],
        "end": [
          3,
          4
        ],
        "solution": [
          [
            1,
            5
          ],
          [
            2,
            5
          ],
          [
            3,
            5
          ],
          [
            3,
            4
          ]
        ]
      },
      {
        "id": "blue",
        "color": "#007AFF",
        "colorName": "Blue",
        "bgTint": "rgba(0, 122, 255, 0.22)",
        "start": [
          1,
          4
        ],
        "end": [
          3,
          2
        ],
        "solution": [
          [
            1,
            4
          ],
          [
            2,
            4
          ],
          [
            2,
            3
          ],
          [
            3,
            3
          ],
          [
            4,
            3
          ],
          [
            4,
            2
          ],
          [
            3,
            2
          ]
        ]
      },
      {
        "id": "green",
        "color": "#34C759",
        "colorName": "Green",
        "bgTint": "rgba(52, 199, 89, 0.22)",
        "start": [
          4,
          4
        ],
        "end": [
          4,
          1
        ],
        "solution": [
          [
            4,
            4
          ],
          [
            4,
            5
          ],
          [
            5,
            5
          ],
          [
            5,
            4
          ],
          [
            5,
            3
          ],
          [
            5,
            2
          ],
          [
            5,
            1
          ],
          [
            5,
            0
          ],
          [
            4,
            0
          ],
          [
            4,
            1
          ]
        ]
      },
      {
        "id": "orange",
        "color": "#FF9500",
        "colorName": "Orange",
        "bgTint": "rgba(255, 149, 0, 0.22)",
        "start": [
          2,
          0
        ],
        "end": [
          0,
          0
        ],
        "solution": [
          [
            2,
            0
          ],
          [
            3,
            0
          ],
          [
            3,
            1
          ],
          [
            2,
            1
          ],
          [
            2,
            2
          ],
          [
            1,
            2
          ],
          [
            0,
            2
          ],
          [
            0,
            1
          ],
          [
            1,
            1
          ],
          [
            1,
            0
          ],
          [
            0,
            0
          ]
        ]
      }
    ]
  },
  {
    "level": 12,
    "size": 6,
    "pairs": [
      {
        "id": "yellow",
        "color": "#FFCC00",
        "colorName": "Yellow",
        "bgTint": "rgba(255, 204, 0, 0.22)",
        "start": [
          0,
          4
        ],
        "end": [
          3,
          1
        ],
        "solution": [
          [
            0,
            4
          ],
          [
            0,
            3
          ],
          [
            0,
            2
          ],
          [
            0,
            1
          ],
          [
            0,
            0
          ],
          [
            1,
            0
          ],
          [
            2,
            0
          ],
          [
            3,
            0
          ],
          [
            4,
            0
          ],
          [
            5,
            0
          ],
          [
            5,
            1
          ],
          [
            4,
            1
          ],
          [
            3,
            1
          ]
        ]
      },
      {
        "id": "red",
        "color": "#FF2D55",
        "colorName": "Red",
        "bgTint": "rgba(255, 45, 85, 0.22)",
        "start": [
          5,
          2
        ],
        "end": [
          5,
          5
        ],
        "solution": [
          [
            5,
            2
          ],
          [
            4,
            2
          ],
          [
            3,
            2
          ],
          [
            3,
            3
          ],
          [
            4,
            3
          ],
          [
            5,
            3
          ],
          [
            5,
            4
          ],
          [
            5,
            5
          ]
        ]
      },
      {
        "id": "blue",
        "color": "#007AFF",
        "colorName": "Blue",
        "bgTint": "rgba(0, 122, 255, 0.22)",
        "start": [
          4,
          5
        ],
        "end": [
          2,
          3
        ],
        "solution": [
          [
            4,
            5
          ],
          [
            4,
            4
          ],
          [
            3,
            4
          ],
          [
            3,
            5
          ],
          [
            2,
            5
          ],
          [
            2,
            4
          ],
          [
            2,
            3
          ]
        ]
      },
      {
        "id": "green",
        "color": "#34C759",
        "colorName": "Green",
        "bgTint": "rgba(52, 199, 89, 0.22)",
        "start": [
          2,
          2
        ],
        "end": [
          0,
          5
        ],
        "solution": [
          [
            2,
            2
          ],
          [
            2,
            1
          ],
          [
            1,
            1
          ],
          [
            1,
            2
          ],
          [
            1,
            3
          ],
          [
            1,
            4
          ],
          [
            1,
            5
          ],
          [
            0,
            5
          ]
        ]
      }
    ]
  },
  {
    "level": 13,
    "size": 6,
    "pairs": [
      {
        "id": "yellow",
        "color": "#FFCC00",
        "colorName": "Yellow",
        "bgTint": "rgba(255, 204, 0, 0.22)",
        "start": [
          3,
          3
        ],
        "end": [
          2,
          4
        ],
        "solution": [
          [
            3,
            3
          ],
          [
            3,
            2
          ],
          [
            3,
            1
          ],
          [
            2,
            1
          ],
          [
            2,
            2
          ],
          [
            2,
            3
          ],
          [
            2,
            4
          ]
        ]
      },
      {
        "id": "red",
        "color": "#FF2D55",
        "colorName": "Red",
        "bgTint": "rgba(255, 45, 85, 0.22)",
        "start": [
          2,
          0
        ],
        "end": [
          5,
          0
        ],
        "solution": [
          [
            2,
            0
          ],
          [
            3,
            0
          ],
          [
            4,
            0
          ],
          [
            5,
            0
          ]
        ]
      },
      {
        "id": "blue",
        "color": "#007AFF",
        "colorName": "Blue",
        "bgTint": "rgba(0, 122, 255, 0.22)",
        "start": [
          0,
          3
        ],
        "end": [
          4,
          3
        ],
        "solution": [
          [
            0,
            3
          ],
          [
            0,
            4
          ],
          [
            0,
            5
          ],
          [
            1,
            5
          ],
          [
            2,
            5
          ],
          [
            3,
            5
          ],
          [
            3,
            4
          ],
          [
            4,
            4
          ],
          [
            4,
            5
          ],
          [
            5,
            5
          ],
          [
            5,
            4
          ],
          [
            5,
            3
          ],
          [
            4,
            3
          ]
        ]
      },
      {
        "id": "green",
        "color": "#34C759",
        "colorName": "Green",
        "bgTint": "rgba(52, 199, 89, 0.22)",
        "start": [
          1,
          4
        ],
        "end": [
          1,
          1
        ],
        "solution": [
          [
            1,
            4
          ],
          [
            1,
            3
          ],
          [
            1,
            2
          ],
          [
            0,
            2
          ],
          [
            0,
            1
          ],
          [
            0,
            0
          ],
          [
            1,
            0
          ],
          [
            1,
            1
          ]
        ]
      },
      {
        "id": "orange",
        "color": "#FF9500",
        "colorName": "Orange",
        "bgTint": "rgba(255, 149, 0, 0.22)",
        "start": [
          5,
          2
        ],
        "end": [
          5,
          1
        ],
        "solution": [
          [
            5,
            2
          ],
          [
            4,
            2
          ],
          [
            4,
            1
          ],
          [
            5,
            1
          ]
        ]
      }
    ]
  },
  {
    "level": 14,
    "size": 6,
    "pairs": [
      {
        "id": "yellow",
        "color": "#FFCC00",
        "colorName": "Yellow",
        "bgTint": "rgba(255, 204, 0, 0.22)",
        "start": [
          1,
          1
        ],
        "end": [
          2,
          0
        ],
        "solution": [
          [
            1,
            1
          ],
          [
            2,
            1
          ],
          [
            3,
            1
          ],
          [
            3,
            0
          ],
          [
            2,
            0
          ]
        ]
      },
      {
        "id": "red",
        "color": "#FF2D55",
        "colorName": "Red",
        "bgTint": "rgba(255, 45, 85, 0.22)",
        "start": [
          1,
          0
        ],
        "end": [
          4,
          5
        ],
        "solution": [
          [
            1,
            0
          ],
          [
            0,
            0
          ],
          [
            0,
            1
          ],
          [
            0,
            2
          ],
          [
            0,
            3
          ],
          [
            0,
            4
          ],
          [
            0,
            5
          ],
          [
            1,
            5
          ],
          [
            2,
            5
          ],
          [
            3,
            5
          ],
          [
            3,
            4
          ],
          [
            4,
            4
          ],
          [
            5,
            4
          ],
          [
            5,
            5
          ],
          [
            4,
            5
          ]
        ]
      },
      {
        "id": "blue",
        "color": "#007AFF",
        "colorName": "Blue",
        "bgTint": "rgba(0, 122, 255, 0.22)",
        "start": [
          5,
          3
        ],
        "end": [
          5,
          0
        ],
        "solution": [
          [
            5,
            3
          ],
          [
            5,
            2
          ],
          [
            5,
            1
          ],
          [
            4,
            1
          ],
          [
            4,
            0
          ],
          [
            5,
            0
          ]
        ]
      },
      {
        "id": "green",
        "color": "#34C759",
        "colorName": "Green",
        "bgTint": "rgba(52, 199, 89, 0.22)",
        "start": [
          4,
          3
        ],
        "end": [
          3,
          3
        ],
        "solution": [
          [
            4,
            3
          ],
          [
            4,
            2
          ],
          [
            3,
            2
          ],
          [
            2,
            2
          ],
          [
            1,
            2
          ],
          [
            1,
            3
          ],
          [
            1,
            4
          ],
          [
            2,
            4
          ],
          [
            2,
            3
          ],
          [
            3,
            3
          ]
        ]
      }
    ]
  },
  {
    "level": 15,
    "size": 6,
    "pairs": [
      {
        "id": "yellow",
        "color": "#FFCC00",
        "colorName": "Yellow",
        "bgTint": "rgba(255, 204, 0, 0.22)",
        "start": [
          2,
          1
        ],
        "end": [
          5,
          0
        ],
        "solution": [
          [
            2,
            1
          ],
          [
            2,
            0
          ],
          [
            3,
            0
          ],
          [
            4,
            0
          ],
          [
            5,
            0
          ]
        ]
      },
      {
        "id": "red",
        "color": "#FF2D55",
        "colorName": "Red",
        "bgTint": "rgba(255, 45, 85, 0.22)",
        "start": [
          3,
          1
        ],
        "end": [
          5,
          5
        ],
        "solution": [
          [
            3,
            1
          ],
          [
            4,
            1
          ],
          [
            5,
            1
          ],
          [
            5,
            2
          ],
          [
            4,
            2
          ],
          [
            4,
            3
          ],
          [
            5,
            3
          ],
          [
            5,
            4
          ],
          [
            5,
            5
          ]
        ]
      },
      {
        "id": "blue",
        "color": "#007AFF",
        "colorName": "Blue",
        "bgTint": "rgba(0, 122, 255, 0.22)",
        "start": [
          4,
          4
        ],
        "end": [
          2,
          2
        ],
        "solution": [
          [
            4,
            4
          ],
          [
            4,
            5
          ],
          [
            3,
            5
          ],
          [
            3,
            4
          ],
          [
            3,
            3
          ],
          [
            3,
            2
          ],
          [
            2,
            2
          ]
        ]
      },
      {
        "id": "green",
        "color": "#34C759",
        "colorName": "Green",
        "bgTint": "rgba(52, 199, 89, 0.22)",
        "start": [
          1,
          4
        ],
        "end": [
          0,
          0
        ],
        "solution": [
          [
            1,
            4
          ],
          [
            1,
            5
          ],
          [
            0,
            5
          ],
          [
            0,
            4
          ],
          [
            0,
            3
          ],
          [
            0,
            2
          ],
          [
            0,
            1
          ],
          [
            0,
            0
          ]
        ]
      },
      {
        "id": "orange",
        "color": "#FF9500",
        "colorName": "Orange",
        "bgTint": "rgba(255, 149, 0, 0.22)",
        "start": [
          1,
          0
        ],
        "end": [
          2,
          5
        ],
        "solution": [
          [
            1,
            0
          ],
          [
            1,
            1
          ],
          [
            1,
            2
          ],
          [
            1,
            3
          ],
          [
            2,
            3
          ],
          [
            2,
            4
          ],
          [
            2,
            5
          ]
        ]
      }
    ]
  },
  {
    "level": 16,
    "size": 6,
    "pairs": [
      {
        "id": "yellow",
        "color": "#FFCC00",
        "colorName": "Yellow",
        "bgTint": "rgba(255, 204, 0, 0.22)",
        "start": [
          2,
          3
        ],
        "end": [
          2,
          1
        ],
        "solution": [
          [
            2,
            3
          ],
          [
            3,
            3
          ],
          [
            3,
            2
          ],
          [
            2,
            2
          ],
          [
            1,
            2
          ],
          [
            1,
            1
          ],
          [
            2,
            1
          ]
        ]
      },
      {
        "id": "red",
        "color": "#FF2D55",
        "colorName": "Red",
        "bgTint": "rgba(255, 45, 85, 0.22)",
        "start": [
          1,
          5
        ],
        "end": [
          5,
          3
        ],
        "solution": [
          [
            1,
            5
          ],
          [
            0,
            5
          ],
          [
            0,
            4
          ],
          [
            1,
            4
          ],
          [
            2,
            4
          ],
          [
            2,
            5
          ],
          [
            3,
            5
          ],
          [
            4,
            5
          ],
          [
            5,
            5
          ],
          [
            5,
            4
          ],
          [
            5,
            3
          ]
        ]
      },
      {
        "id": "blue",
        "color": "#007AFF",
        "colorName": "Blue",
        "bgTint": "rgba(0, 122, 255, 0.22)",
        "start": [
          5,
          2
        ],
        "end": [
          1,
          3
        ],
        "solution": [
          [
            5,
            2
          ],
          [
            5,
            1
          ],
          [
            5,
            0
          ],
          [
            4,
            0
          ],
          [
            3,
            0
          ],
          [
            2,
            0
          ],
          [
            1,
            0
          ],
          [
            0,
            0
          ],
          [
            0,
            1
          ],
          [
            0,
            2
          ],
          [
            0,
            3
          ],
          [
            1,
            3
          ]
        ]
      },
      {
        "id": "green",
        "color": "#34C759",
        "colorName": "Green",
        "bgTint": "rgba(52, 199, 89, 0.22)",
        "start": [
          3,
          4
        ],
        "end": [
          3,
          1
        ],
        "solution": [
          [
            3,
            4
          ],
          [
            4,
            4
          ],
          [
            4,
            3
          ],
          [
            4,
            2
          ],
          [
            4,
            1
          ],
          [
            3,
            1
          ]
        ]
      }
    ]
  },
  {
    "level": 17,
    "size": 6,
    "pairs": [
      {
        "id": "yellow",
        "color": "#FFCC00",
        "colorName": "Yellow",
        "bgTint": "rgba(255, 204, 0, 0.22)",
        "start": [
          3,
          5
        ],
        "end": [
          4,
          3
        ],
        "solution": [
          [
            3,
            5
          ],
          [
            4,
            5
          ],
          [
            4,
            4
          ],
          [
            3,
            4
          ],
          [
            3,
            3
          ],
          [
            2,
            3
          ],
          [
            2,
            2
          ],
          [
            3,
            2
          ],
          [
            4,
            2
          ],
          [
            4,
            3
          ]
        ]
      },
      {
        "id": "red",
        "color": "#FF2D55",
        "colorName": "Red",
        "bgTint": "rgba(255, 45, 85, 0.22)",
        "start": [
          5,
          3
        ],
        "end": [
          5,
          5
        ],
        "solution": [
          [
            5,
            3
          ],
          [
            5,
            4
          ],
          [
            5,
            5
          ]
        ]
      },
      {
        "id": "blue",
        "color": "#007AFF",
        "colorName": "Blue",
        "bgTint": "rgba(0, 122, 255, 0.22)",
        "start": [
          0,
          4
        ],
        "end": [
          2,
          5
        ],
        "solution": [
          [
            0,
            4
          ],
          [
            0,
            5
          ],
          [
            1,
            5
          ],
          [
            1,
            4
          ],
          [
            2,
            4
          ],
          [
            2,
            5
          ]
        ]
      },
      {
        "id": "green",
        "color": "#34C759",
        "colorName": "Green",
        "bgTint": "rgba(52, 199, 89, 0.22)",
        "start": [
          0,
          2
        ],
        "end": [
          5,
          0
        ],
        "solution": [
          [
            0,
            2
          ],
          [
            0,
            1
          ],
          [
            0,
            0
          ],
          [
            1,
            0
          ],
          [
            2,
            0
          ],
          [
            3,
            0
          ],
          [
            4,
            0
          ],
          [
            5,
            0
          ]
        ]
      },
      {
        "id": "orange",
        "color": "#FF9500",
        "colorName": "Orange",
        "bgTint": "rgba(255, 149, 0, 0.22)",
        "start": [
          0,
          3
        ],
        "end": [
          5,
          2
        ],
        "solution": [
          [
            0,
            3
          ],
          [
            1,
            3
          ],
          [
            1,
            2
          ],
          [
            1,
            1
          ],
          [
            2,
            1
          ],
          [
            3,
            1
          ],
          [
            4,
            1
          ],
          [
            5,
            1
          ],
          [
            5,
            2
          ]
        ]
      }
    ]
  },
  {
    "level": 18,
    "size": 6,
    "pairs": [
      {
        "id": "yellow",
        "color": "#FFCC00",
        "colorName": "Yellow",
        "bgTint": "rgba(255, 204, 0, 0.22)",
        "start": [
          0,
          4
        ],
        "end": [
          2,
          2
        ],
        "solution": [
          [
            0,
            4
          ],
          [
            0,
            5
          ],
          [
            1,
            5
          ],
          [
            1,
            4
          ],
          [
            1,
            3
          ],
          [
            2,
            3
          ],
          [
            2,
            2
          ]
        ]
      },
      {
        "id": "red",
        "color": "#FF2D55",
        "colorName": "Red",
        "bgTint": "rgba(255, 45, 85, 0.22)",
        "start": [
          3,
          5
        ],
        "end": [
          3,
          1
        ],
        "solution": [
          [
            3,
            5
          ],
          [
            2,
            5
          ],
          [
            2,
            4
          ],
          [
            3,
            4
          ],
          [
            3,
            3
          ],
          [
            3,
            2
          ],
          [
            4,
            2
          ],
          [
            4,
            1
          ],
          [
            3,
            1
          ]
        ]
      },
      {
        "id": "blue",
        "color": "#007AFF",
        "colorName": "Blue",
        "bgTint": "rgba(0, 122, 255, 0.22)",
        "start": [
          1,
          2
        ],
        "end": [
          4,
          5
        ],
        "solution": [
          [
            1,
            2
          ],
          [
            1,
            1
          ],
          [
            2,
            1
          ],
          [
            2,
            0
          ],
          [
            3,
            0
          ],
          [
            4,
            0
          ],
          [
            5,
            0
          ],
          [
            5,
            1
          ],
          [
            5,
            2
          ],
          [
            5,
            3
          ],
          [
            4,
            3
          ],
          [
            4,
            4
          ],
          [
            5,
            4
          ],
          [
            5,
            5
          ],
          [
            4,
            5
          ]
        ]
      },
      {
        "id": "green",
        "color": "#34C759",
        "colorName": "Green",
        "bgTint": "rgba(52, 199, 89, 0.22)",
        "start": [
          1,
          0
        ],
        "end": [
          0,
          3
        ],
        "solution": [
          [
            1,
            0
          ],
          [
            0,
            0
          ],
          [
            0,
            1
          ],
          [
            0,
            2
          ],
          [
            0,
            3
          ]
        ]
      }
    ]
  },
  {
    "level": 19,
    "size": 6,
    "pairs": [
      {
        "id": "yellow",
        "color": "#FFCC00",
        "colorName": "Yellow",
        "bgTint": "rgba(255, 204, 0, 0.22)",
        "start": [
          5,
          3
        ],
        "end": [
          5,
          0
        ],
        "solution": [
          [
            5,
            3
          ],
          [
            4,
            3
          ],
          [
            4,
            2
          ],
          [
            5,
            2
          ],
          [
            5,
            1
          ],
          [
            5,
            0
          ]
        ]
      },
      {
        "id": "red",
        "color": "#FF2D55",
        "colorName": "Red",
        "bgTint": "rgba(255, 45, 85, 0.22)",
        "start": [
          1,
          1
        ],
        "end": [
          0,
          4
        ],
        "solution": [
          [
            1,
            1
          ],
          [
            2,
            1
          ],
          [
            2,
            0
          ],
          [
            1,
            0
          ],
          [
            0,
            0
          ],
          [
            0,
            1
          ],
          [
            0,
            2
          ],
          [
            0,
            3
          ],
          [
            1,
            3
          ],
          [
            1,
            4
          ],
          [
            1,
            5
          ],
          [
            0,
            5
          ],
          [
            0,
            4
          ]
        ]
      },
      {
        "id": "blue",
        "color": "#007AFF",
        "colorName": "Blue",
        "bgTint": "rgba(0, 122, 255, 0.22)",
        "start": [
          5,
          4
        ],
        "end": [
          5,
          5
        ],
        "solution": [
          [
            5,
            4
          ],
          [
            4,
            4
          ],
          [
            4,
            5
          ],
          [
            5,
            5
          ]
        ]
      },
      {
        "id": "green",
        "color": "#34C759",
        "colorName": "Green",
        "bgTint": "rgba(52, 199, 89, 0.22)",
        "start": [
          1,
          2
        ],
        "end": [
          3,
          0
        ],
        "solution": [
          [
            1,
            2
          ],
          [
            2,
            2
          ],
          [
            3,
            2
          ],
          [
            3,
            1
          ],
          [
            4,
            1
          ],
          [
            4,
            0
          ],
          [
            3,
            0
          ]
        ]
      },
      {
        "id": "orange",
        "color": "#FF9500",
        "colorName": "Orange",
        "bgTint": "rgba(255, 149, 0, 0.22)",
        "start": [
          2,
          3
        ],
        "end": [
          3,
          5
        ],
        "solution": [
          [
            2,
            3
          ],
          [
            3,
            3
          ],
          [
            3,
            4
          ],
          [
            2,
            4
          ],
          [
            2,
            5
          ],
          [
            3,
            5
          ]
        ]
      }
    ]
  },
  {
    "level": 20,
    "size": 6,
    "pairs": [
      {
        "id": "yellow",
        "color": "#FFCC00",
        "colorName": "Yellow",
        "bgTint": "rgba(255, 204, 0, 0.22)",
        "start": [
          2,
          0
        ],
        "end": [
          5,
          3
        ],
        "solution": [
          [
            2,
            0
          ],
          [
            2,
            1
          ],
          [
            2,
            2
          ],
          [
            3,
            2
          ],
          [
            3,
            1
          ],
          [
            3,
            0
          ],
          [
            4,
            0
          ],
          [
            5,
            0
          ],
          [
            5,
            1
          ],
          [
            4,
            1
          ],
          [
            4,
            2
          ],
          [
            5,
            2
          ],
          [
            5,
            3
          ]
        ]
      },
      {
        "id": "red",
        "color": "#FF2D55",
        "colorName": "Red",
        "bgTint": "rgba(255, 45, 85, 0.22)",
        "start": [
          0,
          3
        ],
        "end": [
          1,
          1
        ],
        "solution": [
          [
            0,
            3
          ],
          [
            1,
            3
          ],
          [
            1,
            2
          ],
          [
            1,
            1
          ]
        ]
      },
      {
        "id": "blue",
        "color": "#007AFF",
        "colorName": "Blue",
        "bgTint": "rgba(0, 122, 255, 0.22)",
        "start": [
          4,
          3
        ],
        "end": [
          4,
          5
        ],
        "solution": [
          [
            4,
            3
          ],
          [
            3,
            3
          ],
          [
            2,
            3
          ],
          [
            2,
            4
          ],
          [
            1,
            4
          ],
          [
            0,
            4
          ],
          [
            0,
            5
          ],
          [
            1,
            5
          ],
          [
            2,
            5
          ],
          [
            3,
            5
          ],
          [
            3,
            4
          ],
          [
            4,
            4
          ],
          [
            5,
            4
          ],
          [
            5,
            5
          ],
          [
            4,
            5
          ]
        ]
      },
      {
        "id": "green",
        "color": "#34C759",
        "colorName": "Green",
        "bgTint": "rgba(52, 199, 89, 0.22)",
        "start": [
          1,
          0
        ],
        "end": [
          0,
          2
        ],
        "solution": [
          [
            1,
            0
          ],
          [
            0,
            0
          ],
          [
            0,
            1
          ],
          [
            0,
            2
          ]
        ]
      }
    ]
  },
  {
    "level": 21,
    "size": 7,
    "pairs": [
      {
        "id": "yellow",
        "color": "#FFCC00",
        "colorName": "Yellow",
        "bgTint": "rgba(255, 204, 0, 0.22)",
        "start": [
          4,
          3
        ],
        "end": [
          6,
          4
        ],
        "solution": [
          [
            4,
            3
          ],
          [
            4,
            2
          ],
          [
            3,
            2
          ],
          [
            3,
            1
          ],
          [
            4,
            1
          ],
          [
            5,
            1
          ],
          [
            5,
            2
          ],
          [
            6,
            2
          ],
          [
            6,
            3
          ],
          [
            6,
            4
          ]
        ]
      },
      {
        "id": "red",
        "color": "#FF2D55",
        "colorName": "Red",
        "bgTint": "rgba(255, 45, 85, 0.22)",
        "start": [
          0,
          0
        ],
        "end": [
          2,
          2
        ],
        "solution": [
          [
            0,
            0
          ],
          [
            1,
            0
          ],
          [
            1,
            1
          ],
          [
            0,
            1
          ],
          [
            0,
            2
          ],
          [
            1,
            2
          ],
          [
            2,
            2
          ]
        ]
      },
      {
        "id": "blue",
        "color": "#007AFF",
        "colorName": "Blue",
        "bgTint": "rgba(0, 122, 255, 0.22)",
        "start": [
          5,
          3
        ],
        "end": [
          4,
          6
        ],
        "solution": [
          [
            5,
            3
          ],
          [
            5,
            4
          ],
          [
            4,
            4
          ],
          [
            4,
            5
          ],
          [
            5,
            5
          ],
          [
            6,
            5
          ],
          [
            6,
            6
          ],
          [
            5,
            6
          ],
          [
            4,
            6
          ]
        ]
      },
      {
        "id": "green",
        "color": "#34C759",
        "colorName": "Green",
        "bgTint": "rgba(52, 199, 89, 0.22)",
        "start": [
          3,
          3
        ],
        "end": [
          1,
          6
        ],
        "solution": [
          [
            3,
            3
          ],
          [
            2,
            3
          ],
          [
            1,
            3
          ],
          [
            0,
            3
          ],
          [
            0,
            4
          ],
          [
            0,
            5
          ],
          [
            0,
            6
          ],
          [
            1,
            6
          ]
        ]
      },
      {
        "id": "orange",
        "color": "#FF9500",
        "colorName": "Orange",
        "bgTint": "rgba(255, 149, 0, 0.22)",
        "start": [
          1,
          4
        ],
        "end": [
          1,
          5
        ],
        "solution": [
          [
            1,
            4
          ],
          [
            2,
            4
          ],
          [
            3,
            4
          ],
          [
            3,
            5
          ],
          [
            3,
            6
          ],
          [
            2,
            6
          ],
          [
            2,
            5
          ],
          [
            1,
            5
          ]
        ]
      },
      {
        "id": "purple",
        "color": "#AF52DE",
        "colorName": "Purple",
        "bgTint": "rgba(175, 82, 222, 0.22)",
        "start": [
          2,
          1
        ],
        "end": [
          6,
          1
        ],
        "solution": [
          [
            2,
            1
          ],
          [
            2,
            0
          ],
          [
            3,
            0
          ],
          [
            4,
            0
          ],
          [
            5,
            0
          ],
          [
            6,
            0
          ],
          [
            6,
            1
          ]
        ]
      }
    ]
  },
  {
    "level": 22,
    "size": 7,
    "pairs": [
      {
        "id": "yellow",
        "color": "#FFCC00",
        "colorName": "Yellow",
        "bgTint": "rgba(255, 204, 0, 0.22)",
        "start": [
          6,
          6
        ],
        "end": [
          4,
          3
        ],
        "solution": [
          [
            6,
            6
          ],
          [
            6,
            5
          ],
          [
            6,
            4
          ],
          [
            5,
            4
          ],
          [
            4,
            4
          ],
          [
            3,
            4
          ],
          [
            3,
            3
          ],
          [
            3,
            2
          ],
          [
            3,
            1
          ],
          [
            4,
            1
          ],
          [
            4,
            2
          ],
          [
            4,
            3
          ]
        ]
      },
      {
        "id": "red",
        "color": "#FF2D55",
        "colorName": "Red",
        "bgTint": "rgba(255, 45, 85, 0.22)",
        "start": [
          3,
          0
        ],
        "end": [
          6,
          2
        ],
        "solution": [
          [
            3,
            0
          ],
          [
            4,
            0
          ],
          [
            5,
            0
          ],
          [
            6,
            0
          ],
          [
            6,
            1
          ],
          [
            5,
            1
          ],
          [
            5,
            2
          ],
          [
            5,
            3
          ],
          [
            6,
            3
          ],
          [
            6,
            2
          ]
        ]
      },
      {
        "id": "blue",
        "color": "#007AFF",
        "colorName": "Blue",
        "bgTint": "rgba(0, 122, 255, 0.22)",
        "start": [
          1,
          0
        ],
        "end": [
          0,
          6
        ],
        "solution": [
          [
            1,
            0
          ],
          [
            2,
            0
          ],
          [
            2,
            1
          ],
          [
            2,
            2
          ],
          [
            2,
            3
          ],
          [
            2,
            4
          ],
          [
            2,
            5
          ],
          [
            3,
            5
          ],
          [
            3,
            6
          ],
          [
            2,
            6
          ],
          [
            1,
            6
          ],
          [
            1,
            5
          ],
          [
            0,
            5
          ],
          [
            0,
            6
          ]
        ]
      },
      {
        "id": "green",
        "color": "#34C759",
        "colorName": "Green",
        "bgTint": "rgba(52, 199, 89, 0.22)",
        "start": [
          0,
          4
        ],
        "end": [
          0,
          0
        ],
        "solution": [
          [
            0,
            4
          ],
          [
            1,
            4
          ],
          [
            1,
            3
          ],
          [
            0,
            3
          ],
          [
            0,
            2
          ],
          [
            1,
            2
          ],
          [
            1,
            1
          ],
          [
            0,
            1
          ],
          [
            0,
            0
          ]
        ]
      },
      {
        "id": "orange",
        "color": "#FF9500",
        "colorName": "Orange",
        "bgTint": "rgba(255, 149, 0, 0.22)",
        "start": [
          5,
          5
        ],
        "end": [
          5,
          6
        ],
        "solution": [
          [
            5,
            5
          ],
          [
            4,
            5
          ],
          [
            4,
            6
          ],
          [
            5,
            6
          ]
        ]
      }
    ]
  },
  {
    "level": 23,
    "size": 7,
    "pairs": [
      {
        "id": "yellow",
        "color": "#FFCC00",
        "colorName": "Yellow",
        "bgTint": "rgba(255, 204, 0, 0.22)",
        "start": [
          3,
          5
        ],
        "end": [
          5,
          5
        ],
        "solution": [
          [
            3,
            5
          ],
          [
            4,
            5
          ],
          [
            4,
            6
          ],
          [
            5,
            6
          ],
          [
            6,
            6
          ],
          [
            6,
            5
          ],
          [
            5,
            5
          ]
        ]
      },
      {
        "id": "red",
        "color": "#FF2D55",
        "colorName": "Red",
        "bgTint": "rgba(255, 45, 85, 0.22)",
        "start": [
          2,
          1
        ],
        "end": [
          6,
          0
        ],
        "solution": [
          [
            2,
            1
          ],
          [
            1,
            1
          ],
          [
            1,
            0
          ],
          [
            2,
            0
          ],
          [
            3,
            0
          ],
          [
            4,
            0
          ],
          [
            5,
            0
          ],
          [
            6,
            0
          ]
        ]
      },
      {
        "id": "blue",
        "color": "#007AFF",
        "colorName": "Blue",
        "bgTint": "rgba(0, 122, 255, 0.22)",
        "start": [
          3,
          6
        ],
        "end": [
          2,
          3
        ],
        "solution": [
          [
            3,
            6
          ],
          [
            2,
            6
          ],
          [
            1,
            6
          ],
          [
            0,
            6
          ],
          [
            0,
            5
          ],
          [
            1,
            5
          ],
          [
            2,
            5
          ],
          [
            2,
            4
          ],
          [
            2,
            3
          ]
        ]
      },
      {
        "id": "green",
        "color": "#34C759",
        "colorName": "Green",
        "bgTint": "rgba(52, 199, 89, 0.22)",
        "start": [
          5,
          3
        ],
        "end": [
          6,
          1
        ],
        "solution": [
          [
            5,
            3
          ],
          [
            5,
            4
          ],
          [
            6,
            4
          ],
          [
            6,
            3
          ],
          [
            6,
            2
          ],
          [
            5,
            2
          ],
          [
            5,
            1
          ],
          [
            6,
            1
          ]
        ]
      },
      {
        "id": "orange",
        "color": "#FF9500",
        "colorName": "Orange",
        "bgTint": "rgba(255, 149, 0, 0.22)",
        "start": [
          3,
          3
        ],
        "end": [
          3,
          1
        ],
        "solution": [
          [
            3,
            3
          ],
          [
            3,
            4
          ],
          [
            4,
            4
          ],
          [
            4,
            3
          ],
          [
            4,
            2
          ],
          [
            4,
            1
          ],
          [
            3,
            1
          ]
        ]
      },
      {
        "id": "purple",
        "color": "#AF52DE",
        "colorName": "Purple",
        "bgTint": "rgba(175, 82, 222, 0.22)",
        "start": [
          3,
          2
        ],
        "end": [
          0,
          0
        ],
        "solution": [
          [
            3,
            2
          ],
          [
            2,
            2
          ],
          [
            1,
            2
          ],
          [
            1,
            3
          ],
          [
            1,
            4
          ],
          [
            0,
            4
          ],
          [
            0,
            3
          ],
          [
            0,
            2
          ],
          [
            0,
            1
          ],
          [
            0,
            0
          ]
        ]
      }
    ]
  },
  {
    "level": 24,
    "size": 7,
    "pairs": [
      {
        "id": "yellow",
        "color": "#FFCC00",
        "colorName": "Yellow",
        "bgTint": "rgba(255, 204, 0, 0.22)",
        "start": [
          2,
          0
        ],
        "end": [
          5,
          1
        ],
        "solution": [
          [
            2,
            0
          ],
          [
            3,
            0
          ],
          [
            4,
            0
          ],
          [
            5,
            0
          ],
          [
            6,
            0
          ],
          [
            6,
            1
          ],
          [
            6,
            2
          ],
          [
            5,
            2
          ],
          [
            5,
            1
          ]
        ]
      },
      {
        "id": "red",
        "color": "#FF2D55",
        "colorName": "Red",
        "bgTint": "rgba(255, 45, 85, 0.22)",
        "start": [
          4,
          1
        ],
        "end": [
          5,
          5
        ],
        "solution": [
          [
            4,
            1
          ],
          [
            3,
            1
          ],
          [
            2,
            1
          ],
          [
            2,
            2
          ],
          [
            2,
            3
          ],
          [
            2,
            4
          ],
          [
            2,
            5
          ],
          [
            2,
            6
          ],
          [
            3,
            6
          ],
          [
            4,
            6
          ],
          [
            5,
            6
          ],
          [
            6,
            6
          ],
          [
            6,
            5
          ],
          [
            5,
            5
          ]
        ]
      },
      {
        "id": "blue",
        "color": "#007AFF",
        "colorName": "Blue",
        "bgTint": "rgba(0, 122, 255, 0.22)",
        "start": [
          0,
          1
        ],
        "end": [
          1,
          1
        ],
        "solution": [
          [
            0,
            1
          ],
          [
            0,
            0
          ],
          [
            1,
            0
          ],
          [
            1,
            1
          ]
        ]
      },
      {
        "id": "green",
        "color": "#34C759",
        "colorName": "Green",
        "bgTint": "rgba(52, 199, 89, 0.22)",
        "start": [
          4,
          3
        ],
        "end": [
          6,
          4
        ],
        "solution": [
          [
            4,
            3
          ],
          [
            4,
            2
          ],
          [
            3,
            2
          ],
          [
            3,
            3
          ],
          [
            3,
            4
          ],
          [
            3,
            5
          ],
          [
            4,
            5
          ],
          [
            4,
            4
          ],
          [
            5,
            4
          ],
          [
            5,
            3
          ],
          [
            6,
            3
          ],
          [
            6,
            4
          ]
        ]
      },
      {
        "id": "orange",
        "color": "#FF9500",
        "colorName": "Orange",
        "bgTint": "rgba(255, 149, 0, 0.22)",
        "start": [
          0,
          2
        ],
        "end": [
          1,
          6
        ],
        "solution": [
          [
            0,
            2
          ],
          [
            1,
            2
          ],
          [
            1,
            3
          ],
          [
            0,
            3
          ],
          [
            0,
            4
          ],
          [
            1,
            4
          ],
          [
            1,
            5
          ],
          [
            0,
            5
          ],
          [
            0,
            6
          ],
          [
            1,
            6
          ]
        ]
      }
    ]
  },
  {
    "level": 25,
    "size": 7,
    "pairs": [
      {
        "id": "yellow",
        "color": "#FFCC00",
        "colorName": "Yellow",
        "bgTint": "rgba(255, 204, 0, 0.22)",
        "start": [
          0,
          3
        ],
        "end": [
          0,
          6
        ],
        "solution": [
          [
            0,
            3
          ],
          [
            0,
            4
          ],
          [
            0,
            5
          ],
          [
            0,
            6
          ]
        ]
      },
      {
        "id": "red",
        "color": "#FF2D55",
        "colorName": "Red",
        "bgTint": "rgba(255, 45, 85, 0.22)",
        "start": [
          6,
          2
        ],
        "end": [
          3,
          4
        ],
        "solution": [
          [
            6,
            2
          ],
          [
            6,
            3
          ],
          [
            5,
            3
          ],
          [
            5,
            2
          ],
          [
            5,
            1
          ],
          [
            4,
            1
          ],
          [
            4,
            2
          ],
          [
            4,
            3
          ],
          [
            4,
            4
          ],
          [
            3,
            4
          ]
        ]
      },
      {
        "id": "blue",
        "color": "#007AFF",
        "colorName": "Blue",
        "bgTint": "rgba(0, 122, 255, 0.22)",
        "start": [
          0,
          2
        ],
        "end": [
          1,
          0
        ],
        "solution": [
          [
            0,
            2
          ],
          [
            0,
            1
          ],
          [
            0,
            0
          ],
          [
            1,
            0
          ]
        ]
      },
      {
        "id": "green",
        "color": "#34C759",
        "colorName": "Green",
        "bgTint": "rgba(52, 199, 89, 0.22)",
        "start": [
          3,
          3
        ],
        "end": [
          6,
          1
        ],
        "solution": [
          [
            3,
            3
          ],
          [
            2,
            3
          ],
          [
            2,
            2
          ],
          [
            3,
            2
          ],
          [
            3,
            1
          ],
          [
            3,
            0
          ],
          [
            4,
            0
          ],
          [
            5,
            0
          ],
          [
            6,
            0
          ],
          [
            6,
            1
          ]
        ]
      },
      {
        "id": "orange",
        "color": "#FF9500",
        "colorName": "Orange",
        "bgTint": "rgba(255, 149, 0, 0.22)",
        "start": [
          2,
          4
        ],
        "end": [
          5,
          4
        ],
        "solution": [
          [
            2,
            4
          ],
          [
            1,
            4
          ],
          [
            1,
            5
          ],
          [
            1,
            6
          ],
          [
            2,
            6
          ],
          [
            2,
            5
          ],
          [
            3,
            5
          ],
          [
            3,
            6
          ],
          [
            4,
            6
          ],
          [
            4,
            5
          ],
          [
            5,
            5
          ],
          [
            5,
            6
          ],
          [
            6,
            6
          ],
          [
            6,
            5
          ],
          [
            6,
            4
          ],
          [
            5,
            4
          ]
        ]
      },
      {
        "id": "purple",
        "color": "#AF52DE",
        "colorName": "Purple",
        "bgTint": "rgba(175, 82, 222, 0.22)",
        "start": [
          1,
          3
        ],
        "end": [
          2,
          0
        ],
        "solution": [
          [
            1,
            3
          ],
          [
            1,
            2
          ],
          [
            1,
            1
          ],
          [
            2,
            1
          ],
          [
            2,
            0
          ]
        ]
      }
    ]
  },
  {
    "level": 26,
    "size": 7,
    "pairs": [
      {
        "id": "yellow",
        "color": "#FFCC00",
        "colorName": "Yellow",
        "bgTint": "rgba(255, 204, 0, 0.22)",
        "start": [
          5,
          3
        ],
        "end": [
          0,
          2
        ],
        "solution": [
          [
            5,
            3
          ],
          [
            5,
            4
          ],
          [
            5,
            5
          ],
          [
            5,
            6
          ],
          [
            4,
            6
          ],
          [
            3,
            6
          ],
          [
            2,
            6
          ],
          [
            1,
            6
          ],
          [
            0,
            6
          ],
          [
            0,
            5
          ],
          [
            0,
            4
          ],
          [
            0,
            3
          ],
          [
            0,
            2
          ]
        ]
      },
      {
        "id": "red",
        "color": "#FF2D55",
        "colorName": "Red",
        "bgTint": "rgba(255, 45, 85, 0.22)",
        "start": [
          1,
          0
        ],
        "end": [
          3,
          2
        ],
        "solution": [
          [
            1,
            0
          ],
          [
            2,
            0
          ],
          [
            3,
            0
          ],
          [
            3,
            1
          ],
          [
            2,
            1
          ],
          [
            2,
            2
          ],
          [
            2,
            3
          ],
          [
            2,
            4
          ],
          [
            3,
            4
          ],
          [
            3,
            3
          ],
          [
            3,
            2
          ]
        ]
      },
      {
        "id": "blue",
        "color": "#007AFF",
        "colorName": "Blue",
        "bgTint": "rgba(0, 122, 255, 0.22)",
        "start": [
          6,
          6
        ],
        "end": [
          5,
          0
        ],
        "solution": [
          [
            6,
            6
          ],
          [
            6,
            5
          ],
          [
            6,
            4
          ],
          [
            6,
            3
          ],
          [
            6,
            2
          ],
          [
            6,
            1
          ],
          [
            6,
            0
          ],
          [
            5,
            0
          ]
        ]
      },
      {
        "id": "green",
        "color": "#34C759",
        "colorName": "Green",
        "bgTint": "rgba(52, 199, 89, 0.22)",
        "start": [
          4,
          5
        ],
        "end": [
          4,
          0
        ],
        "solution": [
          [
            4,
            5
          ],
          [
            4,
            4
          ],
          [
            4,
            3
          ],
          [
            4,
            2
          ],
          [
            5,
            2
          ],
          [
            5,
            1
          ],
          [
            4,
            1
          ],
          [
            4,
            0
          ]
        ]
      },
      {
        "id": "orange",
        "color": "#FF9500",
        "colorName": "Orange",
        "bgTint": "rgba(255, 149, 0, 0.22)",
        "start": [
          0,
          0
        ],
        "end": [
          3,
          5
        ],
        "solution": [
          [
            0,
            0
          ],
          [
            0,
            1
          ],
          [
            1,
            1
          ],
          [
            1,
            2
          ],
          [
            1,
            3
          ],
          [
            1,
            4
          ],
          [
            1,
            5
          ],
          [
            2,
            5
          ],
          [
            3,
            5
          ]
        ]
      }
    ]
  },
  {
    "level": 27,
    "size": 7,
    "pairs": [
      {
        "id": "yellow",
        "color": "#FFCC00",
        "colorName": "Yellow",
        "bgTint": "rgba(255, 204, 0, 0.22)",
        "start": [
          6,
          5
        ],
        "end": [
          0,
          5
        ],
        "solution": [
          [
            6,
            5
          ],
          [
            6,
            6
          ],
          [
            5,
            6
          ],
          [
            4,
            6
          ],
          [
            3,
            6
          ],
          [
            2,
            6
          ],
          [
            1,
            6
          ],
          [
            0,
            6
          ],
          [
            0,
            5
          ]
        ]
      },
      {
        "id": "red",
        "color": "#FF2D55",
        "colorName": "Red",
        "bgTint": "rgba(255, 45, 85, 0.22)",
        "start": [
          2,
          1
        ],
        "end": [
          0,
          3
        ],
        "solution": [
          [
            2,
            1
          ],
          [
            2,
            2
          ],
          [
            1,
            2
          ],
          [
            1,
            1
          ],
          [
            1,
            0
          ],
          [
            0,
            0
          ],
          [
            0,
            1
          ],
          [
            0,
            2
          ],
          [
            0,
            3
          ]
        ]
      },
      {
        "id": "blue",
        "color": "#007AFF",
        "colorName": "Blue",
        "bgTint": "rgba(0, 122, 255, 0.22)",
        "start": [
          4,
          3
        ],
        "end": [
          1,
          3
        ],
        "solution": [
          [
            4,
            3
          ],
          [
            4,
            2
          ],
          [
            3,
            2
          ],
          [
            3,
            3
          ],
          [
            3,
            4
          ],
          [
            2,
            4
          ],
          [
            2,
            3
          ],
          [
            1,
            3
          ]
        ]
      },
      {
        "id": "green",
        "color": "#34C759",
        "colorName": "Green",
        "bgTint": "rgba(52, 199, 89, 0.22)",
        "start": [
          2,
          0
        ],
        "end": [
          6,
          0
        ],
        "solution": [
          [
            2,
            0
          ],
          [
            3,
            0
          ],
          [
            3,
            1
          ],
          [
            4,
            1
          ],
          [
            4,
            0
          ],
          [
            5,
            0
          ],
          [
            6,
            0
          ]
        ]
      },
      {
        "id": "orange",
        "color": "#FF9500",
        "colorName": "Orange",
        "bgTint": "rgba(255, 149, 0, 0.22)",
        "start": [
          5,
          5
        ],
        "end": [
          0,
          4
        ],
        "solution": [
          [
            5,
            5
          ],
          [
            5,
            4
          ],
          [
            4,
            4
          ],
          [
            4,
            5
          ],
          [
            3,
            5
          ],
          [
            2,
            5
          ],
          [
            1,
            5
          ],
          [
            1,
            4
          ],
          [
            0,
            4
          ]
        ]
      },
      {
        "id": "purple",
        "color": "#AF52DE",
        "colorName": "Purple",
        "bgTint": "rgba(175, 82, 222, 0.22)",
        "start": [
          6,
          4
        ],
        "end": [
          6,
          2
        ],
        "solution": [
          [
            6,
            4
          ],
          [
            6,
            3
          ],
          [
            5,
            3
          ],
          [
            5,
            2
          ],
          [
            5,
            1
          ],
          [
            6,
            1
          ],
          [
            6,
            2
          ]
        ]
      }
    ]
  },
  {
    "level": 28,
    "size": 7,
    "pairs": [
      {
        "id": "yellow",
        "color": "#FFCC00",
        "colorName": "Yellow",
        "bgTint": "rgba(255, 204, 0, 0.22)",
        "start": [
          2,
          5
        ],
        "end": [
          3,
          5
        ],
        "solution": [
          [
            2,
            5
          ],
          [
            2,
            6
          ],
          [
            3,
            6
          ],
          [
            3,
            5
          ]
        ]
      },
      {
        "id": "red",
        "color": "#FF2D55",
        "colorName": "Red",
        "bgTint": "rgba(255, 45, 85, 0.22)",
        "start": [
          1,
          5
        ],
        "end": [
          2,
          4
        ],
        "solution": [
          [
            1,
            5
          ],
          [
            1,
            6
          ],
          [
            0,
            6
          ],
          [
            0,
            5
          ],
          [
            0,
            4
          ],
          [
            0,
            3
          ],
          [
            1,
            3
          ],
          [
            1,
            4
          ],
          [
            2,
            4
          ]
        ]
      },
      {
        "id": "blue",
        "color": "#007AFF",
        "colorName": "Blue",
        "bgTint": "rgba(0, 122, 255, 0.22)",
        "start": [
          5,
          4
        ],
        "end": [
          5,
          3
        ],
        "solution": [
          [
            5,
            4
          ],
          [
            5,
            5
          ],
          [
            4,
            5
          ],
          [
            4,
            6
          ],
          [
            5,
            6
          ],
          [
            6,
            6
          ],
          [
            6,
            5
          ],
          [
            6,
            4
          ],
          [
            6,
            3
          ],
          [
            6,
            2
          ],
          [
            6,
            1
          ],
          [
            6,
            0
          ],
          [
            5,
            0
          ],
          [
            5,
            1
          ],
          [
            5,
            2
          ],
          [
            5,
            3
          ]
        ]
      },
      {
        "id": "green",
        "color": "#34C759",
        "colorName": "Green",
        "bgTint": "rgba(52, 199, 89, 0.22)",
        "start": [
          3,
          2
        ],
        "end": [
          3,
          1
        ],
        "solution": [
          [
            3,
            2
          ],
          [
            3,
            3
          ],
          [
            3,
            4
          ],
          [
            4,
            4
          ],
          [
            4,
            3
          ],
          [
            4,
            2
          ],
          [
            4,
            1
          ],
          [
            4,
            0
          ],
          [
            3,
            0
          ],
          [
            2,
            0
          ],
          [
            2,
            1
          ],
          [
            3,
            1
          ]
        ]
      },
      {
        "id": "orange",
        "color": "#FF9500",
        "colorName": "Orange",
        "bgTint": "rgba(255, 149, 0, 0.22)",
        "start": [
          0,
          0
        ],
        "end": [
          2,
          3
        ],
        "solution": [
          [
            0,
            0
          ],
          [
            1,
            0
          ],
          [
            1,
            1
          ],
          [
            0,
            1
          ],
          [
            0,
            2
          ],
          [
            1,
            2
          ],
          [
            2,
            2
          ],
          [
            2,
            3
          ]
        ]
      }
    ]
  },
  {
    "level": 29,
    "size": 7,
    "pairs": [
      {
        "id": "yellow",
        "color": "#FFCC00",
        "colorName": "Yellow",
        "bgTint": "rgba(255, 204, 0, 0.22)",
        "start": [
          1,
          5
        ],
        "end": [
          0,
          0
        ],
        "solution": [
          [
            1,
            5
          ],
          [
            1,
            6
          ],
          [
            0,
            6
          ],
          [
            0,
            5
          ],
          [
            0,
            4
          ],
          [
            0,
            3
          ],
          [
            0,
            2
          ],
          [
            0,
            1
          ],
          [
            0,
            0
          ]
        ]
      },
      {
        "id": "red",
        "color": "#FF2D55",
        "colorName": "Red",
        "bgTint": "rgba(255, 45, 85, 0.22)",
        "start": [
          5,
          6
        ],
        "end": [
          6,
          6
        ],
        "solution": [
          [
            5,
            6
          ],
          [
            4,
            6
          ],
          [
            4,
            5
          ],
          [
            5,
            5
          ],
          [
            6,
            5
          ],
          [
            6,
            6
          ]
        ]
      },
      {
        "id": "blue",
        "color": "#007AFF",
        "colorName": "Blue",
        "bgTint": "rgba(0, 122, 255, 0.22)",
        "start": [
          5,
          2
        ],
        "end": [
          4,
          0
        ],
        "solution": [
          [
            5,
            2
          ],
          [
            5,
            3
          ],
          [
            5,
            4
          ],
          [
            6,
            4
          ],
          [
            6,
            3
          ],
          [
            6,
            2
          ],
          [
            6,
            1
          ],
          [
            6,
            0
          ],
          [
            5,
            0
          ],
          [
            5,
            1
          ],
          [
            4,
            1
          ],
          [
            4,
            0
          ]
        ]
      },
      {
        "id": "green",
        "color": "#34C759",
        "colorName": "Green",
        "bgTint": "rgba(52, 199, 89, 0.22)",
        "start": [
          3,
          5
        ],
        "end": [
          2,
          3
        ],
        "solution": [
          [
            3,
            5
          ],
          [
            3,
            6
          ],
          [
            2,
            6
          ],
          [
            2,
            5
          ],
          [
            2,
            4
          ],
          [
            1,
            4
          ],
          [
            1,
            3
          ],
          [
            2,
            3
          ]
        ]
      },
      {
        "id": "orange",
        "color": "#FF9500",
        "colorName": "Orange",
        "bgTint": "rgba(255, 149, 0, 0.22)",
        "start": [
          4,
          2
        ],
        "end": [
          3,
          2
        ],
        "solution": [
          [
            4,
            2
          ],
          [
            4,
            3
          ],
          [
            4,
            4
          ],
          [
            3,
            4
          ],
          [
            3,
            3
          ],
          [
            3,
            2
          ]
        ]
      },
      {
        "id": "purple",
        "color": "#AF52DE",
        "colorName": "Purple",
        "bgTint": "rgba(175, 82, 222, 0.22)",
        "start": [
          1,
          1
        ],
        "end": [
          1,
          2
        ],
        "solution": [
          [
            1,
            1
          ],
          [
            1,
            0
          ],
          [
            2,
            0
          ],
          [
            3,
            0
          ],
          [
            3,
            1
          ],
          [
            2,
            1
          ],
          [
            2,
            2
          ],
          [
            1,
            2
          ]
        ]
      }
    ]
  },
  {
    "level": 30,
    "size": 7,
    "pairs": [
      {
        "id": "yellow",
        "color": "#FFCC00",
        "colorName": "Yellow",
        "bgTint": "rgba(255, 204, 0, 0.22)",
        "start": [
          3,
          0
        ],
        "end": [
          0,
          6
        ],
        "solution": [
          [
            3,
            0
          ],
          [
            2,
            0
          ],
          [
            1,
            0
          ],
          [
            0,
            0
          ],
          [
            0,
            1
          ],
          [
            0,
            2
          ],
          [
            0,
            3
          ],
          [
            0,
            4
          ],
          [
            0,
            5
          ],
          [
            1,
            5
          ],
          [
            2,
            5
          ],
          [
            2,
            6
          ],
          [
            1,
            6
          ],
          [
            0,
            6
          ]
        ]
      },
      {
        "id": "red",
        "color": "#FF2D55",
        "colorName": "Red",
        "bgTint": "rgba(255, 45, 85, 0.22)",
        "start": [
          6,
          0
        ],
        "end": [
          3,
          5
        ],
        "solution": [
          [
            6,
            0
          ],
          [
            6,
            1
          ],
          [
            6,
            2
          ],
          [
            6,
            3
          ],
          [
            6,
            4
          ],
          [
            6,
            5
          ],
          [
            6,
            6
          ],
          [
            5,
            6
          ],
          [
            4,
            6
          ],
          [
            3,
            6
          ],
          [
            3,
            5
          ]
        ]
      },
      {
        "id": "blue",
        "color": "#007AFF",
        "colorName": "Blue",
        "bgTint": "rgba(0, 122, 255, 0.22)",
        "start": [
          5,
          0
        ],
        "end": [
          4,
          0
        ],
        "solution": [
          [
            5,
            0
          ],
          [
            5,
            1
          ],
          [
            4,
            1
          ],
          [
            4,
            0
          ]
        ]
      },
      {
        "id": "green",
        "color": "#34C759",
        "colorName": "Green",
        "bgTint": "rgba(52, 199, 89, 0.22)",
        "start": [
          3,
          2
        ],
        "end": [
          3,
          4
        ],
        "solution": [
          [
            3,
            2
          ],
          [
            3,
            1
          ],
          [
            2,
            1
          ],
          [
            1,
            1
          ],
          [
            1,
            2
          ],
          [
            2,
            2
          ],
          [
            2,
            3
          ],
          [
            1,
            3
          ],
          [
            1,
            4
          ],
          [
            2,
            4
          ],
          [
            3,
            4
          ]
        ]
      },
      {
        "id": "orange",
        "color": "#FF9500",
        "colorName": "Orange",
        "bgTint": "rgba(255, 149, 0, 0.22)",
        "start": [
          3,
          3
        ],
        "end": [
          5,
          5
        ],
        "solution": [
          [
            3,
            3
          ],
          [
            4,
            3
          ],
          [
            4,
            2
          ],
          [
            5,
            2
          ],
          [
            5,
            3
          ],
          [
            5,
            4
          ],
          [
            4,
            4
          ],
          [
            4,
            5
          ],
          [
            5,
            5
          ]
        ]
      }
    ]
  },
  {
    "level": 31,
    "size": 7,
    "pairs": [
      {
        "id": "yellow",
        "color": "#FFCC00",
        "colorName": "Yellow",
        "bgTint": "rgba(255, 204, 0, 0.22)",
        "start": [
          0,
          3
        ],
        "end": [
          0,
          0
        ],
        "solution": [
          [
            0,
            3
          ],
          [
            0,
            2
          ],
          [
            1,
            2
          ],
          [
            1,
            3
          ],
          [
            2,
            3
          ],
          [
            2,
            2
          ],
          [
            2,
            1
          ],
          [
            3,
            1
          ],
          [
            3,
            0
          ],
          [
            2,
            0
          ],
          [
            1,
            0
          ],
          [
            1,
            1
          ],
          [
            0,
            1
          ],
          [
            0,
            0
          ]
        ]
      },
      {
        "id": "red",
        "color": "#FF2D55",
        "colorName": "Red",
        "bgTint": "rgba(255, 45, 85, 0.22)",
        "start": [
          4,
          1
        ],
        "end": [
          6,
          0
        ],
        "solution": [
          [
            4,
            1
          ],
          [
            4,
            0
          ],
          [
            5,
            0
          ],
          [
            6,
            0
          ]
        ]
      },
      {
        "id": "blue",
        "color": "#007AFF",
        "colorName": "Blue",
        "bgTint": "rgba(0, 122, 255, 0.22)",
        "start": [
          6,
          3
        ],
        "end": [
          6,
          1
        ],
        "solution": [
          [
            6,
            3
          ],
          [
            6,
            2
          ],
          [
            6,
            1
          ]
        ]
      },
      {
        "id": "green",
        "color": "#34C759",
        "colorName": "Green",
        "bgTint": "rgba(52, 199, 89, 0.22)",
        "start": [
          1,
          5
        ],
        "end": [
          4,
          2
        ],
        "solution": [
          [
            1,
            5
          ],
          [
            0,
            5
          ],
          [
            0,
            4
          ],
          [
            1,
            4
          ],
          [
            2,
            4
          ],
          [
            3,
            4
          ],
          [
            4,
            4
          ],
          [
            4,
            3
          ],
          [
            3,
            3
          ],
          [
            3,
            2
          ],
          [
            4,
            2
          ]
        ]
      },
      {
        "id": "orange",
        "color": "#FF9500",
        "colorName": "Orange",
        "bgTint": "rgba(255, 149, 0, 0.22)",
        "start": [
          5,
          1
        ],
        "end": [
          6,
          4
        ],
        "solution": [
          [
            5,
            1
          ],
          [
            5,
            2
          ],
          [
            5,
            3
          ],
          [
            5,
            4
          ],
          [
            5,
            5
          ],
          [
            4,
            5
          ],
          [
            4,
            6
          ],
          [
            5,
            6
          ],
          [
            6,
            6
          ],
          [
            6,
            5
          ],
          [
            6,
            4
          ]
        ]
      },
      {
        "id": "purple",
        "color": "#AF52DE",
        "colorName": "Purple",
        "bgTint": "rgba(175, 82, 222, 0.22)",
        "start": [
          0,
          6
        ],
        "end": [
          2,
          5
        ],
        "solution": [
          [
            0,
            6
          ],
          [
            1,
            6
          ],
          [
            2,
            6
          ],
          [
            3,
            6
          ],
          [
            3,
            5
          ],
          [
            2,
            5
          ]
        ]
      }
    ]
  },
  {
    "level": 32,
    "size": 7,
    "pairs": [
      {
        "id": "yellow",
        "color": "#FFCC00",
        "colorName": "Yellow",
        "bgTint": "rgba(255, 204, 0, 0.22)",
        "start": [
          2,
          5
        ],
        "end": [
          3,
          5
        ],
        "solution": [
          [
            2,
            5
          ],
          [
            2,
            6
          ],
          [
            3,
            6
          ],
          [
            3,
            5
          ]
        ]
      },
      {
        "id": "red",
        "color": "#FF2D55",
        "colorName": "Red",
        "bgTint": "rgba(255, 45, 85, 0.22)",
        "start": [
          1,
          5
        ],
        "end": [
          2,
          4
        ],
        "solution": [
          [
            1,
            5
          ],
          [
            1,
            6
          ],
          [
            0,
            6
          ],
          [
            0,
            5
          ],
          [
            0,
            4
          ],
          [
            0,
            3
          ],
          [
            1,
            3
          ],
          [
            1,
            4
          ],
          [
            2,
            4
          ]
        ]
      },
      {
        "id": "blue",
        "color": "#007AFF",
        "colorName": "Blue",
        "bgTint": "rgba(0, 122, 255, 0.22)",
        "start": [
          5,
          4
        ],
        "end": [
          5,
          3
        ],
        "solution": [
          [
            5,
            4
          ],
          [
            5,
            5
          ],
          [
            4,
            5
          ],
          [
            4,
            6
          ],
          [
            5,
            6
          ],
          [
            6,
            6
          ],
          [
            6,
            5
          ],
          [
            6,
            4
          ],
          [
            6,
            3
          ],
          [
            6,
            2
          ],
          [
            6,
            1
          ],
          [
            6,
            0
          ],
          [
            5,
            0
          ],
          [
            5,
            1
          ],
          [
            5,
            2
          ],
          [
            5,
            3
          ]
        ]
      },
      {
        "id": "green",
        "color": "#34C759",
        "colorName": "Green",
        "bgTint": "rgba(52, 199, 89, 0.22)",
        "start": [
          3,
          2
        ],
        "end": [
          3,
          1
        ],
        "solution": [
          [
            3,
            2
          ],
          [
            3,
            3
          ],
          [
            3,
            4
          ],
          [
            4,
            4
          ],
          [
            4,
            3
          ],
          [
            4,
            2
          ],
          [
            4,
            1
          ],
          [
            4,
            0
          ],
          [
            3,
            0
          ],
          [
            2,
            0
          ],
          [
            2,
            1
          ],
          [
            3,
            1
          ]
        ]
      },
      {
        "id": "orange",
        "color": "#FF9500",
        "colorName": "Orange",
        "bgTint": "rgba(255, 149, 0, 0.22)",
        "start": [
          0,
          0
        ],
        "end": [
          2,
          3
        ],
        "solution": [
          [
            0,
            0
          ],
          [
            1,
            0
          ],
          [
            1,
            1
          ],
          [
            0,
            1
          ],
          [
            0,
            2
          ],
          [
            1,
            2
          ],
          [
            2,
            2
          ],
          [
            2,
            3
          ]
        ]
      }
    ]
  },
  {
    "level": 33,
    "size": 8,
    "pairs": [
      {
        "id": "yellow",
        "color": "#FFCC00",
        "colorName": "Yellow",
        "bgTint": "rgba(255, 204, 0, 0.22)",
        "start": [
          4,
          2
        ],
        "end": [
          4,
          3
        ],
        "solution": [
          [
            4,
            2
          ],
          [
            5,
            2
          ],
          [
            5,
            3
          ],
          [
            6,
            3
          ],
          [
            6,
            2
          ],
          [
            6,
            1
          ],
          [
            5,
            1
          ],
          [
            4,
            1
          ],
          [
            3,
            1
          ],
          [
            3,
            2
          ],
          [
            3,
            3
          ],
          [
            4,
            3
          ]
        ]
      },
      {
        "id": "red",
        "color": "#FF2D55",
        "colorName": "Red",
        "bgTint": "rgba(255, 45, 85, 0.22)",
        "start": [
          7,
          6
        ],
        "end": [
          3,
          7
        ],
        "solution": [
          [
            7,
            6
          ],
          [
            7,
            7
          ],
          [
            6,
            7
          ],
          [
            5,
            7
          ],
          [
            4,
            7
          ],
          [
            3,
            7
          ]
        ]
      },
      {
        "id": "blue",
        "color": "#007AFF",
        "colorName": "Blue",
        "bgTint": "rgba(0, 122, 255, 0.22)",
        "start": [
          1,
          5
        ],
        "end": [
          2,
          5
        ],
        "solution": [
          [
            1,
            5
          ],
          [
            1,
            6
          ],
          [
            2,
            6
          ],
          [
            3,
            6
          ],
          [
            4,
            6
          ],
          [
            4,
            5
          ],
          [
            3,
            5
          ],
          [
            2,
            5
          ]
        ]
      },
      {
        "id": "green",
        "color": "#34C759",
        "colorName": "Green",
        "bgTint": "rgba(52, 199, 89, 0.22)",
        "start": [
          7,
          5
        ],
        "end": [
          5,
          5
        ],
        "solution": [
          [
            7,
            5
          ],
          [
            6,
            5
          ],
          [
            6,
            6
          ],
          [
            5,
            6
          ],
          [
            5,
            5
          ]
        ]
      },
      {
        "id": "orange",
        "color": "#FF9500",
        "colorName": "Orange",
        "bgTint": "rgba(255, 149, 0, 0.22)",
        "start": [
          0,
          4
        ],
        "end": [
          2,
          7
        ],
        "solution": [
          [
            0,
            4
          ],
          [
            0,
            5
          ],
          [
            0,
            6
          ],
          [
            0,
            7
          ],
          [
            1,
            7
          ],
          [
            2,
            7
          ]
        ]
      },
      {
        "id": "purple",
        "color": "#AF52DE",
        "colorName": "Purple",
        "bgTint": "rgba(175, 82, 222, 0.22)",
        "start": [
          7,
          3
        ],
        "end": [
          1,
          0
        ],
        "solution": [
          [
            7,
            3
          ],
          [
            7,
            2
          ],
          [
            7,
            1
          ],
          [
            7,
            0
          ],
          [
            6,
            0
          ],
          [
            5,
            0
          ],
          [
            4,
            0
          ],
          [
            3,
            0
          ],
          [
            2,
            0
          ],
          [
            2,
            1
          ],
          [
            1,
            1
          ],
          [
            0,
            1
          ],
          [
            0,
            0
          ],
          [
            1,
            0
          ]
        ]
      },
      {
        "id": "cyan",
        "color": "#5AC8FA",
        "colorName": "Cyan",
        "bgTint": "rgba(90, 200, 250, 0.22)",
        "start": [
          7,
          4
        ],
        "end": [
          1,
          4
        ],
        "solution": [
          [
            7,
            4
          ],
          [
            6,
            4
          ],
          [
            5,
            4
          ],
          [
            4,
            4
          ],
          [
            3,
            4
          ],
          [
            2,
            4
          ],
          [
            2,
            3
          ],
          [
            2,
            2
          ],
          [
            1,
            2
          ],
          [
            0,
            2
          ],
          [
            0,
            3
          ],
          [
            1,
            3
          ],
          [
            1,
            4
          ]
        ]
      }
    ]
  },
  {
    "level": 34,
    "size": 8,
    "pairs": [
      {
        "id": "yellow",
        "color": "#FFCC00",
        "colorName": "Yellow",
        "bgTint": "rgba(255, 204, 0, 0.22)",
        "start": [
          6,
          5
        ],
        "end": [
          7,
          7
        ],
        "solution": [
          [
            6,
            5
          ],
          [
            7,
            5
          ],
          [
            7,
            6
          ],
          [
            6,
            6
          ],
          [
            6,
            7
          ],
          [
            7,
            7
          ]
        ]
      },
      {
        "id": "red",
        "color": "#FF2D55",
        "colorName": "Red",
        "bgTint": "rgba(255, 45, 85, 0.22)",
        "start": [
          4,
          4
        ],
        "end": [
          5,
          7
        ],
        "solution": [
          [
            4,
            4
          ],
          [
            4,
            5
          ],
          [
            4,
            6
          ],
          [
            5,
            6
          ],
          [
            5,
            7
          ]
        ]
      },
      {
        "id": "blue",
        "color": "#007AFF",
        "colorName": "Blue",
        "bgTint": "rgba(0, 122, 255, 0.22)",
        "start": [
          2,
          3
        ],
        "end": [
          7,
          2
        ],
        "solution": [
          [
            2,
            3
          ],
          [
            2,
            2
          ],
          [
            2,
            1
          ],
          [
            1,
            1
          ],
          [
            0,
            1
          ],
          [
            0,
            0
          ],
          [
            1,
            0
          ],
          [
            2,
            0
          ],
          [
            3,
            0
          ],
          [
            4,
            0
          ],
          [
            5,
            0
          ],
          [
            6,
            0
          ],
          [
            7,
            0
          ],
          [
            7,
            1
          ],
          [
            7,
            2
          ]
        ]
      },
      {
        "id": "green",
        "color": "#34C759",
        "colorName": "Green",
        "bgTint": "rgba(52, 199, 89, 0.22)",
        "start": [
          5,
          5
        ],
        "end": [
          6,
          4
        ],
        "solution": [
          [
            5,
            5
          ],
          [
            5,
            4
          ],
          [
            5,
            3
          ],
          [
            5,
            2
          ],
          [
            4,
            2
          ],
          [
            4,
            3
          ],
          [
            3,
            3
          ],
          [
            3,
            2
          ],
          [
            3,
            1
          ],
          [
            4,
            1
          ],
          [
            5,
            1
          ],
          [
            6,
            1
          ],
          [
            6,
            2
          ],
          [
            6,
            3
          ],
          [
            7,
            3
          ],
          [
            7,
            4
          ],
          [
            6,
            4
          ]
        ]
      },
      {
        "id": "orange",
        "color": "#FF9500",
        "colorName": "Orange",
        "bgTint": "rgba(255, 149, 0, 0.22)",
        "start": [
          2,
          4
        ],
        "end": [
          1,
          4
        ],
        "solution": [
          [
            2,
            4
          ],
          [
            2,
            5
          ],
          [
            2,
            6
          ],
          [
            2,
            7
          ],
          [
            1,
            7
          ],
          [
            0,
            7
          ],
          [
            0,
            6
          ],
          [
            1,
            6
          ],
          [
            1,
            5
          ],
          [
            0,
            5
          ],
          [
            0,
            4
          ],
          [
            0,
            3
          ],
          [
            0,
            2
          ],
          [
            1,
            2
          ],
          [
            1,
            3
          ],
          [
            1,
            4
          ]
        ]
      },
      {
        "id": "purple",
        "color": "#AF52DE",
        "colorName": "Purple",
        "bgTint": "rgba(175, 82, 222, 0.22)",
        "start": [
          3,
          4
        ],
        "end": [
          4,
          7
        ],
        "solution": [
          [
            3,
            4
          ],
          [
            3,
            5
          ],
          [
            3,
            6
          ],
          [
            3,
            7
          ],
          [
            4,
            7
          ]
        ]
      }
    ]
  },
  {
    "level": 35,
    "size": 8,
    "pairs": [
      {
        "id": "yellow",
        "color": "#FFCC00",
        "colorName": "Yellow",
        "bgTint": "rgba(255, 204, 0, 0.22)",
        "start": [
          7,
          4
        ],
        "end": [
          5,
          5
        ],
        "solution": [
          [
            7,
            4
          ],
          [
            7,
            5
          ],
          [
            6,
            5
          ],
          [
            5,
            5
          ]
        ]
      },
      {
        "id": "red",
        "color": "#FF2D55",
        "colorName": "Red",
        "bgTint": "rgba(255, 45, 85, 0.22)",
        "start": [
          5,
          6
        ],
        "end": [
          3,
          5
        ],
        "solution": [
          [
            5,
            6
          ],
          [
            5,
            7
          ],
          [
            4,
            7
          ],
          [
            3,
            7
          ],
          [
            2,
            7
          ],
          [
            1,
            7
          ],
          [
            0,
            7
          ],
          [
            0,
            6
          ],
          [
            0,
            5
          ],
          [
            0,
            4
          ],
          [
            1,
            4
          ],
          [
            1,
            5
          ],
          [
            1,
            6
          ],
          [
            2,
            6
          ],
          [
            2,
            5
          ],
          [
            2,
            4
          ],
          [
            3,
            4
          ],
          [
            3,
            5
          ]
        ]
      },
      {
        "id": "blue",
        "color": "#007AFF",
        "colorName": "Blue",
        "bgTint": "rgba(0, 122, 255, 0.22)",
        "start": [
          4,
          2
        ],
        "end": [
          0,
          2
        ],
        "solution": [
          [
            4,
            2
          ],
          [
            4,
            1
          ],
          [
            4,
            0
          ],
          [
            3,
            0
          ],
          [
            2,
            0
          ],
          [
            1,
            0
          ],
          [
            0,
            0
          ],
          [
            0,
            1
          ],
          [
            1,
            1
          ],
          [
            1,
            2
          ],
          [
            1,
            3
          ],
          [
            0,
            3
          ],
          [
            0,
            2
          ]
        ]
      },
      {
        "id": "green",
        "color": "#34C759",
        "colorName": "Green",
        "bgTint": "rgba(52, 199, 89, 0.22)",
        "start": [
          7,
          3
        ],
        "end": [
          6,
          2
        ],
        "solution": [
          [
            7,
            3
          ],
          [
            6,
            3
          ],
          [
            6,
            4
          ],
          [
            5,
            4
          ],
          [
            5,
            3
          ],
          [
            5,
            2
          ],
          [
            6,
            2
          ]
        ]
      },
      {
        "id": "orange",
        "color": "#FF9500",
        "colorName": "Orange",
        "bgTint": "rgba(255, 149, 0, 0.22)",
        "start": [
          6,
          6
        ],
        "end": [
          6,
          7
        ],
        "solution": [
          [
            6,
            6
          ],
          [
            7,
            6
          ],
          [
            7,
            7
          ],
          [
            6,
            7
          ]
        ]
      },
      {
        "id": "purple",
        "color": "#AF52DE",
        "colorName": "Purple",
        "bgTint": "rgba(175, 82, 222, 0.22)",
        "start": [
          3,
          6
        ],
        "end": [
          3,
          2
        ],
        "solution": [
          [
            3,
            6
          ],
          [
            4,
            6
          ],
          [
            4,
            5
          ],
          [
            4,
            4
          ],
          [
            4,
            3
          ],
          [
            3,
            3
          ],
          [
            2,
            3
          ],
          [
            2,
            2
          ],
          [
            2,
            1
          ],
          [
            3,
            1
          ],
          [
            3,
            2
          ]
        ]
      },
      {
        "id": "cyan",
        "color": "#5AC8FA",
        "colorName": "Cyan",
        "bgTint": "rgba(90, 200, 250, 0.22)",
        "start": [
          6,
          1
        ],
        "end": [
          7,
          2
        ],
        "solution": [
          [
            6,
            1
          ],
          [
            5,
            1
          ],
          [
            5,
            0
          ],
          [
            6,
            0
          ],
          [
            7,
            0
          ],
          [
            7,
            1
          ],
          [
            7,
            2
          ]
        ]
      }
    ]
  },
  {
    "level": 36,
    "size": 8,
    "pairs": [
      {
        "id": "yellow",
        "color": "#FFCC00",
        "colorName": "Yellow",
        "bgTint": "rgba(255, 204, 0, 0.22)",
        "start": [
          4,
          7
        ],
        "end": [
          6,
          6
        ],
        "solution": [
          [
            4,
            7
          ],
          [
            4,
            6
          ],
          [
            4,
            5
          ],
          [
            4,
            4
          ],
          [
            5,
            4
          ],
          [
            6,
            4
          ],
          [
            7,
            4
          ],
          [
            7,
            5
          ],
          [
            7,
            6
          ],
          [
            7,
            7
          ],
          [
            6,
            7
          ],
          [
            5,
            7
          ],
          [
            5,
            6
          ],
          [
            5,
            5
          ],
          [
            6,
            5
          ],
          [
            6,
            6
          ]
        ]
      },
      {
        "id": "red",
        "color": "#FF2D55",
        "colorName": "Red",
        "bgTint": "rgba(255, 45, 85, 0.22)",
        "start": [
          1,
          6
        ],
        "end": [
          1,
          4
        ],
        "solution": [
          [
            1,
            6
          ],
          [
            1,
            5
          ],
          [
            0,
            5
          ],
          [
            0,
            4
          ],
          [
            0,
            3
          ],
          [
            1,
            3
          ],
          [
            1,
            4
          ]
        ]
      },
      {
        "id": "blue",
        "color": "#007AFF",
        "colorName": "Blue",
        "bgTint": "rgba(0, 122, 255, 0.22)",
        "start": [
          0,
          6
        ],
        "end": [
          3,
          7
        ],
        "solution": [
          [
            0,
            6
          ],
          [
            0,
            7
          ],
          [
            1,
            7
          ],
          [
            2,
            7
          ],
          [
            2,
            6
          ],
          [
            2,
            5
          ],
          [
            2,
            4
          ],
          [
            3,
            4
          ],
          [
            3,
            5
          ],
          [
            3,
            6
          ],
          [
            3,
            7
          ]
        ]
      },
      {
        "id": "green",
        "color": "#34C759",
        "colorName": "Green",
        "bgTint": "rgba(52, 199, 89, 0.22)",
        "start": [
          1,
          1
        ],
        "end": [
          7,
          1
        ],
        "solution": [
          [
            1,
            1
          ],
          [
            1,
            2
          ],
          [
            2,
            2
          ],
          [
            2,
            1
          ],
          [
            3,
            1
          ],
          [
            4,
            1
          ],
          [
            5,
            1
          ],
          [
            5,
            2
          ],
          [
            6,
            2
          ],
          [
            6,
            1
          ],
          [
            7,
            1
          ]
        ]
      },
      {
        "id": "orange",
        "color": "#FF9500",
        "colorName": "Orange",
        "bgTint": "rgba(255, 149, 0, 0.22)",
        "start": [
          7,
          2
        ],
        "end": [
          2,
          3
        ],
        "solution": [
          [
            7,
            2
          ],
          [
            7,
            3
          ],
          [
            6,
            3
          ],
          [
            5,
            3
          ],
          [
            4,
            3
          ],
          [
            4,
            2
          ],
          [
            3,
            2
          ],
          [
            3,
            3
          ],
          [
            2,
            3
          ]
        ]
      },
      {
        "id": "purple",
        "color": "#AF52DE",
        "colorName": "Purple",
        "bgTint": "rgba(175, 82, 222, 0.22)",
        "start": [
          7,
          0
        ],
        "end": [
          0,
          2
        ],
        "solution": [
          [
            7,
            0
          ],
          [
            6,
            0
          ],
          [
            5,
            0
          ],
          [
            4,
            0
          ],
          [
            3,
            0
          ],
          [
            2,
            0
          ],
          [
            1,
            0
          ],
          [
            0,
            0
          ],
          [
            0,
            1
          ],
          [
            0,
            2
          ]
        ]
      }
    ]
  },
  {
    "level": 37,
    "size": 8,
    "pairs": [
      {
        "id": "yellow",
        "color": "#FFCC00",
        "colorName": "Yellow",
        "bgTint": "rgba(255, 204, 0, 0.22)",
        "start": [
          7,
          7
        ],
        "end": [
          7,
          5
        ],
        "solution": [
          [
            7,
            7
          ],
          [
            7,
            6
          ],
          [
            7,
            5
          ]
        ]
      },
      {
        "id": "red",
        "color": "#FF2D55",
        "colorName": "Red",
        "bgTint": "rgba(255, 45, 85, 0.22)",
        "start": [
          5,
          3
        ],
        "end": [
          4,
          3
        ],
        "solution": [
          [
            5,
            3
          ],
          [
            6,
            3
          ],
          [
            6,
            4
          ],
          [
            6,
            5
          ],
          [
            5,
            5
          ],
          [
            5,
            4
          ],
          [
            4,
            4
          ],
          [
            4,
            3
          ]
        ]
      },
      {
        "id": "blue",
        "color": "#007AFF",
        "colorName": "Blue",
        "bgTint": "rgba(0, 122, 255, 0.22)",
        "start": [
          7,
          4
        ],
        "end": [
          7,
          0
        ],
        "solution": [
          [
            7,
            4
          ],
          [
            7,
            3
          ],
          [
            7,
            2
          ],
          [
            7,
            1
          ],
          [
            7,
            0
          ]
        ]
      },
      {
        "id": "green",
        "color": "#34C759",
        "colorName": "Green",
        "bgTint": "rgba(52, 199, 89, 0.22)",
        "start": [
          4,
          2
        ],
        "end": [
          2,
          7
        ],
        "solution": [
          [
            4,
            2
          ],
          [
            4,
            1
          ],
          [
            3,
            1
          ],
          [
            3,
            2
          ],
          [
            3,
            3
          ],
          [
            3,
            4
          ],
          [
            3,
            5
          ],
          [
            2,
            5
          ],
          [
            2,
            6
          ],
          [
            3,
            6
          ],
          [
            3,
            7
          ],
          [
            2,
            7
          ]
        ]
      },
      {
        "id": "orange",
        "color": "#FF9500",
        "colorName": "Orange",
        "bgTint": "rgba(255, 149, 0, 0.22)",
        "start": [
          5,
          6
        ],
        "end": [
          4,
          5
        ],
        "solution": [
          [
            5,
            6
          ],
          [
            6,
            6
          ],
          [
            6,
            7
          ],
          [
            5,
            7
          ],
          [
            4,
            7
          ],
          [
            4,
            6
          ],
          [
            4,
            5
          ]
        ]
      },
      {
        "id": "purple",
        "color": "#AF52DE",
        "colorName": "Purple",
        "bgTint": "rgba(175, 82, 222, 0.22)",
        "start": [
          1,
          4
        ],
        "end": [
          1,
          7
        ],
        "solution": [
          [
            1,
            4
          ],
          [
            2,
            4
          ],
          [
            2,
            3
          ],
          [
            1,
            3
          ],
          [
            0,
            3
          ],
          [
            0,
            4
          ],
          [
            0,
            5
          ],
          [
            1,
            5
          ],
          [
            1,
            6
          ],
          [
            0,
            6
          ],
          [
            0,
            7
          ],
          [
            1,
            7
          ]
        ]
      },
      {
        "id": "cyan",
        "color": "#5AC8FA",
        "colorName": "Cyan",
        "bgTint": "rgba(90, 200, 250, 0.22)",
        "start": [
          5,
          1
        ],
        "end": [
          1,
          1
        ],
        "solution": [
          [
            5,
            1
          ],
          [
            5,
            2
          ],
          [
            6,
            2
          ],
          [
            6,
            1
          ],
          [
            6,
            0
          ],
          [
            5,
            0
          ],
          [
            4,
            0
          ],
          [
            3,
            0
          ],
          [
            2,
            0
          ],
          [
            2,
            1
          ],
          [
            2,
            2
          ],
          [
            1,
            2
          ],
          [
            0,
            2
          ],
          [
            0,
            1
          ],
          [
            0,
            0
          ],
          [
            1,
            0
          ],
          [
            1,
            1
          ]
        ]
      }
    ]
  },
  {
    "level": 38,
    "size": 8,
    "pairs": [
      {
        "id": "yellow",
        "color": "#FFCC00",
        "colorName": "Yellow",
        "bgTint": "rgba(255, 204, 0, 0.22)",
        "start": [
          3,
          6
        ],
        "end": [
          7,
          5
        ],
        "solution": [
          [
            3,
            6
          ],
          [
            4,
            6
          ],
          [
            4,
            5
          ],
          [
            5,
            5
          ],
          [
            5,
            6
          ],
          [
            5,
            7
          ],
          [
            6,
            7
          ],
          [
            7,
            7
          ],
          [
            7,
            6
          ],
          [
            7,
            5
          ]
        ]
      },
      {
        "id": "red",
        "color": "#FF2D55",
        "colorName": "Red",
        "bgTint": "rgba(255, 45, 85, 0.22)",
        "start": [
          3,
          5
        ],
        "end": [
          3,
          2
        ],
        "solution": [
          [
            3,
            5
          ],
          [
            3,
            4
          ],
          [
            2,
            4
          ],
          [
            1,
            4
          ],
          [
            1,
            5
          ],
          [
            2,
            5
          ],
          [
            2,
            6
          ],
          [
            1,
            6
          ],
          [
            0,
            6
          ],
          [
            0,
            5
          ],
          [
            0,
            4
          ],
          [
            0,
            3
          ],
          [
            1,
            3
          ],
          [
            2,
            3
          ],
          [
            3,
            3
          ],
          [
            3,
            2
          ]
        ]
      },
      {
        "id": "blue",
        "color": "#007AFF",
        "colorName": "Blue",
        "bgTint": "rgba(0, 122, 255, 0.22)",
        "start": [
          0,
          2
        ],
        "end": [
          1,
          1
        ],
        "solution": [
          [
            0,
            2
          ],
          [
            1,
            2
          ],
          [
            2,
            2
          ],
          [
            2,
            1
          ],
          [
            3,
            1
          ],
          [
            4,
            1
          ],
          [
            4,
            0
          ],
          [
            3,
            0
          ],
          [
            2,
            0
          ],
          [
            1,
            0
          ],
          [
            0,
            0
          ],
          [
            0,
            1
          ],
          [
            1,
            1
          ]
        ]
      },
      {
        "id": "green",
        "color": "#34C759",
        "colorName": "Green",
        "bgTint": "rgba(52, 199, 89, 0.22)",
        "start": [
          0,
          7
        ],
        "end": [
          4,
          7
        ],
        "solution": [
          [
            0,
            7
          ],
          [
            1,
            7
          ],
          [
            2,
            7
          ],
          [
            3,
            7
          ],
          [
            4,
            7
          ]
        ]
      },
      {
        "id": "orange",
        "color": "#FF9500",
        "colorName": "Orange",
        "bgTint": "rgba(255, 149, 0, 0.22)",
        "start": [
          6,
          6
        ],
        "end": [
          4,
          4
        ],
        "solution": [
          [
            6,
            6
          ],
          [
            6,
            5
          ],
          [
            6,
            4
          ],
          [
            5,
            4
          ],
          [
            4,
            4
          ]
        ]
      },
      {
        "id": "purple",
        "color": "#AF52DE",
        "colorName": "Purple",
        "bgTint": "rgba(175, 82, 222, 0.22)",
        "start": [
          7,
          4
        ],
        "end": [
          7,
          2
        ],
        "solution": [
          [
            7,
            4
          ],
          [
            7,
            3
          ],
          [
            6,
            3
          ],
          [
            5,
            3
          ],
          [
            4,
            3
          ],
          [
            4,
            2
          ],
          [
            5,
            2
          ],
          [
            5,
            1
          ],
          [
            5,
            0
          ],
          [
            6,
            0
          ],
          [
            7,
            0
          ],
          [
            7,
            1
          ],
          [
            6,
            1
          ],
          [
            6,
            2
          ],
          [
            7,
            2
          ]
        ]
      }
    ]
  },
  {
    "level": 39,
    "size": 8,
    "pairs": [
      {
        "id": "yellow",
        "color": "#FFCC00",
        "colorName": "Yellow",
        "bgTint": "rgba(255, 204, 0, 0.22)",
        "start": [
          3,
          3
        ],
        "end": [
          2,
          1
        ],
        "solution": [
          [
            3,
            3
          ],
          [
            4,
            3
          ],
          [
            4,
            2
          ],
          [
            3,
            2
          ],
          [
            2,
            2
          ],
          [
            2,
            1
          ]
        ]
      },
      {
        "id": "red",
        "color": "#FF2D55",
        "colorName": "Red",
        "bgTint": "rgba(255, 45, 85, 0.22)",
        "start": [
          3,
          4
        ],
        "end": [
          6,
          5
        ],
        "solution": [
          [
            3,
            4
          ],
          [
            4,
            4
          ],
          [
            4,
            5
          ],
          [
            5,
            5
          ],
          [
            5,
            4
          ],
          [
            5,
            3
          ],
          [
            5,
            2
          ],
          [
            5,
            1
          ],
          [
            6,
            1
          ],
          [
            6,
            2
          ],
          [
            6,
            3
          ],
          [
            6,
            4
          ],
          [
            6,
            5
          ]
        ]
      },
      {
        "id": "blue",
        "color": "#007AFF",
        "colorName": "Blue",
        "bgTint": "rgba(0, 122, 255, 0.22)",
        "start": [
          1,
          1
        ],
        "end": [
          1,
          0
        ],
        "solution": [
          [
            1,
            1
          ],
          [
            1,
            2
          ],
          [
            0,
            2
          ],
          [
            0,
            1
          ],
          [
            0,
            0
          ],
          [
            1,
            0
          ]
        ]
      },
      {
        "id": "green",
        "color": "#34C759",
        "colorName": "Green",
        "bgTint": "rgba(52, 199, 89, 0.22)",
        "start": [
          2,
          0
        ],
        "end": [
          7,
          5
        ],
        "solution": [
          [
            2,
            0
          ],
          [
            3,
            0
          ],
          [
            3,
            1
          ],
          [
            4,
            1
          ],
          [
            4,
            0
          ],
          [
            5,
            0
          ],
          [
            6,
            0
          ],
          [
            7,
            0
          ],
          [
            7,
            1
          ],
          [
            7,
            2
          ],
          [
            7,
            3
          ],
          [
            7,
            4
          ],
          [
            7,
            5
          ]
        ]
      },
      {
        "id": "orange",
        "color": "#FF9500",
        "colorName": "Orange",
        "bgTint": "rgba(255, 149, 0, 0.22)",
        "start": [
          1,
          7
        ],
        "end": [
          0,
          7
        ],
        "solution": [
          [
            1,
            7
          ],
          [
            1,
            6
          ],
          [
            1,
            5
          ],
          [
            0,
            5
          ],
          [
            0,
            6
          ],
          [
            0,
            7
          ]
        ]
      },
      {
        "id": "purple",
        "color": "#AF52DE",
        "colorName": "Purple",
        "bgTint": "rgba(175, 82, 222, 0.22)",
        "start": [
          2,
          5
        ],
        "end": [
          6,
          6
        ],
        "solution": [
          [
            2,
            5
          ],
          [
            3,
            5
          ],
          [
            3,
            6
          ],
          [
            2,
            6
          ],
          [
            2,
            7
          ],
          [
            3,
            7
          ],
          [
            4,
            7
          ],
          [
            4,
            6
          ],
          [
            5,
            6
          ],
          [
            5,
            7
          ],
          [
            6,
            7
          ],
          [
            7,
            7
          ],
          [
            7,
            6
          ],
          [
            6,
            6
          ]
        ]
      },
      {
        "id": "cyan",
        "color": "#5AC8FA",
        "colorName": "Cyan",
        "bgTint": "rgba(90, 200, 250, 0.22)",
        "start": [
          0,
          3
        ],
        "end": [
          0,
          4
        ],
        "solution": [
          [
            0,
            3
          ],
          [
            1,
            3
          ],
          [
            2,
            3
          ],
          [
            2,
            4
          ],
          [
            1,
            4
          ],
          [
            0,
            4
          ]
        ]
      }
    ]
  },
  {
    "level": 40,
    "size": 8,
    "pairs": [
      {
        "id": "yellow",
        "color": "#FFCC00",
        "colorName": "Yellow",
        "bgTint": "rgba(255, 204, 0, 0.22)",
        "start": [
          4,
          5
        ],
        "end": [
          5,
          5
        ],
        "solution": [
          [
            4,
            5
          ],
          [
            4,
            6
          ],
          [
            3,
            6
          ],
          [
            3,
            5
          ],
          [
            3,
            4
          ],
          [
            4,
            4
          ],
          [
            4,
            3
          ],
          [
            5,
            3
          ],
          [
            5,
            4
          ],
          [
            5,
            5
          ]
        ]
      },
      {
        "id": "red",
        "color": "#FF2D55",
        "colorName": "Red",
        "bgTint": "rgba(255, 45, 85, 0.22)",
        "start": [
          3,
          7
        ],
        "end": [
          6,
          7
        ],
        "solution": [
          [
            3,
            7
          ],
          [
            4,
            7
          ],
          [
            5,
            7
          ],
          [
            6,
            7
          ]
        ]
      },
      {
        "id": "blue",
        "color": "#007AFF",
        "colorName": "Blue",
        "bgTint": "rgba(0, 122, 255, 0.22)",
        "start": [
          2,
          7
        ],
        "end": [
          0,
          0
        ],
        "solution": [
          [
            2,
            7
          ],
          [
            2,
            6
          ],
          [
            2,
            5
          ],
          [
            1,
            5
          ],
          [
            1,
            6
          ],
          [
            1,
            7
          ],
          [
            0,
            7
          ],
          [
            0,
            6
          ],
          [
            0,
            5
          ],
          [
            0,
            4
          ],
          [
            0,
            3
          ],
          [
            0,
            2
          ],
          [
            0,
            1
          ],
          [
            0,
            0
          ]
        ]
      },
      {
        "id": "green",
        "color": "#34C759",
        "colorName": "Green",
        "bgTint": "rgba(52, 199, 89, 0.22)",
        "start": [
          1,
          3
        ],
        "end": [
          4,
          1
        ],
        "solution": [
          [
            1,
            3
          ],
          [
            1,
            4
          ],
          [
            2,
            4
          ],
          [
            2,
            3
          ],
          [
            3,
            3
          ],
          [
            3,
            2
          ],
          [
            4,
            2
          ],
          [
            5,
            2
          ],
          [
            5,
            1
          ],
          [
            5,
            0
          ],
          [
            4,
            0
          ],
          [
            3,
            0
          ],
          [
            2,
            0
          ],
          [
            1,
            0
          ],
          [
            1,
            1
          ],
          [
            1,
            2
          ],
          [
            2,
            2
          ],
          [
            2,
            1
          ],
          [
            3,
            1
          ],
          [
            4,
            1
          ]
        ]
      },
      {
        "id": "orange",
        "color": "#FF9500",
        "colorName": "Orange",
        "bgTint": "rgba(255, 149, 0, 0.22)",
        "start": [
          5,
          6
        ],
        "end": [
          6,
          2
        ],
        "solution": [
          [
            5,
            6
          ],
          [
            6,
            6
          ],
          [
            6,
            5
          ],
          [
            6,
            4
          ],
          [
            6,
            3
          ],
          [
            7,
            3
          ],
          [
            7,
            2
          ],
          [
            7,
            1
          ],
          [
            7,
            0
          ],
          [
            6,
            0
          ],
          [
            6,
            1
          ],
          [
            6,
            2
          ]
        ]
      },
      {
        "id": "purple",
        "color": "#AF52DE",
        "colorName": "Purple",
        "bgTint": "rgba(175, 82, 222, 0.22)",
        "start": [
          7,
          4
        ],
        "end": [
          7,
          7
        ],
        "solution": [
          [
            7,
            4
          ],
          [
            7,
            5
          ],
          [
            7,
            6
          ],
          [
            7,
            7
          ]
        ]
      }
    ]
  },
  {
    "level": 41,
    "size": 8,
    "pairs": [
      {
        "id": "yellow",
        "color": "#FFCC00",
        "colorName": "Yellow",
        "bgTint": "rgba(255, 204, 0, 0.22)",
        "start": [
          2,
          2
        ],
        "end": [
          0,
          2
        ],
        "solution": [
          [
            2,
            2
          ],
          [
            1,
            2
          ],
          [
            1,
            1
          ],
          [
            2,
            1
          ],
          [
            3,
            1
          ],
          [
            3,
            0
          ],
          [
            2,
            0
          ],
          [
            1,
            0
          ],
          [
            0,
            0
          ],
          [
            0,
            1
          ],
          [
            0,
            2
          ]
        ]
      },
      {
        "id": "red",
        "color": "#FF2D55",
        "colorName": "Red",
        "bgTint": "rgba(255, 45, 85, 0.22)",
        "start": [
          7,
          5
        ],
        "end": [
          2,
          7
        ],
        "solution": [
          [
            7,
            5
          ],
          [
            6,
            5
          ],
          [
            5,
            5
          ],
          [
            5,
            6
          ],
          [
            4,
            6
          ],
          [
            4,
            7
          ],
          [
            3,
            7
          ],
          [
            2,
            7
          ]
        ]
      },
      {
        "id": "blue",
        "color": "#007AFF",
        "colorName": "Blue",
        "bgTint": "rgba(0, 122, 255, 0.22)",
        "start": [
          7,
          7
        ],
        "end": [
          5,
          7
        ],
        "solution": [
          [
            7,
            7
          ],
          [
            7,
            6
          ],
          [
            6,
            6
          ],
          [
            6,
            7
          ],
          [
            5,
            7
          ]
        ]
      },
      {
        "id": "green",
        "color": "#34C759",
        "colorName": "Green",
        "bgTint": "rgba(52, 199, 89, 0.22)",
        "start": [
          4,
          4
        ],
        "end": [
          5,
          2
        ],
        "solution": [
          [
            4,
            4
          ],
          [
            5,
            4
          ],
          [
            6,
            4
          ],
          [
            7,
            4
          ],
          [
            7,
            3
          ],
          [
            7,
            2
          ],
          [
            7,
            1
          ],
          [
            7,
            0
          ],
          [
            6,
            0
          ],
          [
            5,
            0
          ],
          [
            4,
            0
          ],
          [
            4,
            1
          ],
          [
            5,
            1
          ],
          [
            6,
            1
          ],
          [
            6,
            2
          ],
          [
            6,
            3
          ],
          [
            5,
            3
          ],
          [
            5,
            2
          ]
        ]
      },
      {
        "id": "orange",
        "color": "#FF9500",
        "colorName": "Orange",
        "bgTint": "rgba(255, 149, 0, 0.22)",
        "start": [
          0,
          3
        ],
        "end": [
          3,
          6
        ],
        "solution": [
          [
            0,
            3
          ],
          [
            0,
            4
          ],
          [
            0,
            5
          ],
          [
            0,
            6
          ],
          [
            0,
            7
          ],
          [
            1,
            7
          ],
          [
            1,
            6
          ],
          [
            2,
            6
          ],
          [
            3,
            6
          ]
        ]
      },
      {
        "id": "purple",
        "color": "#AF52DE",
        "colorName": "Purple",
        "bgTint": "rgba(175, 82, 222, 0.22)",
        "start": [
          4,
          5
        ],
        "end": [
          3,
          4
        ],
        "solution": [
          [
            4,
            5
          ],
          [
            3,
            5
          ],
          [
            2,
            5
          ],
          [
            2,
            4
          ],
          [
            3,
            4
          ]
        ]
      },
      {
        "id": "cyan",
        "color": "#5AC8FA",
        "colorName": "Cyan",
        "bgTint": "rgba(90, 200, 250, 0.22)",
        "start": [
          4,
          3
        ],
        "end": [
          1,
          5
        ],
        "solution": [
          [
            4,
            3
          ],
          [
            4,
            2
          ],
          [
            3,
            2
          ],
          [
            3,
            3
          ],
          [
            2,
            3
          ],
          [
            1,
            3
          ],
          [
            1,
            4
          ],
          [
            1,
            5
          ]
        ]
      }
    ]
  },
  {
    "level": 42,
    "size": 8,
    "pairs": [
      {
        "id": "yellow",
        "color": "#FFCC00",
        "colorName": "Yellow",
        "bgTint": "rgba(255, 204, 0, 0.22)",
        "start": [
          7,
          6
        ],
        "end": [
          7,
          7
        ],
        "solution": [
          [
            7,
            6
          ],
          [
            6,
            6
          ],
          [
            6,
            7
          ],
          [
            7,
            7
          ]
        ]
      },
      {
        "id": "red",
        "color": "#FF2D55",
        "colorName": "Red",
        "bgTint": "rgba(255, 45, 85, 0.22)",
        "start": [
          4,
          5
        ],
        "end": [
          5,
          7
        ],
        "solution": [
          [
            4,
            5
          ],
          [
            4,
            4
          ],
          [
            4,
            3
          ],
          [
            4,
            2
          ],
          [
            5,
            2
          ],
          [
            5,
            3
          ],
          [
            6,
            3
          ],
          [
            6,
            2
          ],
          [
            6,
            1
          ],
          [
            5,
            1
          ],
          [
            4,
            1
          ],
          [
            3,
            1
          ],
          [
            3,
            0
          ],
          [
            4,
            0
          ],
          [
            5,
            0
          ],
          [
            6,
            0
          ],
          [
            7,
            0
          ],
          [
            7,
            1
          ],
          [
            7,
            2
          ],
          [
            7,
            3
          ],
          [
            7,
            4
          ],
          [
            7,
            5
          ],
          [
            6,
            5
          ],
          [
            6,
            4
          ],
          [
            5,
            4
          ],
          [
            5,
            5
          ],
          [
            5,
            6
          ],
          [
            5,
            7
          ]
        ]
      },
      {
        "id": "blue",
        "color": "#007AFF",
        "colorName": "Blue",
        "bgTint": "rgba(0, 122, 255, 0.22)",
        "start": [
          3,
          2
        ],
        "end": [
          0,
          3
        ],
        "solution": [
          [
            3,
            2
          ],
          [
            2,
            2
          ],
          [
            2,
            3
          ],
          [
            2,
            4
          ],
          [
            2,
            5
          ],
          [
            2,
            6
          ],
          [
            1,
            6
          ],
          [
            1,
            5
          ],
          [
            0,
            5
          ],
          [
            0,
            4
          ],
          [
            0,
            3
          ]
        ]
      },
      {
        "id": "green",
        "color": "#34C759",
        "colorName": "Green",
        "bgTint": "rgba(52, 199, 89, 0.22)",
        "start": [
          3,
          6
        ],
        "end": [
          0,
          6
        ],
        "solution": [
          [
            3,
            6
          ],
          [
            4,
            6
          ],
          [
            4,
            7
          ],
          [
            3,
            7
          ],
          [
            2,
            7
          ],
          [
            1,
            7
          ],
          [
            0,
            7
          ],
          [
            0,
            6
          ]
        ]
      },
      {
        "id": "orange",
        "color": "#FF9500",
        "colorName": "Orange",
        "bgTint": "rgba(255, 149, 0, 0.22)",
        "start": [
          1,
          4
        ],
        "end": [
          0,
          2
        ],
        "solution": [
          [
            1,
            4
          ],
          [
            1,
            3
          ],
          [
            1,
            2
          ],
          [
            1,
            1
          ],
          [
            2,
            1
          ],
          [
            2,
            0
          ],
          [
            1,
            0
          ],
          [
            0,
            0
          ],
          [
            0,
            1
          ],
          [
            0,
            2
          ]
        ]
      },
      {
        "id": "purple",
        "color": "#AF52DE",
        "colorName": "Purple",
        "bgTint": "rgba(175, 82, 222, 0.22)",
        "start": [
          3,
          5
        ],
        "end": [
          3,
          3
        ],
        "solution": [
          [
            3,
            5
          ],
          [
            3,
            4
          ],
          [
            3,
            3
          ]
        ]
      }
    ]
  },
  {
    "level": 43,
    "size": 9,
    "pairs": [
      {
        "id": "yellow",
        "color": "#FFCC00",
        "colorName": "Yellow",
        "bgTint": "rgba(255, 204, 0, 0.22)",
        "start": [
          1,
          4
        ],
        "end": [
          0,
          4
        ],
        "solution": [
          [
            1,
            4
          ],
          [
            1,
            3
          ],
          [
            0,
            3
          ],
          [
            0,
            4
          ]
        ]
      },
      {
        "id": "red",
        "color": "#FF2D55",
        "colorName": "Red",
        "bgTint": "rgba(255, 45, 85, 0.22)",
        "start": [
          5,
          0
        ],
        "end": [
          7,
          0
        ],
        "solution": [
          [
            5,
            0
          ],
          [
            5,
            1
          ],
          [
            5,
            2
          ],
          [
            6,
            2
          ],
          [
            7,
            2
          ],
          [
            7,
            1
          ],
          [
            6,
            1
          ],
          [
            6,
            0
          ],
          [
            7,
            0
          ]
        ]
      },
      {
        "id": "blue",
        "color": "#007AFF",
        "colorName": "Blue",
        "bgTint": "rgba(0, 122, 255, 0.22)",
        "start": [
          5,
          6
        ],
        "end": [
          5,
          7
        ],
        "solution": [
          [
            5,
            6
          ],
          [
            6,
            6
          ],
          [
            7,
            6
          ],
          [
            8,
            6
          ],
          [
            8,
            7
          ],
          [
            8,
            8
          ],
          [
            7,
            8
          ],
          [
            7,
            7
          ],
          [
            6,
            7
          ],
          [
            6,
            8
          ],
          [
            5,
            8
          ],
          [
            5,
            7
          ]
        ]
      },
      {
        "id": "green",
        "color": "#34C759",
        "colorName": "Green",
        "bgTint": "rgba(52, 199, 89, 0.22)",
        "start": [
          7,
          3
        ],
        "end": [
          8,
          0
        ],
        "solution": [
          [
            7,
            3
          ],
          [
            7,
            4
          ],
          [
            7,
            5
          ],
          [
            8,
            5
          ],
          [
            8,
            4
          ],
          [
            8,
            3
          ],
          [
            8,
            2
          ],
          [
            8,
            1
          ],
          [
            8,
            0
          ]
        ]
      },
      {
        "id": "orange",
        "color": "#FF9500",
        "colorName": "Orange",
        "bgTint": "rgba(255, 149, 0, 0.22)",
        "start": [
          0,
          8
        ],
        "end": [
          4,
          5
        ],
        "solution": [
          [
            0,
            8
          ],
          [
            1,
            8
          ],
          [
            2,
            8
          ],
          [
            3,
            8
          ],
          [
            4,
            8
          ],
          [
            4,
            7
          ],
          [
            4,
            6
          ],
          [
            4,
            5
          ]
        ]
      },
      {
        "id": "purple",
        "color": "#AF52DE",
        "colorName": "Purple",
        "bgTint": "rgba(175, 82, 222, 0.22)",
        "start": [
          1,
          7
        ],
        "end": [
          2,
          7
        ],
        "solution": [
          [
            1,
            7
          ],
          [
            0,
            7
          ],
          [
            0,
            6
          ],
          [
            0,
            5
          ],
          [
            1,
            5
          ],
          [
            1,
            6
          ],
          [
            2,
            6
          ],
          [
            3,
            6
          ],
          [
            3,
            7
          ],
          [
            2,
            7
          ]
        ]
      },
      {
        "id": "cyan",
        "color": "#5AC8FA",
        "colorName": "Cyan",
        "bgTint": "rgba(90, 200, 250, 0.22)",
        "start": [
          6,
          5
        ],
        "end": [
          4,
          0
        ],
        "solution": [
          [
            6,
            5
          ],
          [
            6,
            4
          ],
          [
            6,
            3
          ],
          [
            5,
            3
          ],
          [
            4,
            3
          ],
          [
            3,
            3
          ],
          [
            2,
            3
          ],
          [
            2,
            2
          ],
          [
            3,
            2
          ],
          [
            4,
            2
          ],
          [
            4,
            1
          ],
          [
            3,
            1
          ],
          [
            2,
            1
          ],
          [
            1,
            1
          ],
          [
            1,
            2
          ],
          [
            0,
            2
          ],
          [
            0,
            1
          ],
          [
            0,
            0
          ],
          [
            1,
            0
          ],
          [
            2,
            0
          ],
          [
            3,
            0
          ],
          [
            4,
            0
          ]
        ]
      },
      {
        "id": "pink",
        "color": "#FF2D92",
        "colorName": "Pink",
        "bgTint": "rgba(255, 45, 146, 0.22)",
        "start": [
          5,
          5
        ],
        "end": [
          2,
          4
        ],
        "solution": [
          [
            5,
            5
          ],
          [
            5,
            4
          ],
          [
            4,
            4
          ],
          [
            3,
            4
          ],
          [
            3,
            5
          ],
          [
            2,
            5
          ],
          [
            2,
            4
          ]
        ]
      }
    ]
  },
  {
    "level": 44,
    "size": 9,
    "pairs": [
      {
        "id": "yellow",
        "color": "#FFCC00",
        "colorName": "Yellow",
        "bgTint": "rgba(255, 204, 0, 0.22)",
        "start": [
          5,
          6
        ],
        "end": [
          0,
          5
        ],
        "solution": [
          [
            5,
            6
          ],
          [
            4,
            6
          ],
          [
            4,
            5
          ],
          [
            5,
            5
          ],
          [
            5,
            4
          ],
          [
            4,
            4
          ],
          [
            3,
            4
          ],
          [
            2,
            4
          ],
          [
            1,
            4
          ],
          [
            0,
            4
          ],
          [
            0,
            5
          ]
        ]
      },
      {
        "id": "red",
        "color": "#FF2D55",
        "colorName": "Red",
        "bgTint": "rgba(255, 45, 85, 0.22)",
        "start": [
          8,
          3
        ],
        "end": [
          7,
          1
        ],
        "solution": [
          [
            8,
            3
          ],
          [
            7,
            3
          ],
          [
            7,
            2
          ],
          [
            8,
            2
          ],
          [
            8,
            1
          ],
          [
            8,
            0
          ],
          [
            7,
            0
          ],
          [
            6,
            0
          ],
          [
            5,
            0
          ],
          [
            5,
            1
          ],
          [
            6,
            1
          ],
          [
            7,
            1
          ]
        ]
      },
      {
        "id": "blue",
        "color": "#007AFF",
        "colorName": "Blue",
        "bgTint": "rgba(0, 122, 255, 0.22)",
        "start": [
          3,
          8
        ],
        "end": [
          0,
          8
        ],
        "solution": [
          [
            3,
            8
          ],
          [
            2,
            8
          ],
          [
            1,
            8
          ],
          [
            0,
            8
          ]
        ]
      },
      {
        "id": "green",
        "color": "#34C759",
        "colorName": "Green",
        "bgTint": "rgba(52, 199, 89, 0.22)",
        "start": [
          4,
          7
        ],
        "end": [
          7,
          7
        ],
        "solution": [
          [
            4,
            7
          ],
          [
            5,
            7
          ],
          [
            6,
            7
          ],
          [
            6,
            6
          ],
          [
            7,
            6
          ],
          [
            7,
            7
          ]
        ]
      },
      {
        "id": "orange",
        "color": "#FF9500",
        "colorName": "Orange",
        "bgTint": "rgba(255, 149, 0, 0.22)",
        "start": [
          6,
          3
        ],
        "end": [
          5,
          3
        ],
        "solution": [
          [
            6,
            3
          ],
          [
            6,
            2
          ],
          [
            5,
            2
          ],
          [
            4,
            2
          ],
          [
            3,
            2
          ],
          [
            3,
            1
          ],
          [
            4,
            1
          ],
          [
            4,
            0
          ],
          [
            3,
            0
          ],
          [
            2,
            0
          ],
          [
            2,
            1
          ],
          [
            2,
            2
          ],
          [
            1,
            2
          ],
          [
            1,
            1
          ],
          [
            1,
            0
          ],
          [
            0,
            0
          ],
          [
            0,
            1
          ],
          [
            0,
            2
          ],
          [
            0,
            3
          ],
          [
            1,
            3
          ],
          [
            2,
            3
          ],
          [
            3,
            3
          ],
          [
            4,
            3
          ],
          [
            5,
            3
          ]
        ]
      },
      {
        "id": "purple",
        "color": "#AF52DE",
        "colorName": "Purple",
        "bgTint": "rgba(175, 82, 222, 0.22)",
        "start": [
          4,
          8
        ],
        "end": [
          8,
          4
        ],
        "solution": [
          [
            4,
            8
          ],
          [
            5,
            8
          ],
          [
            6,
            8
          ],
          [
            7,
            8
          ],
          [
            8,
            8
          ],
          [
            8,
            7
          ],
          [
            8,
            6
          ],
          [
            8,
            5
          ],
          [
            7,
            5
          ],
          [
            6,
            5
          ],
          [
            6,
            4
          ],
          [
            7,
            4
          ],
          [
            8,
            4
          ]
        ]
      },
      {
        "id": "cyan",
        "color": "#5AC8FA",
        "colorName": "Cyan",
        "bgTint": "rgba(90, 200, 250, 0.22)",
        "start": [
          3,
          7
        ],
        "end": [
          1,
          5
        ],
        "solution": [
          [
            3,
            7
          ],
          [
            2,
            7
          ],
          [
            1,
            7
          ],
          [
            0,
            7
          ],
          [
            0,
            6
          ],
          [
            1,
            6
          ],
          [
            2,
            6
          ],
          [
            3,
            6
          ],
          [
            3,
            5
          ],
          [
            2,
            5
          ],
          [
            1,
            5
          ]
        ]
      }
    ]
  },
  {
    "level": 45,
    "size": 9,
    "pairs": [
      {
        "id": "yellow",
        "color": "#FFCC00",
        "colorName": "Yellow",
        "bgTint": "rgba(255, 204, 0, 0.22)",
        "start": [
          7,
          1
        ],
        "end": [
          6,
          1
        ],
        "solution": [
          [
            7,
            1
          ],
          [
            8,
            1
          ],
          [
            8,
            2
          ],
          [
            7,
            2
          ],
          [
            6,
            2
          ],
          [
            5,
            2
          ],
          [
            4,
            2
          ],
          [
            3,
            2
          ],
          [
            2,
            2
          ],
          [
            2,
            1
          ],
          [
            3,
            1
          ],
          [
            4,
            1
          ],
          [
            5,
            1
          ],
          [
            6,
            1
          ]
        ]
      },
      {
        "id": "red",
        "color": "#FF2D55",
        "colorName": "Red",
        "bgTint": "rgba(255, 45, 85, 0.22)",
        "start": [
          4,
          7
        ],
        "end": [
          5,
          8
        ],
        "solution": [
          [
            4,
            7
          ],
          [
            4,
            8
          ],
          [
            5,
            8
          ]
        ]
      },
      {
        "id": "blue",
        "color": "#007AFF",
        "colorName": "Blue",
        "bgTint": "rgba(0, 122, 255, 0.22)",
        "start": [
          7,
          5
        ],
        "end": [
          1,
          3
        ],
        "solution": [
          [
            7,
            5
          ],
          [
            7,
            4
          ],
          [
            8,
            4
          ],
          [
            8,
            3
          ],
          [
            7,
            3
          ],
          [
            6,
            3
          ],
          [
            5,
            3
          ],
          [
            4,
            3
          ],
          [
            3,
            3
          ],
          [
            2,
            3
          ],
          [
            2,
            4
          ],
          [
            1,
            4
          ],
          [
            1,
            3
          ]
        ]
      },
      {
        "id": "green",
        "color": "#34C759",
        "colorName": "Green",
        "bgTint": "rgba(52, 199, 89, 0.22)",
        "start": [
          6,
          8
        ],
        "end": [
          1,
          5
        ],
        "solution": [
          [
            6,
            8
          ],
          [
            6,
            7
          ],
          [
            5,
            7
          ],
          [
            5,
            6
          ],
          [
            5,
            5
          ],
          [
            4,
            5
          ],
          [
            4,
            6
          ],
          [
            3,
            6
          ],
          [
            2,
            6
          ],
          [
            2,
            5
          ],
          [
            1,
            5
          ]
        ]
      },
      {
        "id": "orange",
        "color": "#FF9500",
        "colorName": "Orange",
        "bgTint": "rgba(255, 149, 0, 0.22)",
        "start": [
          3,
          8
        ],
        "end": [
          0,
          3
        ],
        "solution": [
          [
            3,
            8
          ],
          [
            3,
            7
          ],
          [
            2,
            7
          ],
          [
            2,
            8
          ],
          [
            1,
            8
          ],
          [
            0,
            8
          ],
          [
            0,
            7
          ],
          [
            1,
            7
          ],
          [
            1,
            6
          ],
          [
            0,
            6
          ],
          [
            0,
            5
          ],
          [
            0,
            4
          ],
          [
            0,
            3
          ]
        ]
      },
      {
        "id": "purple",
        "color": "#AF52DE",
        "colorName": "Purple",
        "bgTint": "rgba(175, 82, 222, 0.22)",
        "start": [
          7,
          8
        ],
        "end": [
          3,
          5
        ],
        "solution": [
          [
            7,
            8
          ],
          [
            7,
            7
          ],
          [
            7,
            6
          ],
          [
            6,
            6
          ],
          [
            6,
            5
          ],
          [
            6,
            4
          ],
          [
            5,
            4
          ],
          [
            4,
            4
          ],
          [
            3,
            4
          ],
          [
            3,
            5
          ]
        ]
      },
      {
        "id": "cyan",
        "color": "#5AC8FA",
        "colorName": "Cyan",
        "bgTint": "rgba(90, 200, 250, 0.22)",
        "start": [
          8,
          8
        ],
        "end": [
          8,
          5
        ],
        "solution": [
          [
            8,
            8
          ],
          [
            8,
            7
          ],
          [
            8,
            6
          ],
          [
            8,
            5
          ]
        ]
      },
      {
        "id": "pink",
        "color": "#FF2D92",
        "colorName": "Pink",
        "bgTint": "rgba(255, 45, 146, 0.22)",
        "start": [
          8,
          0
        ],
        "end": [
          0,
          2
        ],
        "solution": [
          [
            8,
            0
          ],
          [
            7,
            0
          ],
          [
            6,
            0
          ],
          [
            5,
            0
          ],
          [
            4,
            0
          ],
          [
            3,
            0
          ],
          [
            2,
            0
          ],
          [
            1,
            0
          ],
          [
            0,
            0
          ],
          [
            0,
            1
          ],
          [
            1,
            1
          ],
          [
            1,
            2
          ],
          [
            0,
            2
          ]
        ]
      }
    ]
  },
  {
    "level": 46,
    "size": 9,
    "pairs": [
      {
        "id": "yellow",
        "color": "#FFCC00",
        "colorName": "Yellow",
        "bgTint": "rgba(255, 204, 0, 0.22)",
        "start": [
          5,
          6
        ],
        "end": [
          0,
          5
        ],
        "solution": [
          [
            5,
            6
          ],
          [
            4,
            6
          ],
          [
            4,
            5
          ],
          [
            5,
            5
          ],
          [
            5,
            4
          ],
          [
            4,
            4
          ],
          [
            3,
            4
          ],
          [
            2,
            4
          ],
          [
            1,
            4
          ],
          [
            0,
            4
          ],
          [
            0,
            5
          ]
        ]
      },
      {
        "id": "red",
        "color": "#FF2D55",
        "colorName": "Red",
        "bgTint": "rgba(255, 45, 85, 0.22)",
        "start": [
          8,
          3
        ],
        "end": [
          7,
          1
        ],
        "solution": [
          [
            8,
            3
          ],
          [
            7,
            3
          ],
          [
            7,
            2
          ],
          [
            8,
            2
          ],
          [
            8,
            1
          ],
          [
            8,
            0
          ],
          [
            7,
            0
          ],
          [
            6,
            0
          ],
          [
            5,
            0
          ],
          [
            5,
            1
          ],
          [
            6,
            1
          ],
          [
            7,
            1
          ]
        ]
      },
      {
        "id": "blue",
        "color": "#007AFF",
        "colorName": "Blue",
        "bgTint": "rgba(0, 122, 255, 0.22)",
        "start": [
          3,
          8
        ],
        "end": [
          0,
          8
        ],
        "solution": [
          [
            3,
            8
          ],
          [
            2,
            8
          ],
          [
            1,
            8
          ],
          [
            0,
            8
          ]
        ]
      },
      {
        "id": "green",
        "color": "#34C759",
        "colorName": "Green",
        "bgTint": "rgba(52, 199, 89, 0.22)",
        "start": [
          4,
          7
        ],
        "end": [
          7,
          7
        ],
        "solution": [
          [
            4,
            7
          ],
          [
            5,
            7
          ],
          [
            6,
            7
          ],
          [
            6,
            6
          ],
          [
            7,
            6
          ],
          [
            7,
            7
          ]
        ]
      },
      {
        "id": "orange",
        "color": "#FF9500",
        "colorName": "Orange",
        "bgTint": "rgba(255, 149, 0, 0.22)",
        "start": [
          6,
          3
        ],
        "end": [
          5,
          3
        ],
        "solution": [
          [
            6,
            3
          ],
          [
            6,
            2
          ],
          [
            5,
            2
          ],
          [
            4,
            2
          ],
          [
            3,
            2
          ],
          [
            3,
            1
          ],
          [
            4,
            1
          ],
          [
            4,
            0
          ],
          [
            3,
            0
          ],
          [
            2,
            0
          ],
          [
            2,
            1
          ],
          [
            2,
            2
          ],
          [
            1,
            2
          ],
          [
            1,
            1
          ],
          [
            1,
            0
          ],
          [
            0,
            0
          ],
          [
            0,
            1
          ],
          [
            0,
            2
          ],
          [
            0,
            3
          ],
          [
            1,
            3
          ],
          [
            2,
            3
          ],
          [
            3,
            3
          ],
          [
            4,
            3
          ],
          [
            5,
            3
          ]
        ]
      },
      {
        "id": "purple",
        "color": "#AF52DE",
        "colorName": "Purple",
        "bgTint": "rgba(175, 82, 222, 0.22)",
        "start": [
          4,
          8
        ],
        "end": [
          8,
          4
        ],
        "solution": [
          [
            4,
            8
          ],
          [
            5,
            8
          ],
          [
            6,
            8
          ],
          [
            7,
            8
          ],
          [
            8,
            8
          ],
          [
            8,
            7
          ],
          [
            8,
            6
          ],
          [
            8,
            5
          ],
          [
            7,
            5
          ],
          [
            6,
            5
          ],
          [
            6,
            4
          ],
          [
            7,
            4
          ],
          [
            8,
            4
          ]
        ]
      },
      {
        "id": "cyan",
        "color": "#5AC8FA",
        "colorName": "Cyan",
        "bgTint": "rgba(90, 200, 250, 0.22)",
        "start": [
          3,
          7
        ],
        "end": [
          1,
          5
        ],
        "solution": [
          [
            3,
            7
          ],
          [
            2,
            7
          ],
          [
            1,
            7
          ],
          [
            0,
            7
          ],
          [
            0,
            6
          ],
          [
            1,
            6
          ],
          [
            2,
            6
          ],
          [
            3,
            6
          ],
          [
            3,
            5
          ],
          [
            2,
            5
          ],
          [
            1,
            5
          ]
        ]
      }
    ]
  },
  {
    "level": 47,
    "size": 9,
    "pairs": [
      {
        "id": "yellow",
        "color": "#FFCC00",
        "colorName": "Yellow",
        "bgTint": "rgba(255, 204, 0, 0.22)",
        "start": [
          2,
          7
        ],
        "end": [
          2,
          8
        ],
        "solution": [
          [
            2,
            7
          ],
          [
            2,
            6
          ],
          [
            2,
            5
          ],
          [
            1,
            5
          ],
          [
            1,
            4
          ],
          [
            0,
            4
          ],
          [
            0,
            5
          ],
          [
            0,
            6
          ],
          [
            1,
            6
          ],
          [
            1,
            7
          ],
          [
            0,
            7
          ],
          [
            0,
            8
          ],
          [
            1,
            8
          ],
          [
            2,
            8
          ]
        ]
      },
      {
        "id": "red",
        "color": "#FF2D55",
        "colorName": "Red",
        "bgTint": "rgba(255, 45, 85, 0.22)",
        "start": [
          5,
          5
        ],
        "end": [
          5,
          0
        ],
        "solution": [
          [
            5,
            5
          ],
          [
            4,
            5
          ],
          [
            4,
            4
          ],
          [
            5,
            4
          ],
          [
            5,
            3
          ],
          [
            6,
            3
          ],
          [
            6,
            2
          ],
          [
            5,
            2
          ],
          [
            5,
            1
          ],
          [
            6,
            1
          ],
          [
            7,
            1
          ],
          [
            7,
            2
          ],
          [
            8,
            2
          ],
          [
            8,
            1
          ],
          [
            8,
            0
          ],
          [
            7,
            0
          ],
          [
            6,
            0
          ],
          [
            5,
            0
          ]
        ]
      },
      {
        "id": "blue",
        "color": "#007AFF",
        "colorName": "Blue",
        "bgTint": "rgba(0, 122, 255, 0.22)",
        "start": [
          8,
          5
        ],
        "end": [
          7,
          8
        ],
        "solution": [
          [
            8,
            5
          ],
          [
            7,
            5
          ],
          [
            7,
            6
          ],
          [
            8,
            6
          ],
          [
            8,
            7
          ],
          [
            8,
            8
          ],
          [
            7,
            8
          ]
        ]
      },
      {
        "id": "green",
        "color": "#34C759",
        "colorName": "Green",
        "bgTint": "rgba(52, 199, 89, 0.22)",
        "start": [
          5,
          7
        ],
        "end": [
          8,
          4
        ],
        "solution": [
          [
            5,
            7
          ],
          [
            5,
            6
          ],
          [
            6,
            6
          ],
          [
            6,
            5
          ],
          [
            6,
            4
          ],
          [
            7,
            4
          ],
          [
            7,
            3
          ],
          [
            8,
            3
          ],
          [
            8,
            4
          ]
        ]
      },
      {
        "id": "orange",
        "color": "#FF9500",
        "colorName": "Orange",
        "bgTint": "rgba(255, 149, 0, 0.22)",
        "start": [
          0,
          0
        ],
        "end": [
          0,
          3
        ],
        "solution": [
          [
            0,
            0
          ],
          [
            0,
            1
          ],
          [
            0,
            2
          ],
          [
            1,
            2
          ],
          [
            1,
            3
          ],
          [
            0,
            3
          ]
        ]
      },
      {
        "id": "purple",
        "color": "#AF52DE",
        "colorName": "Purple",
        "bgTint": "rgba(175, 82, 222, 0.22)",
        "start": [
          3,
          8
        ],
        "end": [
          2,
          4
        ],
        "solution": [
          [
            3,
            8
          ],
          [
            3,
            7
          ],
          [
            3,
            6
          ],
          [
            3,
            5
          ],
          [
            3,
            4
          ],
          [
            3,
            3
          ],
          [
            3,
            2
          ],
          [
            2,
            2
          ],
          [
            2,
            3
          ],
          [
            2,
            4
          ]
        ]
      },
      {
        "id": "cyan",
        "color": "#5AC8FA",
        "colorName": "Cyan",
        "bgTint": "rgba(90, 200, 250, 0.22)",
        "start": [
          2,
          0
        ],
        "end": [
          4,
          3
        ],
        "solution": [
          [
            2,
            0
          ],
          [
            1,
            0
          ],
          [
            1,
            1
          ],
          [
            2,
            1
          ],
          [
            3,
            1
          ],
          [
            3,
            0
          ],
          [
            4,
            0
          ],
          [
            4,
            1
          ],
          [
            4,
            2
          ],
          [
            4,
            3
          ]
        ]
      },
      {
        "id": "pink",
        "color": "#FF2D92",
        "colorName": "Pink",
        "bgTint": "rgba(255, 45, 146, 0.22)",
        "start": [
          4,
          6
        ],
        "end": [
          7,
          7
        ],
        "solution": [
          [
            4,
            6
          ],
          [
            4,
            7
          ],
          [
            4,
            8
          ],
          [
            5,
            8
          ],
          [
            6,
            8
          ],
          [
            6,
            7
          ],
          [
            7,
            7
          ]
        ]
      }
    ]
  },
  {
    "level": 48,
    "size": 9,
    "pairs": [
      {
        "id": "yellow",
        "color": "#FFCC00",
        "colorName": "Yellow",
        "bgTint": "rgba(255, 204, 0, 0.22)",
        "start": [
          5,
          6
        ],
        "end": [
          0,
          5
        ],
        "solution": [
          [
            5,
            6
          ],
          [
            4,
            6
          ],
          [
            4,
            5
          ],
          [
            5,
            5
          ],
          [
            5,
            4
          ],
          [
            4,
            4
          ],
          [
            3,
            4
          ],
          [
            2,
            4
          ],
          [
            1,
            4
          ],
          [
            0,
            4
          ],
          [
            0,
            5
          ]
        ]
      },
      {
        "id": "red",
        "color": "#FF2D55",
        "colorName": "Red",
        "bgTint": "rgba(255, 45, 85, 0.22)",
        "start": [
          8,
          3
        ],
        "end": [
          7,
          1
        ],
        "solution": [
          [
            8,
            3
          ],
          [
            7,
            3
          ],
          [
            7,
            2
          ],
          [
            8,
            2
          ],
          [
            8,
            1
          ],
          [
            8,
            0
          ],
          [
            7,
            0
          ],
          [
            6,
            0
          ],
          [
            5,
            0
          ],
          [
            5,
            1
          ],
          [
            6,
            1
          ],
          [
            7,
            1
          ]
        ]
      },
      {
        "id": "blue",
        "color": "#007AFF",
        "colorName": "Blue",
        "bgTint": "rgba(0, 122, 255, 0.22)",
        "start": [
          3,
          8
        ],
        "end": [
          0,
          8
        ],
        "solution": [
          [
            3,
            8
          ],
          [
            2,
            8
          ],
          [
            1,
            8
          ],
          [
            0,
            8
          ]
        ]
      },
      {
        "id": "green",
        "color": "#34C759",
        "colorName": "Green",
        "bgTint": "rgba(52, 199, 89, 0.22)",
        "start": [
          4,
          7
        ],
        "end": [
          7,
          7
        ],
        "solution": [
          [
            4,
            7
          ],
          [
            5,
            7
          ],
          [
            6,
            7
          ],
          [
            6,
            6
          ],
          [
            7,
            6
          ],
          [
            7,
            7
          ]
        ]
      },
      {
        "id": "orange",
        "color": "#FF9500",
        "colorName": "Orange",
        "bgTint": "rgba(255, 149, 0, 0.22)",
        "start": [
          6,
          3
        ],
        "end": [
          5,
          3
        ],
        "solution": [
          [
            6,
            3
          ],
          [
            6,
            2
          ],
          [
            5,
            2
          ],
          [
            4,
            2
          ],
          [
            3,
            2
          ],
          [
            3,
            1
          ],
          [
            4,
            1
          ],
          [
            4,
            0
          ],
          [
            3,
            0
          ],
          [
            2,
            0
          ],
          [
            2,
            1
          ],
          [
            2,
            2
          ],
          [
            1,
            2
          ],
          [
            1,
            1
          ],
          [
            1,
            0
          ],
          [
            0,
            0
          ],
          [
            0,
            1
          ],
          [
            0,
            2
          ],
          [
            0,
            3
          ],
          [
            1,
            3
          ],
          [
            2,
            3
          ],
          [
            3,
            3
          ],
          [
            4,
            3
          ],
          [
            5,
            3
          ]
        ]
      },
      {
        "id": "purple",
        "color": "#AF52DE",
        "colorName": "Purple",
        "bgTint": "rgba(175, 82, 222, 0.22)",
        "start": [
          4,
          8
        ],
        "end": [
          8,
          4
        ],
        "solution": [
          [
            4,
            8
          ],
          [
            5,
            8
          ],
          [
            6,
            8
          ],
          [
            7,
            8
          ],
          [
            8,
            8
          ],
          [
            8,
            7
          ],
          [
            8,
            6
          ],
          [
            8,
            5
          ],
          [
            7,
            5
          ],
          [
            6,
            5
          ],
          [
            6,
            4
          ],
          [
            7,
            4
          ],
          [
            8,
            4
          ]
        ]
      },
      {
        "id": "cyan",
        "color": "#5AC8FA",
        "colorName": "Cyan",
        "bgTint": "rgba(90, 200, 250, 0.22)",
        "start": [
          3,
          7
        ],
        "end": [
          1,
          5
        ],
        "solution": [
          [
            3,
            7
          ],
          [
            2,
            7
          ],
          [
            1,
            7
          ],
          [
            0,
            7
          ],
          [
            0,
            6
          ],
          [
            1,
            6
          ],
          [
            2,
            6
          ],
          [
            3,
            6
          ],
          [
            3,
            5
          ],
          [
            2,
            5
          ],
          [
            1,
            5
          ]
        ]
      }
    ]
  },
  {
    "level": 49,
    "size": 9,
    "pairs": [
      {
        "id": "yellow",
        "color": "#FFCC00",
        "colorName": "Yellow",
        "bgTint": "rgba(255, 204, 0, 0.22)",
        "start": [
          0,
          8
        ],
        "end": [
          0,
          3
        ],
        "solution": [
          [
            0,
            8
          ],
          [
            0,
            7
          ],
          [
            0,
            6
          ],
          [
            0,
            5
          ],
          [
            0,
            4
          ],
          [
            0,
            3
          ]
        ]
      },
      {
        "id": "red",
        "color": "#FF2D55",
        "colorName": "Red",
        "bgTint": "rgba(255, 45, 85, 0.22)",
        "start": [
          8,
          2
        ],
        "end": [
          6,
          2
        ],
        "solution": [
          [
            8,
            2
          ],
          [
            8,
            3
          ],
          [
            8,
            4
          ],
          [
            7,
            4
          ],
          [
            7,
            3
          ],
          [
            7,
            2
          ],
          [
            7,
            1
          ],
          [
            8,
            1
          ],
          [
            8,
            0
          ],
          [
            7,
            0
          ],
          [
            6,
            0
          ],
          [
            6,
            1
          ],
          [
            6,
            2
          ]
        ]
      },
      {
        "id": "blue",
        "color": "#007AFF",
        "colorName": "Blue",
        "bgTint": "rgba(0, 122, 255, 0.22)",
        "start": [
          1,
          8
        ],
        "end": [
          1,
          3
        ],
        "solution": [
          [
            1,
            8
          ],
          [
            1,
            7
          ],
          [
            1,
            6
          ],
          [
            1,
            5
          ],
          [
            1,
            4
          ],
          [
            1,
            3
          ]
        ]
      },
      {
        "id": "green",
        "color": "#34C759",
        "colorName": "Green",
        "bgTint": "rgba(52, 199, 89, 0.22)",
        "start": [
          2,
          1
        ],
        "end": [
          1,
          1
        ],
        "solution": [
          [
            2,
            1
          ],
          [
            2,
            0
          ],
          [
            1,
            0
          ],
          [
            1,
            1
          ]
        ]
      },
      {
        "id": "orange",
        "color": "#FF9500",
        "colorName": "Orange",
        "bgTint": "rgba(255, 149, 0, 0.22)",
        "start": [
          6,
          4
        ],
        "end": [
          6,
          3
        ],
        "solution": [
          [
            6,
            4
          ],
          [
            5,
            4
          ],
          [
            4,
            4
          ],
          [
            3,
            4
          ],
          [
            3,
            3
          ],
          [
            4,
            3
          ],
          [
            4,
            2
          ],
          [
            4,
            1
          ],
          [
            5,
            1
          ],
          [
            5,
            2
          ],
          [
            5,
            3
          ],
          [
            6,
            3
          ]
        ]
      },
      {
        "id": "purple",
        "color": "#AF52DE",
        "colorName": "Purple",
        "bgTint": "rgba(175, 82, 222, 0.22)",
        "start": [
          5,
          5
        ],
        "end": [
          5,
          0
        ],
        "solution": [
          [
            5,
            5
          ],
          [
            4,
            5
          ],
          [
            3,
            5
          ],
          [
            2,
            5
          ],
          [
            2,
            4
          ],
          [
            2,
            3
          ],
          [
            2,
            2
          ],
          [
            3,
            2
          ],
          [
            3,
            1
          ],
          [
            3,
            0
          ],
          [
            4,
            0
          ],
          [
            5,
            0
          ]
        ]
      },
      {
        "id": "cyan",
        "color": "#5AC8FA",
        "colorName": "Cyan",
        "bgTint": "rgba(90, 200, 250, 0.22)",
        "start": [
          3,
          7
        ],
        "end": [
          7,
          6
        ],
        "solution": [
          [
            3,
            7
          ],
          [
            4,
            7
          ],
          [
            4,
            8
          ],
          [
            3,
            8
          ],
          [
            2,
            8
          ],
          [
            2,
            7
          ],
          [
            2,
            6
          ],
          [
            3,
            6
          ],
          [
            4,
            6
          ],
          [
            5,
            6
          ],
          [
            6,
            6
          ],
          [
            6,
            5
          ],
          [
            7,
            5
          ],
          [
            8,
            5
          ],
          [
            8,
            6
          ],
          [
            8,
            7
          ],
          [
            8,
            8
          ],
          [
            7,
            8
          ],
          [
            6,
            8
          ],
          [
            5,
            8
          ],
          [
            5,
            7
          ],
          [
            6,
            7
          ],
          [
            7,
            7
          ],
          [
            7,
            6
          ]
        ]
      },
      {
        "id": "pink",
        "color": "#FF2D92",
        "colorName": "Pink",
        "bgTint": "rgba(255, 45, 146, 0.22)",
        "start": [
          1,
          2
        ],
        "end": [
          0,
          0
        ],
        "solution": [
          [
            1,
            2
          ],
          [
            0,
            2
          ],
          [
            0,
            1
          ],
          [
            0,
            0
          ]
        ]
      }
    ]
  },
  {
    "level": 50,
    "size": 9,
    "pairs": [
      {
        "id": "yellow",
        "color": "#FFCC00",
        "colorName": "Yellow",
        "bgTint": "rgba(255, 204, 0, 0.22)",
        "start": [
          5,
          6
        ],
        "end": [
          0,
          5
        ],
        "solution": [
          [
            5,
            6
          ],
          [
            4,
            6
          ],
          [
            4,
            5
          ],
          [
            5,
            5
          ],
          [
            5,
            4
          ],
          [
            4,
            4
          ],
          [
            3,
            4
          ],
          [
            2,
            4
          ],
          [
            1,
            4
          ],
          [
            0,
            4
          ],
          [
            0,
            5
          ]
        ]
      },
      {
        "id": "red",
        "color": "#FF2D55",
        "colorName": "Red",
        "bgTint": "rgba(255, 45, 85, 0.22)",
        "start": [
          8,
          3
        ],
        "end": [
          7,
          1
        ],
        "solution": [
          [
            8,
            3
          ],
          [
            7,
            3
          ],
          [
            7,
            2
          ],
          [
            8,
            2
          ],
          [
            8,
            1
          ],
          [
            8,
            0
          ],
          [
            7,
            0
          ],
          [
            6,
            0
          ],
          [
            5,
            0
          ],
          [
            5,
            1
          ],
          [
            6,
            1
          ],
          [
            7,
            1
          ]
        ]
      },
      {
        "id": "blue",
        "color": "#007AFF",
        "colorName": "Blue",
        "bgTint": "rgba(0, 122, 255, 0.22)",
        "start": [
          3,
          8
        ],
        "end": [
          0,
          8
        ],
        "solution": [
          [
            3,
            8
          ],
          [
            2,
            8
          ],
          [
            1,
            8
          ],
          [
            0,
            8
          ]
        ]
      },
      {
        "id": "green",
        "color": "#34C759",
        "colorName": "Green",
        "bgTint": "rgba(52, 199, 89, 0.22)",
        "start": [
          4,
          7
        ],
        "end": [
          7,
          7
        ],
        "solution": [
          [
            4,
            7
          ],
          [
            5,
            7
          ],
          [
            6,
            7
          ],
          [
            6,
            6
          ],
          [
            7,
            6
          ],
          [
            7,
            7
          ]
        ]
      },
      {
        "id": "orange",
        "color": "#FF9500",
        "colorName": "Orange",
        "bgTint": "rgba(255, 149, 0, 0.22)",
        "start": [
          6,
          3
        ],
        "end": [
          5,
          3
        ],
        "solution": [
          [
            6,
            3
          ],
          [
            6,
            2
          ],
          [
            5,
            2
          ],
          [
            4,
            2
          ],
          [
            3,
            2
          ],
          [
            3,
            1
          ],
          [
            4,
            1
          ],
          [
            4,
            0
          ],
          [
            3,
            0
          ],
          [
            2,
            0
          ],
          [
            2,
            1
          ],
          [
            2,
            2
          ],
          [
            1,
            2
          ],
          [
            1,
            1
          ],
          [
            1,
            0
          ],
          [
            0,
            0
          ],
          [
            0,
            1
          ],
          [
            0,
            2
          ],
          [
            0,
            3
          ],
          [
            1,
            3
          ],
          [
            2,
            3
          ],
          [
            3,
            3
          ],
          [
            4,
            3
          ],
          [
            5,
            3
          ]
        ]
      },
      {
        "id": "purple",
        "color": "#AF52DE",
        "colorName": "Purple",
        "bgTint": "rgba(175, 82, 222, 0.22)",
        "start": [
          4,
          8
        ],
        "end": [
          8,
          4
        ],
        "solution": [
          [
            4,
            8
          ],
          [
            5,
            8
          ],
          [
            6,
            8
          ],
          [
            7,
            8
          ],
          [
            8,
            8
          ],
          [
            8,
            7
          ],
          [
            8,
            6
          ],
          [
            8,
            5
          ],
          [
            7,
            5
          ],
          [
            6,
            5
          ],
          [
            6,
            4
          ],
          [
            7,
            4
          ],
          [
            8,
            4
          ]
        ]
      },
      {
        "id": "cyan",
        "color": "#5AC8FA",
        "colorName": "Cyan",
        "bgTint": "rgba(90, 200, 250, 0.22)",
        "start": [
          3,
          7
        ],
        "end": [
          1,
          5
        ],
        "solution": [
          [
            3,
            7
          ],
          [
            2,
            7
          ],
          [
            1,
            7
          ],
          [
            0,
            7
          ],
          [
            0,
            6
          ],
          [
            1,
            6
          ],
          [
            2,
            6
          ],
          [
            3,
            6
          ],
          [
            3,
            5
          ],
          [
            2,
            5
          ],
          [
            1,
            5
          ]
        ]
      }
    ]
  }
];
