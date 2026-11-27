
import React from 'react';
import { cn } from '@/lib/utils';

interface PegProps {
  isActive: boolean;
  color: string;
  row: number;
  col: number;
  glowClass?: string;
  isStencil?: boolean;
}

const Peg: React.FC<PegProps> = ({
  isActive,
  color,
  row,
  col,
  glowClass,
  isStencil = false
}) => {
  // Pointer input is handled by the board; data-* lets it find this peg.
  return (
    <div 
      className={cn(
        "w-4 h-4 rounded-full border border-gray-700 transition-all duration-150 cursor-pointer hover:scale-110",
        isActive && color !== 'transparent' ? glowClass : '',
        isActive && color !== 'transparent' ? 'border-gray-400' : 'bg-gray-800',
        isStencil && !isActive ? 'ring-2 ring-gray-400 ring-opacity-60' : ''
      )}
      style={{ 
        backgroundColor: isActive ? color : undefined,
        // Custom colors have no preset glow class, so glow inline (70% alpha).
        boxShadow: isActive && !glowClass && /^#[0-9a-f]{6}$/i.test(color)
          ? `0 0 10px 2px ${color}b3`
          : undefined,
      }}
      data-peg=""
      data-row={row}
      data-col={col}
    />
  );
};

export default React.memo(Peg);
