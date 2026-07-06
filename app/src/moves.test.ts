import { check, make_array, side_finder, get_mapping, piece_loc } from './moves';

// ---------------------------------------------------------------------------
// check() – validates that a coordinate is within board bounds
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

  it('returns false when x equals the board width (out of bounds)', () => {
    expect(check(8, 0, 8, 8)).toBe(false);
  });

  it('returns false when y equals the board height (out of bounds)', () => {
    expect(check(0, 8, 8, 8)).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// make_array() – creates an array of empty strings of a given length
// ---------------------------------------------------------------------------
describe('make_array()', () => {
  it('returns an array of the requested length', () => {
    expect(make_array(8)).toHaveLength(8);
    expect(make_array(0)).toHaveLength(0);
  });

  it('fills every element with an empty string', () => {
    const arr = make_array(5);
    arr.forEach(el => expect(el).toBe(''));
  });
});

// ---------------------------------------------------------------------------
// side_finder() – determines which side (W / B) a piece belongs to
// ---------------------------------------------------------------------------
describe('side_finder()', () => {
  it('identifies white back-rank pieces as White', () => {
    expect(side_finder('R1')).toBe('W');
    expect(side_finder('K1')).toBe('W');
    expect(side_finder('Q1')).toBe('W');
  });

  it('identifies black back-rank pieces as Black', () => {
    expect(side_finder('R3')).toBe('B');
    expect(side_finder('K2')).toBe('B');
    expect(side_finder('Q2')).toBe('B');
  });

  it('identifies white pawns (P1–P8) as White', () => {
    expect(side_finder('P1')).toBe('W');
    expect(side_finder('P8')).toBe('W');
  });

  it('identifies black pawns (P9–P16) as Black', () => {
    // P9 has a second digit > 8, so side_finder returns 'B'
    expect(side_finder('P9')).toBe('B');
    expect(side_finder('P16')).toBe('B');
  });
});

// ---------------------------------------------------------------------------
// piece_loc() – finds the [row, col] of a named piece on the board
// ---------------------------------------------------------------------------
describe('piece_loc()', () => {
  const board: string[][] = [
    ['', '', '', '', 'K1', '', '', ''],
    ['', '', '', '', '',   '', '', ''],
    ['', '', '', '', '',   '', '', ''],
    ['', '', '', '', '',   '', '', ''],
    ['', '', '', '', '',   '', '', ''],
    ['', '', '', '', '',   '', '', ''],
    ['', '', '', '', '',   '', '', ''],
    ['', '', '', '', 'K2', '', '', ''],
  ];

  it('finds a piece that exists on the board', () => {
    expect(piece_loc(board, 'K1')).toEqual([0, 4]);
    expect(piece_loc(board, 'K2')).toEqual([7, 4]);
  });

  it('returns [-1, -1] when the piece is not on the board', () => {
    expect(piece_loc(board, 'Q1')).toEqual([-1, -1]);
  });
});

// ---------------------------------------------------------------------------
// get_mapping() – builds a threat map for a given side
// ---------------------------------------------------------------------------
describe('get_mapping()', () => {
  it('returns a grid with the same dimensions as the board', () => {
    // Minimal board: just two kings so the game logic stays valid
    const board: string[][] = Array.from({ length: 8 }, () => Array(8).fill(''));
    board[0][4] = 'K1'; // white king
    board[7][4] = 'K2'; // black king

    const map = get_mapping(board, 'W');
    expect(map).toHaveLength(8);
    map.forEach(row => expect(row).toHaveLength(8));
  });

  it('marks squares attacked by a rook with "X"', () => {
    const board: string[][] = Array.from({ length: 8 }, () => Array(8).fill(''));
    board[0][0] = 'R1'; // white rook at (col 0, row 0)
    board[0][4] = 'K1'; // white king (needed to avoid prototype issues)
    board[7][4] = 'K2'; // black king

    // Ask for White's threat map
    const map = get_mapping(board, 'W');

    // The rook on row 0, col 0 should threaten the rest of row 0
    expect(map[0][1]).toBe('X');
    expect(map[0][2]).toBe('X');
    // …and the rest of col 0
    expect(map[1][0]).toBe('X');
    expect(map[2][0]).toBe('X');
  });
});
