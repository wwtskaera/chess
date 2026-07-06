import { check, make_array, side_finder, get_mapping, piece_loc } from './moves';

// ---------------------------------------------------------------------------
// check()  – validates that a coordinate is inside the board
// ---------------------------------------------------------------------------
describe('check', () => {
  const lx = 8;
  const ly = 8;

  it('returns true for a coordinate in the centre of the board', () => {
    expect(check(4, 4, lx, ly)).toBe(true);
  });

  it('returns true for the top-left corner (0, 0)', () => {
    expect(check(0, 0, lx, ly)).toBe(true);
  });

  it('returns true for the bottom-right corner (7, 7)', () => {
    expect(check(7, 7, lx, ly)).toBe(true);
  });

  it('returns false when x is negative', () => {
    expect(check(-1, 4, lx, ly)).toBe(false);
  });

  it('returns false when y is negative', () => {
    expect(check(4, -1, lx, ly)).toBe(false);
  });

  it('returns false when x equals the board width', () => {
    expect(check(8, 4, lx, ly)).toBe(false);
  });

  it('returns false when y equals the board height', () => {
    expect(check(4, 8, lx, ly)).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// make_array()  – builds an array of empty strings of a given length
// ---------------------------------------------------------------------------
describe('make_array', () => {
  it('returns an array of the requested length', () => {
    expect(make_array(8)).toHaveLength(8);
  });

  it('fills every element with an empty string', () => {
    const arr = make_array(5);
    arr.forEach(el => expect(el).toBe(''));
  });

  it('returns an empty array when called with 0', () => {
    expect(make_array(0)).toEqual([]);
  });
});

// ---------------------------------------------------------------------------
// side_finder()  – determines which side (W / B) a piece belongs to
// ---------------------------------------------------------------------------
describe('side_finder', () => {
  // White back-rank pieces
  it('identifies white rook R1 as W', () => expect(side_finder('R1')).toBe('W'));
  it('identifies white king K1 as W', () => expect(side_finder('K1')).toBe('W'));
  it('identifies white queen Q1 as W', () => expect(side_finder('Q1')).toBe('W'));

  // Black back-rank pieces
  it('identifies black rook R3 as B', () => expect(side_finder('R3')).toBe('B'));
  it('identifies black king K2 as B', () => expect(side_finder('K2')).toBe('B'));
  it('identifies black queen Q2 as B', () => expect(side_finder('Q2')).toBe('B'));

  // Pawns – indices 1-8 are white (P1–P8), 9-16 are black (P9–P16)
  it('identifies white pawn P1 as W', () => expect(side_finder('P1')).toBe('W'));
  it('identifies white pawn P8 as W', () => expect(side_finder('P8')).toBe('W'));
  it('identifies black pawn P9 as B', () => expect(side_finder('P9')).toBe('B'));
  it('identifies black pawn P16 as B', () => expect(side_finder('P16')).toBe('B'));
});

// ---------------------------------------------------------------------------
// piece_loc()  – finds the [row, col] of a named piece on the board
// ---------------------------------------------------------------------------
describe('piece_loc', () => {
  // Build a minimal 3×3 board with one piece placed at (row=1, col=2)
  const board = [
    ['', '', ''],
    ['', '', 'K1'],
    ['', '', ''],
  ];

  it('returns the correct [row, col] for a piece that exists', () => {
    expect(piece_loc(board, 'K1')).toEqual([1, 2]);
  });

  it('returns [-1, -1] when the piece is not on the board', () => {
    expect(piece_loc(board, 'Q1')).toEqual([-1, -1]);
  });
});

// ---------------------------------------------------------------------------
// get_mapping()  – builds a threat map for one side
// ---------------------------------------------------------------------------
describe('get_mapping', () => {
  it('returns a grid with the same dimensions as the board', () => {
    // Empty 8×8 board – no pieces, so no squares should be threatened
    const board: string[][] = Array.from({ length: 8 }, () => Array(8).fill(''));
    const map = get_mapping(board, 'W');
    expect(map).toHaveLength(8);
    map.forEach(row => expect(row).toHaveLength(8));
  });

  it('marks no squares as threatened on an empty board', () => {
    const board: string[][] = Array.from({ length: 8 }, () => Array(8).fill(''));
    const map = get_mapping(board, 'W');
    const threatened = map.flat().filter(cell => cell === 'X');
    expect(threatened).toHaveLength(0);
  });

  it('marks the squares a rook can reach as threatened', () => {
    // Place a single white rook at (row=4, col=4) on an otherwise empty board
    const board: string[][] = Array.from({ length: 8 }, () => Array(8).fill(''));
    board[4][4] = 'R1';

    const map = get_mapping(board, 'W');

    // The rook's own square is NOT marked (it moves away from it)
    expect(map[4][4]).not.toBe('X');

    // Every other square in row 4 and column 4 should be threatened
    for (let col = 0; col < 8; col++) {
      if (col !== 4) expect(map[4][col]).toBe('X');
    }
    for (let row = 0; row < 8; row++) {
      if (row !== 4) expect(map[row][4]).toBe('X');
    }
  });
});
