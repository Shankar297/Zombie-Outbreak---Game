import React from 'react';

export const Background: React.FC = () => {
  return (
    <div className="absolute inset-0 bg-slate-950 overflow-hidden pointer-events-none select-none">
      {/* Dark Ambient Radial Glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-amber-500/10 rounded-full blur-3xl" />
      <div className="absolute bottom-10 left-1/2 -translate-x-1/2 w-[400px] h-[200px] bg-red-500/5 rounded-full blur-2xl" />
      
      {/* Soft Grid / Subtle Line Patterns matching reference image */}
      <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:32px_32px]" />
    </div>
  );
};
