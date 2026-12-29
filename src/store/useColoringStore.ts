import { create } from 'zustand';

type Tool = 'fill' | 'brush' | 'eraser';

interface ColoringState {
  activeTool: Tool;
  selectedColor: string;
  brushSize: number;
  activeCategory: string;
  activeDifficulty: string;
  setActiveTool: (tool: Tool) => void;
  setSelectedColor: (color: string) => void;
  setBrushSize: (size: number) => void;
  setActiveCategory: (category: string) => void;
  setActiveDifficulty: (difficulty: string) => void;
}

export const useColoringStore = create<ColoringState>((set) => ({
  activeTool: 'fill',
  selectedColor: '#FF6B6B',
  brushSize: 10,
  activeCategory: 'Animals',
  activeDifficulty: 'easy',
  setActiveTool: (tool) => set({ activeTool: tool }),
  setSelectedColor: (color) => set({ selectedColor: color }),
  setBrushSize: (size) => set({ brushSize: size }),
  setActiveCategory: (category) => set({ activeCategory: category }),
  setActiveDifficulty: (difficulty) => set({ activeDifficulty: difficulty }),
}));
