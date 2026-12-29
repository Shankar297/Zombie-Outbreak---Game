import Konva from 'konva';
import type { AnimationInstruction, AnimationMetadata } from './types';

interface NodeSnapshot {
  x: number;
  y: number;
  rotation: number;
  scaleX: number;
  scaleY: number;
  offsetX: number;
  offsetY: number;
  opacity: number;
}

export class AnimationEngine {
  private tweens: Konva.Tween[] = [];
  private animations: Konva.Animation[] = [];
  private layer: Konva.Layer | null = null;
  private playbackSpeed = 1;
  private soundMap: Record<string, HTMLAudioElement> = {};
  private snapshots = new Map<Konva.Node, NodeSnapshot>();

  constructor(_stage: Konva.Stage, layer: Konva.Layer) {
    this.layer = layer;
    this.loadSounds();
  }

  private loadSounds() {
    if (typeof window !== 'undefined') {
      const sounds = ['bounce.wav', 'blink.wav', 'wiggle.wav'];
      sounds.forEach(name => {
        const audio = new Audio(`/sounds/${name}`);
        audio.volume = 0.6;
        this.soundMap[name] = audio;
      });
    }
  }

  private playSound(name?: string) {
    if (name && this.soundMap[name]) {
      const clone = this.soundMap[name].cloneNode() as HTMLAudioElement;
      clone.volume = this.soundMap[name].volume;
      clone.play().catch(() => {});
    }
  }

  /** Save original transform of a node before animating it */
  private snapshot(node: Konva.Node) {
    if (!this.snapshots.has(node)) {
      this.snapshots.set(node, {
        x: node.x(),
        y: node.y(),
        rotation: node.rotation(),
        scaleX: node.scaleX(),
        scaleY: node.scaleY(),
        offsetX: node.offsetX(),
        offsetY: node.offsetY(),
        opacity: node.opacity(),
      });
    }
  }

  /** Restore a node to its original transform */
  private restore(node: Konva.Node) {
    const snap = this.snapshots.get(node);
    if (snap) {
      node.x(snap.x);
      node.y(snap.y);
      node.rotation(snap.rotation);
      node.scaleX(snap.scaleX);
      node.scaleY(snap.scaleY);
      node.offsetX(snap.offsetX);
      node.offsetY(snap.offsetY);
      node.opacity(snap.opacity);
    }
  }

  public loadAnimations(metadata: AnimationMetadata) {
    this.stop(); // Clear existing (also restores node states)
    if (!this.layer) return;

    metadata.animations.forEach(instr => {
      let targetNode: Konva.Node | null = null;

      if (instr.layer === 'mainLayer') {
        targetNode = this.layer as unknown as Konva.Node;
      } else {
        targetNode = this.layer!.findOne(`#${instr.layer}`) || null;
      }

      if (!targetNode) {
        console.warn(`AnimationEngine: Node "#${instr.layer}" not found. Available IDs:`,
          this.layer!.children?.map(c => c.id()).filter(Boolean));
        return;
      }

      // Save original state before touching the node
      this.snapshot(targetNode);

      // Only set pivot center for true rotation animations (rotate/spin/scale).
      // blink, wiggle, swing, pulse, breathing etc. must NOT shift the node's position.
      const needsPivot = instr.layer !== 'mainLayer' && ['rotate', 'spin', 'scale'].includes(instr.type);
      if (needsPivot) {
        try {
          const box = targetNode.getClientRect({ skipTransform: true });
          const cx = box.x + box.width / 2;
          const cy = box.y + box.height / 2;
          if (isFinite(cx) && isFinite(cy)) {
            targetNode.offsetX(cx);
            targetNode.offsetY(cy);
            targetNode.x(targetNode.x() + cx);
            targetNode.y(targetNode.y() + cy);
          }
        } catch (_) {}
        // Re-snapshot after offset adjustment so procedural anims use correct baseline
        this.snapshots.set(targetNode, {
          x: targetNode.x(),
          y: targetNode.y(),
          rotation: targetNode.rotation(),
          scaleX: targetNode.scaleX(),
          scaleY: targetNode.scaleY(),
          offsetX: targetNode.offsetX(),
          offsetY: targetNode.offsetY(),
          opacity: targetNode.opacity(),
        });
      }

      this.createAnimation(targetNode, instr);
    });
  }

  private createAnimation(node: Konva.Node, instr: AnimationInstruction) {
    const proceduralTypes = ['pulse', 'breathing', 'bounce', 'float', 'wiggle', 'blink', 'swim', 'walk', 'swing', 'shake'];
    if (proceduralTypes.includes(instr.type)) {
      this.createProceduralAnimation(node, instr);
    } else {
      const duration = instr.duration ? instr.duration / 1000 : 1;
      const easing = this.getEasing(instr.easing);
      this.createTween(node, instr, duration, easing);
    }
  }

  private createProceduralAnimation(node: Konva.Node, instr: AnimationInstruction) {
    const snap = this.snapshots.get(node)!;
    const durationSec = instr.duration ? instr.duration / 1000 : 1;
    let lastCycle = -1;

    const anim = new Konva.Animation((frame) => {
      if (!frame) return;
      const time = (frame.time / 1000) * this.playbackSpeed;
      const t = time / durationSec; // normalized 0→1 per cycle

      // Play sound once per cycle
      const currentCycle = Math.floor(time / durationSec);
      if (currentCycle > lastCycle) {
        lastCycle = currentCycle;
        this.playSound(instr.sound);
      }

      switch (instr.type) {
        // ─── Breathing / Pulse ─────────────────────────────────────────────
        case 'pulse':
        case 'breathing': {
          const s = snap.scaleX + Math.sin(t * Math.PI * 2) * 0.04;
          node.scale({ x: s, y: s });
          break;
        }
        // ─── Bounce (vertical, using ease-in-out abs-sin) ──────────────────
        case 'bounce': {
          // Absolute sin gives smooth parabolic up-down motion
          const offset = Math.abs(Math.sin(t * Math.PI)) * -40;
          node.y(snap.y + offset);
          break;
        }
        // ─── Float (gentle up-down sine) ──────────────────────────────────
        case 'float': {
          const offset = Math.sin(t * Math.PI * 2) * 12;
          node.y(snap.y + offset);
          break;
        }
        // ─── Swim (left-right sine + slight tilt) ─────────────────────────
        case 'swim': {
          const offsetX = Math.sin(t * Math.PI * 2) * 20;
          const tilt = Math.sin(t * Math.PI * 2) * 5;
          node.x(snap.x + offsetX);
          node.rotation(snap.rotation + tilt);
          break;
        }
        // ─── Walk (forward-back bob) ───────────────────────────────────────
        case 'walk': {
          const offsetX = Math.sin(t * Math.PI * 2) * 15;
          const offsetY = Math.abs(Math.sin(t * Math.PI * 4)) * -6;
          node.x(snap.x + offsetX);
          node.y(snap.y + offsetY);
          break;
        }
        // ─── Swing (pendulum rotation) ─────────────────────────────────────
        case 'swing': {
          const rot = Math.sin(t * Math.PI * 2) * 20;
          node.rotation(snap.rotation + rot);
          break;
        }
        // ─── Shake (rapid x jitter) ────────────────────────────────────────
        case 'shake': {
          const jitter = (Math.random() - 0.5) * 8;
          node.x(snap.x + jitter);
          break;
        }
        // ─── Wiggle (rotation oscillation) ────────────────────────────────
        case 'wiggle': {
          const rot = Math.sin(t * Math.PI * 2) * 12;
          node.rotation(snap.rotation + rot);
          break;
        }
        // ─── Blink (scaleY to 0 briefly) ──────────────────────────────────
        case 'blink': {
          const phase = t % 1;
          // Close for last 7% of cycle
          if (phase > 0.93) {
            node.scaleY(snap.scaleY * 0.05);
          } else {
            node.scaleY(snap.scaleY);
          }
          break;
        }
      }
    }, this.layer!);

    this.animations.push(anim);
  }

  private createTween(node: Konva.Node, instr: AnimationInstruction, duration: number, easing: any) {
    const snap = this.snapshots.get(node);
    const config: any = { node, duration: duration / this.playbackSpeed, easing };

    if (instr.type === 'rotate') config.rotation = (snap?.rotation ?? 0) + (instr.angle || 360);
    if (instr.type === 'scale') { config.scaleX = instr.scaleX ?? 1; config.scaleY = instr.scaleY ?? 1; }
    if (instr.type === 'translate') { config.x = (snap?.x ?? 0) + (instr.x || 0); config.y = (snap?.y ?? 0) + (instr.y || 0); }
    if (instr.type === 'opacity') config.opacity = instr.opacity ?? 0;
    if (instr.type === 'grow')   { config.scaleX = (snap?.scaleX ?? 1) * 1.25; config.scaleY = (snap?.scaleY ?? 1) * 1.25; }
    if (instr.type === 'shrink') { config.scaleX = (snap?.scaleX ?? 1) * 0.75; config.scaleY = (snap?.scaleY ?? 1) * 0.75; }
    if (instr.type === 'fade')   config.opacity = 0;
    if (instr.type === 'glow')   config.opacity = 0.5; // simplification

    const tween = new Konva.Tween(config);
    this.tweens.push(tween);
  }

  private getEasing(easingStr?: string) {
    switch (easingStr) {
      case 'easeIn':    return Konva.Easings.EaseIn;
      case 'easeOut':   return Konva.Easings.EaseOut;
      case 'easeInOut': return Konva.Easings.EaseInOut;
      case 'bounce':    return Konva.Easings.BounceEaseOut;
      case 'elastic':   return Konva.Easings.ElasticEaseOut;
      default:          return Konva.Easings.Linear;
    }
  }

  public play() {
    this.tweens.forEach(t => t.play());
    this.animations.forEach(a => a.start());
    this.layer?.batchDraw();
  }

  public pause() {
    this.tweens.forEach(t => t.pause());
    this.animations.forEach(a => a.stop());
  }

  public stop() {
    // Stop everything
    this.tweens.forEach(t => { try { t.reset(); t.destroy(); } catch {} });
    this.animations.forEach(a => { try { a.stop(); } catch {} });
    this.tweens = [];
    this.animations = [];

    // Restore all nodes to original state
    this.snapshots.forEach((_, node) => this.restore(node));
    this.snapshots.clear();

    this.layer?.batchDraw();
  }

  public setSpeed(speed: number) {
    this.playbackSpeed = Math.max(0.1, speed);
  }

  public destroy() {
    this.stop();
    this.layer = null;
  }
}
