import React, { useState } from 'react';
import { PEG_COLORS } from '@/lib/constants';
import { cn } from '@/lib/utils';

interface ColorPaletteProps {
  selectedColor: string;
  onSelectColor: (color: string) => void;
  horizontal?: boolean;
}

const RAINBOW =
  'conic-gradient(#E63946, #F77F00, #FCCA46, #90BE6D, #43AA8B, #4D9DE0, #8338EC, #FF006E, #E63946)';

const ColorPalette: React.FC<ColorPaletteProps> = ({ selectedColor, onSelectColor, horizontal = false }) => {
  const [customColor, setCustomColor] = useState<string | null>(null);
  const isCustomSelected =
    !!customColor && selectedColor === customColor &&
    !PEG_COLORS.some(c => c.value.toLowerCase() === selectedColor.toLowerCase());

  return (
    <div className={cn("flex gap-2 items-center", horizontal ? "flex-row" : "flex-col")}>
      {PEG_COLORS.map((color) => (
        <button
          key={color.name}
          className={cn(
            "w-8 h-8 rounded-full transition-transform duration-200",
            color.tailwindClass,
            color.glowClass,
            selectedColor === color.value ? "scale-125 ring-2 ring-white" : "hover:scale-110"
          )}
          onClick={() => onSelectColor(color.value)}
          title={color.name}
        />
      ))}

      {/* Custom color: rainbow ring around the chosen color; opens the native color picker */}
      <label
        title="Custom color"
        className={cn(
          "relative w-8 h-8 rounded-full p-[3px] cursor-pointer transition-transform duration-200",
          isCustomSelected ? "scale-125 ring-2 ring-white" : "hover:scale-110"
        )}
        style={{
          background: RAINBOW,
          boxShadow: customColor ? `0 0 10px 2px ${customColor}b3` : undefined,
        }}
      >
        <span
          className="flex w-full h-full items-center justify-center rounded-full text-white text-lg font-bold leading-none"
          style={{ background: customColor ?? '#1f2937' }}
        >
          {customColor ? '' : '+'}
        </span>
        <input
          type="color"
          aria-label="Pick a custom color"
          value={customColor ?? '#ffffff'}
          onChange={(e) => {
            setCustomColor(e.target.value);
            onSelectColor(e.target.value);
          }}
          onClick={() => {
            // Re-selecting the existing custom color without changing it
            if (customColor) onSelectColor(customColor);
          }}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        />
      </label>
    </div>
  );
};

export default ColorPalette;
