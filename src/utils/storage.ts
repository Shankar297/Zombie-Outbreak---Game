import { get, set, keys, del } from 'idb-keyval';

export interface SavedDrawing {
  id: string;
  imageData: string; // Base64 data URL
  createdAt: number;
  category?: string;
  type: 'coloring' | 'free';
  // State for resuming
  coloringState?: {
    image: string;
    title: string;
    colors: Record<string, string>;
  };
  freeDrawingState?: {
    lines: any[];
    background: string;
  };
}

const DRAWINGS_PREFIX = 'drawing_';

export const saveDrawing = async (drawing: SavedDrawing) => {
  await set(DRAWINGS_PREFIX + drawing.id, drawing);
};

export const getDrawing = async (id: string): Promise<SavedDrawing | undefined> => {
  return await get(DRAWINGS_PREFIX + id);
};

export const getAllDrawings = async (): Promise<SavedDrawing[]> => {
  const allKeys = await keys();
  const drawingKeys = allKeys.filter(k => typeof k === 'string' && k.startsWith(DRAWINGS_PREFIX));
  
  const drawings: SavedDrawing[] = [];
  for (const key of drawingKeys) {
    const d = await get(key);
    if (d) drawings.push(d);
  }
  
  return drawings.sort((a, b) => b.createdAt - a.createdAt);
};

export const deleteDrawing = async (id: string) => {
  await del(DRAWINGS_PREFIX + id);
};
