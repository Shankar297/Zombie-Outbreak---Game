import { describe, it, expect, beforeEach } from 'vitest';
import { useRewardsStore } from '../store/useRewardsStore';

describe('useRewardsStore', () => {
  beforeEach(() => {
    useRewardsStore.setState({ points: 0, completedDrawings: 0, badges: [] });
  });

  it('should add 10 points and First Drawing badge on first reward', () => {
    const store = useRewardsStore.getState();
    store.addReward();
    
    const state = useRewardsStore.getState();
    expect(state.points).toBe(10);
    expect(state.completedDrawings).toBe(1);
    expect(state.badges).toContain('First Drawing');
  });

  it('should add 10 Drawings badge on 10th reward', () => {
    useRewardsStore.setState({ points: 90, completedDrawings: 9, badges: ['First Drawing'] });
    useRewardsStore.getState().addReward();
    
    const state = useRewardsStore.getState();
    expect(state.points).toBe(100);
    expect(state.completedDrawings).toBe(10);
    expect(state.badges).toContain('10 Drawings');
  });
});
