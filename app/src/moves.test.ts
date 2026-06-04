import {
  check,
  make_array,
  pawns,
  white_pieces,
  black_pieces,
  side_finder,
  piece_loc,
  get_mapping,
  get_mapping_helper,
  Pieces,
} from './moves';
import { directions } from './directions';

// ---------------------------------------------------------------------------
// directions.ts
// ---------------------------------------------------------------------------
describe('directions', () => {
  it('exports all expected direction keys', () => {
    const keys = ['ul', 'ur', 'dl', 'dr', 'l', 'r', 'u', 'd', 'h', 'k'];
    keys.forEach(key => expect(directions).toHaveProperty(key));
  });

  it('each direction has exactly 2 rows (x-offsets and y-offsets)', () => {
    Object.values(directions).forEach(dir => {
      expect(dir).toHaveLength(2);
    });
  });

  it('left direction moves in the negative-x axis', () => {
    const [xs] = directions.l;
    xs.forEach(x => expect(x).toBeLessThan(0));
  });

  it('right direction moves in the positive-x axis', () => {
    const [xs] = directions.r;
    xs.forEach(x => expect(x).toBeGreaterThan(0));
  });

  it('up direction moves in the negative-y axis', () => {
    const [, ys] = directions.u;
    ys.forEach(y => expect(y).toBeLessThan(0));
  });

  it('down direction moves in the positive-y axis', () => {
    const [, ys] = directions.d;
    ys.forEach(y => expect(y).toBeGreaterThan(0));
  });

  it('knight (h) direction has 8 possible jumps', () => {
    expect(directions.h[0]).toHaveLength(8);
    expect(directions.h[1]).toHaveLength(8);
  });

  it('king (k) direction has 8 possible moves', () => {
    expect(directions.k[0]).toHaveLength(8);
    expect(directions.k[1]).toHaveLength(8);
  });
});

// ---------------------------------------------------------------------------
// check()
// ---------------------------------------------------------------------------
describe('check()', () => {
  it('returns true for a coordinate inside the board', () => {
    expect(check(0, 0, 8, 8)).toBe(true);
    expect(check(7, 7, 8, 8)).toBe(true);
    expect(check(3, 4, 8, 8)).toBe(true);
  });

  it('returns false when x is negative', () => {
    expect(check(-1, 0, 8, 8)).toBe(false);
  });

  it('returns false when y is negative', () => {
    expect(check(0, -1, 8, 8)).toBe(false);
  });

  it('returns false when x equals board width', () => {
    expect(check(8, 0, 8, 8)).toBe(false);
  });

  it('returns false when y equals board height', () => {
    expect(check(0, 8, 8, 8)).toBe(false);
  });

  it('returns false when x exceeds board width', () => {
    expect(check(10, 3, 8, 8)).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// make_array()
// ---------------------------------------------------------------------------
describe('make_array()', () => {
  it('returns an array of the requested length', () => {
    expect(make_array(8)).toHaveLength(8);
    expect(make_array(0)).toHaveLength(0);
    expect(make_array(16)).toHaveLength(16);
  });

  it('fills the array with empty strings', () => {
    make_array(5).forEach(el => expect(el).toBe(''));
  });
});

// ---------------------------------------------------------------------------
// piece lists
// ---------------------------------------------------------------------------
describe('piece lists', () => {
  it('pawns contains 16 entries', () => {
    expect(pawns).toHaveLength(16);
  });

  it('white_pieces contains 8 entries', () => {
    expect(white_pieces).toHaveLength(8);
  });

  it('black_pieces contains 8 entries', () => {
    expect(black_pieces).toHaveLength(8);
  });

  it('pawns are named P1 through P16', () => {
    expect(pawns[0]).toBe('P1');
    expect(pawns[15]).toBe('P16');
  });

  it('white king is K1', () => {
    expect(white_pieces).toContain('K1');
  });

  it('black king is K2', () => {
    expect(black_pieces).toContain('K2');
  });
});

// ---------------------------------------------------------------------------
// side_finder()
// ---------------------------------------------------------------------------
describe('side_finder()', () => {
  it('identifies white pieces correctly', () => {
    white_pieces.forEach(p => expect(side_finder(p)).toBe('W'));
  });

  it('identifies black pieces correctly', () => {
    black_pieces.forEach(p => expect(side_finder(p)).toBe('B'));
  });

  it('identifies white pawns (P1-P8) as white', () => {
    for (let i = 1; i <= 8; i++) {
      expect(side_finder(`P${i}`)).toBe('W');
    }
  });

  it('identifies black pawns (P9-P16) as black', () => {
    for (let i = 9; i <= 16; i++) {
      expect(side_finder(`P${i}`)).toBe('B');
    }
  });
});

// ---------------------------------------------------------------------------
// Pieces registry
// ---------------------------------------------------------------------------
describe('Pieces registry', () => {
  it('contains all white pieces', () => {
    white_pieces.forEach(p => expect(Pieces).toHaveProperty(p));
  });

  it('contains all black pieces', () => {
    black_pieces.forEach(p => expect(Pieces).toHaveProperty(p));
  });

  it('contains all pawns', () => {
    pawns.forEach(p => expect(Pieces).toHaveProperty(p));
  });

  it('white pieces have side W', () => {
    white_pieces.forEach(p => expect(Pieces[p].side).toBe('W'));
  });

  it('black pieces have side B', () => {
    black_pieces.forEach(p => expect(Pieces[p].side).toBe('B'));
  });

  it('white pawns have side W', () => {
    for (let i = 0; i < 8; i++) expect(Pieces[pawns[i]].side).toBe('W');
  });

  it('black pawns have side B', () => {
    for (let i = 8; i < 16; i++) expect(Pieces[pawns[i]].side).toBe('B');
  });
});

// ---------------------------------------------------------------------------
// piece_loc()
// ---------------------------------------------------------------------------
describe('piece_loc()', () => {
  const buildEmptyBoard = (): string[][] =>
    Array.from({ length: 8 }, () => Array(8).fill(''));

  it('finds a piece at the correct location', () => {
    const board = buildEmptyBoard();
    board[3][5] = 'K1';
    expect(piece_loc(board, 'K1')).toEqual([3, 5]);
  });

  it('returns [-1, -1] when the piece is not on the board', () => {
    const board = buildEmptyBoard();
    expect(piece_loc(board, 'K1')).toEqual([-1, -1]);
  });

  it('finds a piece at [0, 0]', () => {
    const board = buildEmptyBoard();
    board[0][0] = 'R1';
    expect(piece_loc(board, 'R1')).toEqual([0, 0]);
  });
});

// ---------------------------------------------------------------------------
// get_mapping()
// ---------------------------------------------------------------------------
describe('get_mapping()', () => {
  const buildEmptyBoard = (): string[][] =>
    Array.from({ length: 8 }, () => Array(8).fill(''));

  it('returns an 8×8 grid', () => {
    const board = buildEmptyBoard();
    const mapping = get_mapping(board, 'W');
    expect(mapping).toHaveLength(8);
    mapping.forEach(row => expect(row).toHaveLength(8));
  });

  it('marks squares attacked by a rook', () => {
    const board = buildEmptyBoard();
    // Place white rook at (4, 4)
    board[4][4] = 'R1';
    const mapping = get_mapping(board, 'W');
    // The rook's row and column should be marked 'X'
    expect(mapping[4][0]).toBe('X');
    expect(mapping[4][7]).toBe('X');
    expect(mapping[0][4]).toBe('X');
    expect(mapping[7][4]).toBe('X');
  });

  it('does not mark the rook\'s own square as attacked', () => {
    const board = buildEmptyBoard();
    board[4][4] = 'R1';
    const mapping = get_mapping(board, 'W');
    // The rook's own square should not be 'X'
    expect(mapping[4][4]).not.toBe('X');
  });

  it('marks squares attacked by a bishop on the diagonals', () => {
    const board = buildEmptyBoard();
    // Place white bishop at (3, 3)
    board[3][3] = 'B1';
    const mapping = get_mapping(board, 'W');
    // Diagonal squares should be marked
    expect(mapping[0][0]).toBe('X');
    expect(mapping[6][6]).toBe('X');
    expect(mapping[0][6]).toBe('X');
    expect(mapping[6][0]).toBe('X');
  });
});

// ---------------------------------------------------------------------------
// get_mapping_helper()
// ---------------------------------------------------------------------------
describe('get_mapping_helper()', () => {
  const buildEmptyBoard = (): string[][] =>
    Array.from({ length: 8 }, () => Array(8).fill(''));

  it('returns true when the king is not in check', () => {
    const board = buildEmptyBoard();
    // Place white king safely at (4, 4), no black pieces threatening it
    board[4][4] = 'K1';
    expect(get_mapping_helper(board, 'K1')).toBe(true);
  });

  it('returns false when the white king is in check by a black rook', () => {
    const board = buildEmptyBoard();
    // White king at (4, 4), black rook on the same row
    board[4][4] = 'K1';
    board[4][0] = 'R3'; // black rook
    expect(get_mapping_helper(board, 'K1')).toBe(false);
  });
});
