export type AnimationEasing = 
  | 'linear'
  | 'easeIn'
  | 'easeOut'
  | 'easeInOut'
  | 'bounce'
  | 'elastic';

export interface AnimationInstruction {
  layer: string; // The ID of the SVG path/circle
  type: 
    | 'rotate' 
    | 'translate' 
    | 'scale' 
    | 'opacity' 
    | 'bounce' 
    | 'float' 
    | 'swing' 
    | 'shake' 
    | 'pulse' 
    | 'breathing' 
    | 'spin' 
    | 'orbit' 
    | 'wiggle' 
    | 'blink' 
    | 'twinkle' 
    | 'wave' 
    | 'grow' 
    | 'shrink' 
    | 'jump' 
    | 'fly' 
    | 'swim' 
    | 'walk' 
    | 'roll' 
    | 'glow' 
    | 'fade';
  
  // Base properties
  duration?: number; // ms
  delay?: number; // ms
  repeat?: number | 'infinite';
  yoyo?: boolean; // If true, reverse direction every other iteration
  easing?: AnimationEasing;
  
  // Type-specific properties
  angle?: number;
  x?: number;
  y?: number;
  scaleX?: number;
  scaleY?: number;
  opacity?: number;
  radius?: number; // For orbit
  
  // Custom transform origin (0 to 1 relative to bounding box)
  originX?: number;
  originY?: number;

  // Audio to play when animation cycles
  sound?: string;
}

export interface AnimationMetadata {
  id: string; // ID of the drawing
  animations: AnimationInstruction[];
}
