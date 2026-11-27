import { DEFAULT_GRID_SIZE } from './constants';

// Simple mapping of characters to peg patterns
const charPatterns: Record<string, boolean[][]> = {
  'A': [
    [false, true, true, false],
    [true, false, false, true],
    [true, false, false, true],
    [true, true, true, true],
    [true, false, false, true],
    [true, false, false, true],
  ],
  'B': [
    [true, true, true, false],
    [true, false, false, true],
    [true, true, true, false],
    [true, false, false, true],
    [true, false, false, true],
    [true, true, true, false],
  ],
  'C': [
    [false, true, true, false],
    [true, false, false, true],
    [true, false, false, false],
    [true, false, false, false],
    [true, false, false, true],
    [false, true, true, false],
  ],
  'D': [
    [true, true, true, false],
    [true, false, false, true],
    [true, false, false, true],
    [true, false, false, true],
    [true, false, false, true],
    [true, true, true, false],
  ],
  'E': [
    [true, true, true, true],
    [true, false, false, false],
    [true, true, true, false],
    [true, false, false, false],
    [true, false, false, false],
    [true, true, true, true],
  ],
  'F': [
    [true, true, true, true],
    [true, false, false, false],
    [true, true, true, false],
    [true, false, false, false],
    [true, false, false, false],
    [true, false, false, false],
  ],
  'G': [
    [false, true, true, false],
    [true, false, false, true],
    [true, false, false, false],
    [true, false, true, true],
    [true, false, false, true],
    [false, true, true, true],
  ],
  'H': [
    [true, false, false, true],
    [true, false, false, true],
    [true, true, true, true],
    [true, false, false, true],
    [true, false, false, true],
    [true, false, false, true],
  ],
  'I': [
    [true, true, true],
    [false, true, false],
    [false, true, false],
    [false, true, false],
    [false, true, false],
    [true, true, true],
  ],
  'J': [
    [false, false, true],
    [false, false, true],
    [false, false, true],
    [false, false, true],
    [true, false, true],
    [false, true, false],
  ],
  'K': [
    [true, false, false, true],
    [true, false, true, false],
    [true, true, false, false],
    [true, false, true, false],
    [true, false, true, false],
    [true, false, false, true],
  ],
  'L': [
    [true, false, false, false],
    [true, false, false, false],
    [true, false, false, false],
    [true, false, false, false],
    [true, false, false, false],
    [true, true, true, true],
  ],
  'M': [
    [true, false, false, false, true],
    [true, true, false, true, true],
    [true, false, true, false, true],
    [true, false, false, false, true],
    [true, false, false, false, true],
    [true, false, false, false, true],
  ],
  'N': [
    [true, false, false, true],
    [true, true, false, true],
    [true, true, false, true],
    [true, false, true, true],
    [true, false, true, true],
    [true, false, false, true],
  ],
  'O': [
    [false, true, true, false],
    [true, false, false, true],
    [true, false, false, true],
    [true, false, false, true],
    [true, false, false, true],
    [false, true, true, false],
  ],
  'P': [
    [true, true, true, false],
    [true, false, false, true],
    [true, false, false, true],
    [true, true, true, false],
    [true, false, false, false],
    [true, false, false, false],
  ],
  'Q': [
    [false, true, true, false],
    [true, false, false, true],
    [true, false, false, true],
    [true, false, false, true],
    [true, false, true, true],
    [false, true, true, true],
  ],
  'R': [
    [true, true, true, false],
    [true, false, false, true],
    [true, false, false, true],
    [true, true, true, false],
    [true, false, true, false],
    [true, false, false, true],
  ],
  'S': [
    [false, true, true, true],
    [true, false, false, false],
    [false, true, true, false],
    [false, false, false, true],
    [true, false, false, true],
    [false, true, true, false],
  ],
  'T': [
    [true, true, true, true, true],
    [false, false, true, false, false],
    [false, false, true, false, false],
    [false, false, true, false, false],
    [false, false, true, false, false],
    [false, false, true, false, false],
  ],
  'U': [
    [true, false, false, true],
    [true, false, false, true],
    [true, false, false, true],
    [true, false, false, true],
    [true, false, false, true],
    [false, true, true, false],
  ],
  'V': [
    [true, false, false, true],
    [true, false, false, true],
    [true, false, false, true],
    [true, false, false, true],
    [false, true, true, false],
    [false, false, true, false],
  ],
  'W': [
    [true, false, false, false, true],
    [true, false, false, false, true],
    [true, false, false, false, true],
    [true, false, true, false, true],
    [true, true, false, true, true],
    [true, false, false, false, true],
  ],
  'X': [
    [true, false, false, true],
    [true, false, false, true],
    [false, true, true, false],
    [false, true, true, false],
    [true, false, false, true],
    [true, false, false, true],
  ],
  'Y': [
    [true, false, false, true],
    [true, false, false, true],
    [false, true, true, false],
    [false, false, true, false],
    [false, false, true, false],
    [false, false, true, false],
  ],
  'Z': [
    [true, true, true, true],
    [false, false, false, true],
    [false, false, true, false],
    [false, true, false, false],
    [true, false, false, false],
    [true, true, true, true],
  ],
  ' ': [
    [false, false],
    [false, false],
    [false, false],
    [false, false],
    [false, false],
    [false, false],
  ],
  '!': [
    [true],
    [true],
    [true],
    [true],
    [false],
    [true],
  ],
  '.': [
    [false],
    [false],
    [false],
    [false],
    [false],
    [true],
  ],
};

// Define character dimensions and spacing constants
const CHAR_HEIGHT = 6; // Standard height from patterns
const CHAR_SPACING_X = 1; // Pegs between characters horizontally
const LINE_HEIGHT = CHAR_HEIGHT + 1; // Pegs between lines vertically
const GRID_ROWS = DEFAULT_GRID_SIZE.rows;
const GRID_COLS = DEFAULT_GRID_SIZE.cols;

interface PegChange {
  row: number;
  col: number;
  color: string;
}

const SPACE_WIDTH = 3; // Width of a space (and of any character we have no pattern for)
const SIDE_MARGIN = 1; // Keep at least one empty column at each edge
const MAX_LINE_WIDTH = GRID_COLS - SIDE_MARGIN * 2;
const MAX_LINES = Math.floor((GRID_ROWS + 1) / LINE_HEIGHT);

const glyphWidth = (char: string): number => {
  const pattern = charPatterns[char];
  if (!pattern) return SPACE_WIDTH;
  return pattern.reduce((maxWidth, row) => Math.max(maxWidth, row.length), 0);
};

// Width in pegs of a run of characters, including the gaps between them
const runWidth = (chars: string[]): number =>
  chars.length === 0
    ? 0
    : chars.reduce((sum, ch) => sum + glyphWidth(ch), 0) + CHAR_SPACING_X * (chars.length - 1);

// Word-wrap the text into lines that fit the board. Words only break
// mid-word when a single word is wider than the whole board.
function layoutLines(text: string): string[][] {
  const lines: string[][] = [];
  let line: string[] = [];

  const words = text.toUpperCase().split(/\s+/).filter(Boolean);
  for (const word of words) {
    let chars = [...word];
    const candidate = line.length ? [...line, ' ', ...chars] : chars;
    if (runWidth(candidate) <= MAX_LINE_WIDTH) {
      line = candidate;
      continue;
    }
    if (line.length) {
      lines.push(line);
      line = [];
    }
    // Break an over-long word across lines
    while (runWidth(chars) > MAX_LINE_WIDTH) {
      let n = chars.length;
      while (n > 1 && runWidth(chars.slice(0, n)) > MAX_LINE_WIDTH) n--;
      lines.push(chars.slice(0, n));
      chars = chars.slice(n);
    }
    line = chars;
  }
  if (line.length) lines.push(line);
  return lines.slice(0, MAX_LINES);
}

// Turn text into peg changes, centered horizontally (per line) and
// vertically on the board.
export function textToPegPattern(text: string, selectedColor: string): PegChange[] {
  const pegChanges: PegChange[] = [];
  const lines = layoutLines(text);
  if (lines.length === 0) return pegChanges;

  const blockHeight = lines.length * CHAR_HEIGHT + (lines.length - 1) * (LINE_HEIGHT - CHAR_HEIGHT);
  let currentY = Math.floor((GRID_ROWS - blockHeight) / 2);

  for (const line of lines) {
    let currentX = Math.floor((GRID_COLS - runWidth(line)) / 2);
    for (const char of line) {
      const pattern = charPatterns[char];
      if (pattern) {
        for (let r = 0; r < pattern.length; r++) {
          for (let c = 0; c < pattern[r].length; c++) {
            if (!pattern[r][c]) continue;
            const pegRow = currentY + r;
            const pegCol = currentX + c;
            if (pegRow >= 0 && pegRow < GRID_ROWS && pegCol >= 0 && pegCol < GRID_COLS) {
              pegChanges.push({ row: pegRow, col: pegCol, color: selectedColor });
            }
          }
        }
      }
      currentX += glyphWidth(char) + CHAR_SPACING_X;
    }
    currentY += LINE_HEIGHT;
  }

  return pegChanges;
}
