import { check, make_array, side_finder, get_mapping, pawns, white_pieces, black_pieces } from './moves';

// ---------------------------------------------------------------------------
// check()  – bounds validation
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
// make_array()  – creates an array of empty strings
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
// side_finder()  – determines which side a piece belongs to
// ---------------------------------------------------------------------------
describe('side_finder', () => {
  it('identifies white back-rank pieces as White', () => {
    white_pieces.forEach(p => expect(side_finder(p)).toBe('W'));
  });

  it('identifies black back-rank pieces as Black', () => {
    black_pieces.forEach(p => expect(side_finder(p)).toBe('B'));
  });

  it('identifies white pawns (P1–P8) as White', () => {
    pawns.slice(0, 8).forEach(p => expect(side_finder(p)).toBe('W'));
  });

  it('identifies black pawns (P9–P16) as Black', () => {
    pawns.slice(8).forEach(p => expect(side_finder(p)).toBe('B'));
  });
});

// ---------------------------------------------------------------------------
// get_mapping()  – threat-map generation
// ---------------------------------------------------------------------------
describe('get_mapping', () => {
  /** Build an 8×8 empty board */
  const emptyBoard = (): string[][] =>
    Array.from({ length: 8 }, () => Array(8).fill(''));

  it('returns an 8×8 grid when the board is empty', () => {
    const map = get_mapping(emptyBoard(), 'W');
    expect(map).toHaveLength(8);
    map.forEach(row => expect(row).toHaveLength(8));
  });

  it('marks no squares as threatened on an empty board', () => {
    const map = get_mapping(emptyBoard(), 'W');
    map.forEach(row => row.forEach(cell => expect(cell).not.toBe('X')));
  });

  it('marks the squares a rook threatens from the centre', () => {
    const board = emptyBoard();
    board[4][4] = 'R1'; // white rook at e5

    const map = get_mapping(board, 'W');

    // The rook's own rank (row 4) and file (col 4) should all be threatened
    for (let col = 0; col < 8; col++) {
      if (col !== 4) expect(map[4][col]).toBe('X'); // same row
    }
    for (let row = 0; row < 8; row++) {
      if (row !== 4) expect(map[row][4]).toBe('X'); // same column
    }

    // A diagonal square should NOT be threatened by a rook
    expect(map[3][3]).not.toBe('X');
  });

  it('marks the squares a bishop threatens from the centre', () => {
    const board = emptyBoard();
    board[4][4] = 'B1'; // white bishop at e5

    const map = get_mapping(board, 'W');

    // Diagonals should be threatened
    expect(map[3][3]).toBe('X'); // up-left
    expect(map[3][5]).toBe('X'); // up-right
    expect(map[5][3]).toBe('X'); // down-left
    expect(map[5][5]).toBe('X'); // down-right

    // Straight lines should NOT be threatened by a bishop
    expect(map[4][0]).not.toBe('X');
    expect(map[0][4]).not.toBe('X');
  });
});
