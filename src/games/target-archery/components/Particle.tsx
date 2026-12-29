import React from 'react';
import type { ParticleItem } from '../types';

interface ParticleProps {
  particle: ParticleItem;
}

export const Particle: React.FC<ParticleProps> = ({ particle }) => {
  return (
    <div
      style={{
        left: `${particle.x}px`,
        top: `${particle.y}px`,
        width: `${particle.size}px`,
        height: `${particle.size}px`,
        backgroundColor: particle.color,
        opacity: particle.life,
        boxShadow: `0 0 ${particle.size * 2}px ${particle.color}`,
      }}
      className="absolute rounded-full pointer-events-none transform -translate-x-1/2 -translate-y-1/2 z-30"
    />
  );
};
