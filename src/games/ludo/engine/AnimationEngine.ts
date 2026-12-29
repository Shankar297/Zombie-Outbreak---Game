import type { Token } from '../types';

export interface AnimationTask {
  token: Token;
  startX: number;
  startY: number;
  targetX: number;
  targetY: number;
  duration: number; // ms
  elapsed: number;
  onComplete?: () => void;
}

export class AnimationEngine {
  private activeAnimations: AnimationTask[] = [];

  public animateToken(
    token: Token,
    targetX: number,
    targetY: number,
    durationMs: number = 300,
    onComplete?: () => void
  ) {
    // Prevent concurrent animations on the same token
    this.activeAnimations = this.activeAnimations.filter(a => a.token.id !== token.id);

    this.activeAnimations.push({
      token,
      startX: token.visualX,
      startY: token.visualY,
      targetX,
      targetY,
      duration: durationMs,
      elapsed: 0,
      onComplete
    });
  }

  public update(dt: number) { // dt in ms
    for (let i = this.activeAnimations.length - 1; i >= 0; i--) {
      const anim = this.activeAnimations[i];
      anim.elapsed += dt;

      if (anim.elapsed >= anim.duration) {
        anim.token.visualX = anim.targetX;
        anim.token.visualY = anim.targetY;
        if (anim.onComplete) anim.onComplete();
        this.activeAnimations.splice(i, 1);
      } else {
        const t = anim.elapsed / anim.duration;
        // Ease out quad
        const ease = t * (2 - t);
        anim.token.visualX = anim.startX + (anim.targetX - anim.startX) * ease;
        anim.token.visualY = anim.startY + (anim.targetY - anim.startY) * ease;
      }
    }
  }

  public hasActiveAnimations(): boolean {
    return this.activeAnimations.length > 0;
  }
}
