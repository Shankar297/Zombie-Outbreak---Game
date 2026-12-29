import { describe, it, expect, vi, beforeEach } from 'vitest';
import { saveDrawing, getDrawing, getAllDrawings, deleteDrawing } from '../utils/storage';


// Mock idb-keyval
vi.mock('idb-keyval', () => {
  let store: Record<string, any> = {};
  return {
    get: vi.fn(async (key: string) => store[key]),
    set: vi.fn(async (key: string, val: any) => { store[key] = val; }),
    keys: vi.fn(async () => Object.keys(store)),
    del: vi.fn(async (key: string) => { delete store[key]; }),
    clear: vi.fn(async () => { store = {}; })
  };
});

describe('Storage Utils', () => {
  beforeEach(async () => {
    const idbMock = await import('idb-keyval');
    await idbMock.clear();
    vi.clearAllMocks();
  });

  it('should save and retrieve a drawing', async () => {
    const mockDrawing = {
      id: '123',
      imageData: 'data:image/png;base64,...',
      createdAt: 1000,
      type: 'free' as const
    };

    await saveDrawing(mockDrawing);
    const retrieved = await getDrawing('123');
    
    expect(retrieved).toEqual(mockDrawing);
  });

  it('should retrieve all drawings', async () => {
    await saveDrawing({ id: '1', imageData: 'img1', createdAt: 100, type: 'free' });
    await saveDrawing({ id: '2', imageData: 'img2', createdAt: 200, type: 'coloring' });

    const all = await getAllDrawings();
    expect(all.length).toBe(2);
    // Should be sorted by createdAt descending
    expect(all[0].id).toBe('2');
    expect(all[1].id).toBe('1');
  });

  it('should delete a drawing', async () => {
    await saveDrawing({ id: '1', imageData: 'img1', createdAt: 100, type: 'free' });
    await deleteDrawing('1');
    const retrieved = await getDrawing('1');
    expect(retrieved).toBeUndefined();
  });
});
