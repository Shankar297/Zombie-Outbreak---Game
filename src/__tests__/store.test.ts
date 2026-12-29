import { describe, it, expect, beforeEach } from 'vitest';
import { useColoringStore } from '../store/useColoringStore';
import { useSettingsStore } from '../store/useSettingsStore';

describe('useColoringStore', () => {
  beforeEach(() => {
    useColoringStore.setState({ activeTool: 'fill', selectedColor: '#FF6B6B', brushSize: 10 });
  });

  it('should set active tool', () => {
    const store = useColoringStore.getState();
    expect(store.activeTool).toBe('fill');
    
    store.setActiveTool('brush');
    expect(useColoringStore.getState().activeTool).toBe('brush');
  });

  it('should set selected color', () => {
    const store = useColoringStore.getState();
    store.setSelectedColor('#000000');
    expect(useColoringStore.getState().selectedColor).toBe('#000000');
  });
});

describe('useSettingsStore', () => {
  beforeEach(() => {
    useSettingsStore.setState({ soundEnabled: true, musicEnabled: true, theme: 'light' });
  });

  it('should toggle sound', () => {
    const store = useSettingsStore.getState();
    expect(store.soundEnabled).toBe(true);
    
    store.toggleSound();
    expect(useSettingsStore.getState().soundEnabled).toBe(false);
  });
});
