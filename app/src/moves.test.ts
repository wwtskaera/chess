import { check, make_array, side_finder, get_mapping, piece_loc } from './moves';

// ---------------------------------------------------------------------------
// check – bounds validation
// ---------------------------------------------------------------------------
describe('check', () => {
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
// make_array – creates an array of empty strings
// ---------------------------------------------------------------------------
describe('make_array', () => {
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
// side_finder – determines which side a piece belongs to
// ---------------------------------------------------------------------------
describe('side_finder', () => {
  it('identifies white back-rank pieces', () => {
    expect(side_finder('R1')).toBe('W');
    expect(side_finder('K1')).toBe('W');
    expect(side_finder('Q1')).toBe('W');
  });

  it('identifies black back-rank pieces', () => {
    expect(side_finder('R3')).toBe('B');
    expect(side_finder('K2')).toBe('B');
    expect(side_finder('Q2')).toBe('B');
  });

  it('identifies white pawns (P1–P8)', () => {
    expect(side_finder('P1')).toBe('W');
    expect(side_finder('P8')).toBe('W');
  });

  it('identifies black pawns (P9–P16)', () => {
    expect(side_finder('P9')).toBe('B');
    expect(side_finder('P16')).toBe('B');
  });
});

// ---------------------------------------------------------------------------
// piece_loc – finds a piece's [row, col] on the board
// ---------------------------------------------------------------------------
describe('piece_loc', () => {
  const board = [
    ['', '', '', '', '', '', '', ''],
    ['', '', '', '', '', '', '', ''],
    ['', '', '', '', '', '', '', ''],
    ['', '', '', 'K1', '', '', '', ''],
    ['', '', '', '', '', '', '', ''],
    ['', '', '', '', '', '', '', ''],
    ['', '', '', '', '', '', '', ''],
    ['', '', '', '', '', '', '', ''],
  ];

  it('returns the correct [row, col] for a piece that exists', () => {
    expect(piece_loc(board, 'K1')).toEqual([3, 3]);
  });

  it('returns [-1, -1] when the piece is not on the board', () => {
    expect(piece_loc(board, 'Q2')).toEqual([-1, -1]);
  });
});

// ---------------------------------------------------------------------------
// get_mapping – threat map generation
// ---------------------------------------------------------------------------
describe('get_mapping', () => {
  it('returns a grid with the same dimensions as the board', () => {
    // Empty board – no threats
    const board = Array.from({ length: 8 }, () => Array(8).fill(''));
    const map = get_mapping(board, 'W');
    expect(map).toHaveLength(8);
    map.forEach(row => expect(row).toHaveLength(8));
  });

  it('marks no squares as threatened on an empty board', () => {
    const board = Array.from({ length: 8 }, () => Array(8).fill(''));
    const map = get_mapping(board, 'W');
    map.forEach(row => row.forEach(cell => expect(cell).not.toBe('X')));
  });

  it('marks squares threatened by a rook placed in the centre', () => {
    // Place white rook R1 at (4, 4) on an otherwise empty board
    const board: string[][] = Array.from({ length: 8 }, () => Array(8).fill(''));
    board[4][4] = 'R1';

    const map = get_mapping(board, 'W');

    // The rook's own square is not marked (it moves away from it)
    expect(map[4][4]).not.toBe('X');

    // Every other square in row 4 and column 4 should be threatened
    for (let i = 0; i < 8; i++) {
      if (i !== 4) {
        expect(map[4][i]).toBe('X'); // same row
        expect(map[i][4]).toBe('X'); // same column
      }
    }
  });
});
