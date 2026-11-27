import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import Peg from './Peg';
import ColorPalette from './ColorPalette';
import ToolBar from './ToolBar';
import StencilSelector from './StencilSelector';
import { PEG_COLORS, DEFAULT_GRID_SIZE, EMPTY_COLOR, TOOLS, STENCILS } from '@/lib/constants';
import { textToPegPattern } from '@/lib/textToPegs';
import { toast } from "sonner";
import { toPng } from 'html-to-image';

interface LiteBriteBoardProps {}

// Phones held upright: put colors and tools above/below the board instead of beside it.
const PORTRAIT_QUERY = '(orientation: portrait)';
function useIsPortrait() {
  const [portrait, setPortrait] = useState(
    () => typeof window !== 'undefined' && window.matchMedia(PORTRAIT_QUERY).matches
  );
  useEffect(() => {
    const mq = window.matchMedia(PORTRAIT_QUERY);
    const onChange = () => setPortrait(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  return portrait;
}

const LiteBriteBoard: React.FC<LiteBriteBoardProps> = () => {
  const isPortrait = useIsPortrait();
  const rows = DEFAULT_GRID_SIZE.rows;
  const cols = DEFAULT_GRID_SIZE.cols;

  // Initialize the grid with empty pegs
  const [grid, setGrid] = useState<Array<Array<string>>>(() =>
    Array.from({ length: rows }, () => Array(cols).fill(EMPTY_COLOR))
  );
  
  // Add history for undo functionality
  const [history, setHistory] = useState<Array<Array<Array<string>>>>([]);

  const [selectedColor, setSelectedColor] = useState(PEG_COLORS[0].value);
  const [activeTool, setActiveTool] = useState(TOOLS.PAINT);
  const [isPainting, setIsPainting] = useState(false);
  const [activeStencil, setActiveStencil] = useState<string | null>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  // ** Sound Effect **
  const clickSound = useMemo(() => {
    // Ensure this runs only on the client-side
    if (typeof window !== 'undefined') {
      // Path relative to the public folder
      return new Audio(`${import.meta.env.BASE_URL}click.wav`); 
    } 
    return null;
  }, []);

  const playClickSound = useCallback(() => {
    if (clickSound) {
      clickSound.currentTime = 0; // Rewind to start in case of rapid clicks
      clickSound.play().catch(error => {
        // Autoplay policy might block the sound initially
        console.error("Error playing click sound:", error);
        // Consider adding a user interaction (e.g., a general 'enable sound' button)
        // if sound doesn't play automatically.
      });
    }
  }, [clickSound]);

  // ** NEW Callback to play Color Selection Sound **
  const handleColorSelect = useCallback((color: string) => {
    setSelectedColor(color);
    setActiveTool(TOOLS.PAINT); // Picking a color means you want to paint
  }, []);

  const MAX_HISTORY = 50;

  // Keep a ref to the latest grid so pointer handlers and stroke-end logic
  // can read it without stale closures.
  const latestGridRef = useRef(grid);
  useEffect(() => {
    latestGridRef.current = grid;
  }, [grid]);

  const pushHistory = useCallback((snapshot: string[][]) => {
    setHistory(prev => [...prev.slice(-(MAX_HISTORY - 1)), snapshot]);
  }, []);

  // Save current state to history before making a one-shot change (text, clear)
  const saveToHistory = useCallback(() => {
    pushHistory(latestGridRef.current);
  }, [pushHistory]);

  // Handle undo
  const handleUndo = useCallback(() => {
    if (history.length > 0) {
      const previousState = history[history.length - 1];
      setGrid(previousState);
      setHistory(prev => prev.slice(0, -1));
      toast.info("Undo successful");
    } else {
      toast.info("Nothing to undo");
    }
  }, [history]);

  // ** Stroke handling (mouse, touch and pen via Pointer Events) **
  // A stroke is one press-drag-release. Its mode is decided on press:
  // eraser tool, or pressing a peg that already has the selected color, erases;
  // otherwise it paints. One stroke = one undo step.
  const strokeRef = useRef<{
    mode: 'paint' | 'erase';
    snapshot: string[][];
    lastCell: string | null;
  } | null>(null);

  const applyToCell = useCallback((row: number, col: number) => {
    const stroke = strokeRef.current;
    if (!stroke) return;
    const key = `${row}-${col}`;
    if (stroke.lastCell === key) return;
    stroke.lastCell = key;

    const newColor = stroke.mode === 'erase' ? EMPTY_COLOR : selectedColor;
    setGrid(prevGrid => {
      if (!prevGrid[row] || prevGrid[row][col] === newColor) return prevGrid;
      const newGrid = prevGrid.map(r => [...r]);
      newGrid[row][col] = newColor;
      return newGrid;
    });
    if (latestGridRef.current[row]?.[col] !== newColor) {
      playClickSound();
    }
  }, [selectedColor, playClickSound]);

  // Find the peg under a screen point (works for touch, where the pointer
  // stays captured by the element the finger first touched).
  const pegAt = (x: number, y: number): [number, number] | null => {
    const el = document.elementFromPoint(x, y) as HTMLElement | null;
    const pegEl = el?.closest('[data-peg]') as HTMLElement | null;
    if (!pegEl || !gridRef.current?.contains(pegEl)) return null;
    return [Number(pegEl.dataset.row), Number(pegEl.dataset.col)];
  };

  const handlePointerDown = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return; // left click / primary touch only
    const cell = pegAt(e.clientX, e.clientY);
    if (!cell) return;
    e.preventDefault();
    const [row, col] = cell;
    const current = latestGridRef.current[row][col];
    const erase =
      activeTool === TOOLS.ERASER ||
      (activeTool === TOOLS.PAINT && current === selectedColor);
    strokeRef.current = {
      mode: erase ? 'erase' : 'paint',
      snapshot: latestGridRef.current,
      lastCell: null,
    };
    setIsPainting(true);
    applyToCell(row, col);
  }, [activeTool, selectedColor, applyToCell]);

  const handlePointerMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (!strokeRef.current) return;
    const cell = pegAt(e.clientX, e.clientY);
    if (cell) applyToCell(cell[0], cell[1]);
  }, [applyToCell]);

  // End the stroke anywhere on the page (or if the browser cancels it).
  useEffect(() => {
    const endStroke = () => {
      const stroke = strokeRef.current;
      if (!stroke) return;
      strokeRef.current = null;
      setIsPainting(false);
      // Wait for the last setGrid to land, then record undo only if something changed.
      requestAnimationFrame(() => {
        if (latestGridRef.current !== stroke.snapshot) {
          pushHistory(stroke.snapshot);
        }
      });
    };
    window.addEventListener('pointerup', endStroke);
    window.addEventListener('pointercancel', endStroke);
    return () => {
      window.removeEventListener('pointerup', endStroke);
      window.removeEventListener('pointercancel', endStroke);
    };
  }, [pushHistory]);

  // Handle text submission
  const handleTextSubmit = (text: string) => {
    if (!text.trim()) {
      toast.error("Please enter some text!");
      return;
    }
    
    saveToHistory();
    
    // Calculate peg changes using the updated function (defaults to startRow=2, startCol=2)
    const pegChanges = textToPegPattern(text, selectedColor); // Removed the 3rd boolean argument
    
    if (pegChanges.length === 0) {
      toast.error("Unable to place text on the board!");
      return;
    }
    
    setGrid(prevGrid => {
      const newGrid = prevGrid.map(row => [...row]);
      
      pegChanges.forEach(change => {
        if (change.row >= 0 && change.row < rows && change.col >= 0 && change.col < cols) {
          newGrid[change.row][change.col] = change.color;
        }
      });
      
      return newGrid;
    });

    toast.success("Text placed on the board!");
    setActiveTool(TOOLS.PAINT); // Switch back to paint tool after text placement
  };

  // Clear the board
  const handleClear = () => {
    saveToHistory();
    setGrid(Array(rows).fill(null).map(() => Array(cols).fill(EMPTY_COLOR)));
    toast.info("Board cleared!");
  };

  // ** Handle stencil selection **
  const handleStencilSelect = useCallback((stencilId: string | null) => {
    setActiveStencil(stencilId);
    if (stencilId) {
      toast.info(`${STENCILS.find(s => s.id === stencilId)?.name} stencil activated`);
    } else {
      toast.info("Stencil removed");
    }
  }, []);

  // ** NEW Function to clear the board (New Scene) **
  const handleNewScene = useCallback(() => {
    saveToHistory(); // Save the state *before* clearing
    // Use DEFAULT_GRID_SIZE.rows and .cols correctly
    const newEmptyGrid = Array.from({ length: DEFAULT_GRID_SIZE.rows }, () => 
      Array(DEFAULT_GRID_SIZE.cols).fill(EMPTY_COLOR)
    );
    setGrid(newEmptyGrid); 
    // Do we need to save the pre-cleared state again? saveToHistory already did.
    // setHistory(prev => [...prev, grid]); // Removed potentially duplicate history save
    toast.success("New scene created!");
  }, [saveToHistory]);

  // ** NEW Function to Export Grid as PNG **
  const handleExport = useCallback(async () => {
    if (gridRef.current === null) {
      toast.error("Could not find grid element to export.");
      return;
    }

    try {
      const dataUrl = await toPng(gridRef.current, { 
        cacheBust: true, // Avoid issues with cached images
        backgroundColor: '#000000' // Explicitly set background for transparency issues
      });
      const link = document.createElement('a');
      link.download = 'brite-lite-creation.png';
      link.href = dataUrl;
      link.click();
      toast.success("Exported as PNG!");
    } catch (err) {
      console.error('Oops, something went wrong!', err);
      toast.error("Failed to export image.");
    }
  }, []);

  // Find the appropriate glow class for a color
  const getGlowClass = (color: string) => {
    const pegColor = PEG_COLORS.find(c => c.value === color);
    return pegColor ? pegColor.glowClass : '';
  };

  // ** NEW Tool Change Handler (combines sound and state update) **
  const handleToolChange = useCallback((tool: string) => {
    setActiveTool(tool); // Then update the state
  }, []);

  // Get stencil overlay pattern if a stencil is active
  const getStencilPattern = useCallback(() => {
    if (!activeStencil) return null;
    
    const stencil = STENCILS.find(s => s.id === activeStencil);
    if (!stencil) return null;
    
    // Center the stencil pattern on the grid
    const pattern = stencil.data;
    const patternHeight = pattern.length;
    const patternWidth = pattern[0].length;
    
    const startRow = Math.floor((rows - patternHeight) / 2);
    const startCol = Math.floor((cols - patternWidth) / 2);
    
    return { pattern, startRow, startCol };
  }, [activeStencil, rows, cols]);

  // Check if a peg is part of the stencil pattern
  const isPegInStencilPattern = useCallback((row: number, col: number) => {
    const stencilData = getStencilPattern();
    if (!stencilData) return false;
    
    const { pattern, startRow, startCol } = stencilData;
    const patternRow = row - startRow;
    const patternCol = col - startCol;
    
    // Check if within pattern bounds and if the pattern has an 'X' at this position
    if (
      patternRow >= 0 &&
      patternRow < pattern.length &&
      patternCol >= 0 &&
      patternCol < pattern[0].length
    ) {
      return pattern[patternRow][patternCol] === 'X';
    }
    
    return false;
  }, [getStencilPattern]);

  return (
    // Landscape: colors | board | tools side by side. Portrait: stacked.
    <div className={isPortrait ? "flex flex-col items-center p-2 gap-4" : "flex justify-center items-start p-2 gap-2"}> 

      {/* Color Palette (left column, or a row above the board in portrait) */}
      <div className={isPortrait ? "flex flex-row items-center gap-3" : "flex flex-col items-center gap-2"}> 
        <span className={isPortrait ? "sr-only" : "text-lg font-medium text-gray-300 mb-2"}>Colors</span>
        <ColorPalette 
          selectedColor={selectedColor} 
          onSelectColor={handleColorSelect} 
          horizontal={isPortrait}
        />
      </div>

      {/* Center Column: Grid and Stencils */}
      <div className="flex flex-col items-center gap-2">
        <div className="p-6 rounded-lg shadow-xl inline-block border-4 border-gray-600 bg-gradient-to-r from-red-500 via-blue-500 to-red-500 bg-size-200 animate-gradient-xy"> 
          <div 
            ref={gridRef}
            className="grid gap-1 bg-black p-4 rounded-lg shadow-lg border border-gray-700"
            style={{
              gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
              userSelect: 'none', // Prevent text selection during drag
              touchAction: 'none', // Let fingers draw instead of scrolling the page
              cursor: activeTool === TOOLS.ERASER ? 'cell' : undefined,
            }}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
          >
            {grid.map((row, rowIndex) =>
              row.map((pegColor, colIndex) => (
                <Peg
                  key={`${rowIndex}-${colIndex}`}
                  isActive={pegColor !== EMPTY_COLOR}
                  color={pegColor}
                  row={rowIndex}
                  col={colIndex}
                  glowClass={getGlowClass(pegColor)}
                  isStencil={isPegInStencilPattern(rowIndex, colIndex)}
                />
              ))
            )}
          </div>
        </div>
        
        {/* Stencil Selector - Now placed beneath the grid */}
        <div className="mt-4 flex items-center gap-4">
          <span className="text-lg font-medium text-gray-300">Stencils:</span>
          <StencilSelector
            onSelectStencil={handleStencilSelect}
            activeStencil={activeStencil}
          />
        </div>
      </div>

      {/* Tools (right column, or a row below the board in portrait) */}
      <div className="flex flex-col items-center gap-6"> 
        <div className="flex flex-col items-center gap-2">
          <span className={isPortrait ? "sr-only" : "text-lg font-medium text-gray-300 mb-2"}>Tools</span>
          <ToolBar 
            activeTool={activeTool} 
            onToolChange={handleToolChange} 
            onTextSubmit={handleTextSubmit}
            onClear={handleClear}
            onUndo={handleUndo}
            onNewScene={handleNewScene}
            onExport={handleExport}
            horizontal={isPortrait}
          />
        </div>
      </div>

    </div>
  );
};

export default LiteBriteBoard;
