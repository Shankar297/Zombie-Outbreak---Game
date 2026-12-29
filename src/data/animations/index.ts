import type { AnimationMetadata } from '../../engine/types';

// ─────────────────────────────────────────────────────────────────────────────
// LION (public/assets/animals/lion.svg) — uses named IDs
// ─────────────────────────────────────────────────────────────────────────────
export const lionAnimation: AnimationMetadata = {
  id: 'lion',
  animations: [
    { layer: 'mane',  type: 'breathing', duration: 3000, repeat: 'infinite' },
    { layer: 'face',  type: 'float',     duration: 2000, repeat: 'infinite' },
    { layer: 'eyeL',  type: 'blink',     duration: 4000, repeat: 'infinite', sound: 'blink.wav' },
    { layer: 'eyeR',  type: 'blink',     duration: 4000, repeat: 'infinite' },
    { layer: 'mouth', type: 'wiggle',    duration: 1500, repeat: 'infinite', sound: 'wiggle.wav' },
  ]
};

// ─────────────────────────────────────────────────────────────────────────────
// DOGGY — parsed SVG el_N index IDs (no id attrs in original SVG)
//
// Based on analysis:
//  el_0  = background (#FEFEFE)
//  el_1  = main body outline (#050505 near-black) at translate(392,0)
//  el_2..4 = body fill areas
//  el_5..11 = legs/paws
//  el_17 = dark patch at translate(435,125) — likely left eye area
//  el_25 = dark patch at translate(439.625,89.625) — likely right eye area  
//  el_27 = dark patch at translate(333,90) — nose or snout
//  el_23 = dark patch at translate(710, 211) — tail tip
//  el_7  = dark patch at translate(838, 411) — hind paw
//  el_9  = dark patch at translate(325.5, 437) — hind leg
// ─────────────────────────────────────────────────────────────────────────────
export const doggyAnimation: AnimationMetadata = {
  id: 'doggy',
  animations: [
    // Whole dog gently bounces (mainLayer = the Konva Layer)
    { layer: 'mainLayer', type: 'bounce', duration: 2000, repeat: 'infinite', sound: 'bounce.wav' },
    // Left eye blinks (el_17 at translate 435,125)
    { layer: 'el_17', type: 'blink', duration: 4000, repeat: 'infinite', sound: 'blink.wav' },
    // Right eye blinks (el_25 at translate 439,89)
    { layer: 'el_25', type: 'blink', duration: 4000, repeat: 'infinite' },
    // Tail tip wiggles (el_23 at translate 710,211)
    { layer: 'el_23', type: 'wiggle', duration: 600, repeat: 'infinite', sound: 'wiggle.wav' },
  ]
};

// ─────────────────────────────────────────────────────────────────────────────
// DEFAULT — works for any coloring page that has no specific profile
// Applies a gentle float + breathing to the whole drawing
// ─────────────────────────────────────────────────────────────────────────────
export const defaultAnimation: AnimationMetadata = {
  id: 'default',
  animations: [
    { layer: 'mainLayer', type: 'float',     duration: 2500, repeat: 'infinite', sound: 'bounce.wav' },
    { layer: 'mainLayer', type: 'breathing', duration: 3500, repeat: 'infinite' },
  ]
};

// ─────────────────────────────────────────────────────────────────────────────
// REGISTRY — maps SVG filename → AnimationMetadata
// Keys are compared against the last path-segment of state.image
// ─────────────────────────────────────────────────────────────────────────────
export const animationRegistry: Record<string, AnimationMetadata> = {
  'lion.svg': lionAnimation,
  'Doggy.svg': doggyAnimation,
  'default': defaultAnimation,
};
