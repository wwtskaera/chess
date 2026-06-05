import {
  check,
  make_array,
  side_finder,
  piece_loc,
  get_mapping,
  get_mapping_helper,
  pawns,
  white_pieces,
  black_pieces,
  Pieces,
} from '../moves';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Build a blank 8×8 board */
const emptyBoard = (): string[][] =>
  Array.from({ length: 8 }, () => Array(8).fill(''));

/** Place a piece on a blank board at (x, y) — x = col, y = row */
const place = (board: string[][], piece: string, x: number, y: number) => {
  board[y][x] = piece;
};

// ---------------------------------------------------------------------------
// check()
// ---------------------------------------------------------------------------

describe('check()', () => {
  it('returns true for a valid in-bounds coordinate', () => {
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
});

// ---------------------------------------------------------------------------
// make_array()
// ---------------------------------------------------------------------------

describe('make_array()', () => {
  it('returns an array of the requested length', () => {
    expect(make_array(5).length).toBe(5);
    expect(make_array(0).length).toBe(0);
  });

  it('fills the array with empty strings', () => {
    make_array(4).forEach(el => expect(el).toBe(''));
  });
});

// ---------------------------------------------------------------------------
// Piece name lists
// ---------------------------------------------------------------------------

describe('piece name lists', () => {
  it('pawns contains 16 entries', () => {
    expect(pawns.length).toBe(16);
  });

  it('white_pieces contains 8 entries', () => {
    expect(white_pieces.length).toBe(8);
  });

  it('black_pieces contains 8 entries', () => {
    expect(black_pieces.length).toBe(8);
  });

  it('pawn names follow the P<n> pattern', () => {
    pawns.forEach(p => expect(p).toMatch(/^P\d+$/));
  });
});

// ---------------------------------------------------------------------------
// side_finder()
// ---------------------------------------------------------------------------

describe('side_finder()', () => {
  it('identifies white back-rank pieces as W', () => {
    white_pieces.forEach(p => expect(side_finder(p)).toBe('W'));
  });

  it('identifies black back-rank pieces as B', () => {
    black_pieces.forEach(p => expect(side_finder(p)).toBe('B'));
  });

  it('identifies white pawns (P1–P8) as W', () => {
    for (let i = 1; i <= 8; i++) expect(side_finder(`P${i}`)).toBe('W');
  });

  it('identifies black pawns (P9–P16) as B', () => {
    for (let i = 9; i <= 16; i++) expect(side_finder(`P${i}`)).toBe('B');
  });
});

// ---------------------------------------------------------------------------
// piece_loc()
// ---------------------------------------------------------------------------

describe('piece_loc()', () => {
  it('finds a piece placed on the board', () => {
    const board = emptyBoard();
    place(board, 'K1', 4, 3);
    expect(piece_loc(board, 'K1')).toEqual([3, 4]); // returns [row, col]
  });

  it('returns [-1, -1] when the piece is not on the board', () => {
    const board = emptyBoard();
    expect(piece_loc(board, 'K1')).toEqual([-1, -1]);
  });
});

// ---------------------------------------------------------------------------
// Pieces registry
// ---------------------------------------------------------------------------

describe('Pieces registry', () => {
  it('contains all white back-rank pieces', () => {
    white_pieces.forEach(p => expect(Pieces[p]).toBeDefined());
  });

  it('contains all black back-rank pieces', () => {
    black_pieces.forEach(p => expect(Pieces[p]).toBeDefined());
  });

  it('contains all 16 pawns', () => {
    pawns.forEach(p => expect(Pieces[p]).toBeDefined());
  });

  it('white pieces have side W', () => {
    white_pieces.forEach(p => expect(Pieces[p].side).toBe('W'));
  });

  it('black pieces have side B', () => {
    black_pieces.forEach(p => expect(Pieces[p].side).toBe('B'));
  });

  it('white pawns have side W', () => {
    for (let i = 1; i <= 8; i++) expect(Pieces[`P${i}`].side).toBe('W');
  });

  it('black pawns have side B', () => {
    for (let i = 9; i <= 16; i++) expect(Pieces[`P${i}`].side).toBe('B');
  });
});

// ---------------------------------------------------------------------------
// get_mapping()
// ---------------------------------------------------------------------------

describe('get_mapping()', () => {
  it('returns a board-sized 2-D array', () => {
    const board = emptyBoard();
    const mapping = get_mapping(board, 'W');
    expect(mapping.length).toBe(8);
    mapping.forEach(row => expect(row.length).toBe(8));
  });

  it('marks squares attacked by a rook', () => {
    const board = emptyBoard();
    // Place white rook at (4, 4)
    place(board, 'R1', 4, 4);
    const mapping = get_mapping(board, 'W');
    // The entire row 4 and column 4 (excluding the rook's own square) should be marked
    expect(mapping[4][0]).toBe('X');
    expect(mapping[4][7]).toBe('X');
    expect(mapping[0][4]).toBe('X');
    expect(mapping[7][4]).toBe('X');
  });

  it('marks squares attacked by a bishop', () => {
    const board = emptyBoard();
    // Place white bishop at (4, 4)
    place(board, 'B1', 4, 4);
    const mapping = get_mapping(board, 'W');
    // Diagonal squares should be marked
    expect(mapping[3][3]).toBe('X'); // up-left
    expect(mapping[3][5]).toBe('X'); // up-right
    expect(mapping[5][3]).toBe('X'); // down-left
    expect(mapping[5][5]).toBe('X'); // down-right
  });

  it('returns an empty mapping when no pieces are present', () => {
    const board = emptyBoard();
    const mapping = get_mapping(board, 'W');
    mapping.forEach(row => row.forEach(cell => expect(cell).toBe('')));
  });
});

// ---------------------------------------------------------------------------
// get_mapping_helper()
// ---------------------------------------------------------------------------

describe('get_mapping_helper()', () => {
  it('returns true when the king is not in check', () => {
    const board = emptyBoard();
    // White king at (4, 0), no black pieces threatening it
    place(board, 'K1', 4, 0);
    expect(get_mapping_helper(board, 'K1')).toBe(true);
  });

  it('returns false when the white king is in check by a black rook', () => {
    const board = emptyBoard();
    // White king at (4, 0)
    place(board, 'K1', 4, 0);
    // Black rook on the same column
    place(board, 'R3', 4, 7);
    expect(get_mapping_helper(board, 'K1')).toBe(false);
  });

  it('returns false when the black king is in check by a white rook', () => {
    const board = emptyBoard();
    // Black king at (4, 7)
    place(board, 'K2', 4, 7);
    // White rook on the same column
    place(board, 'R1', 4, 0);
    expect(get_mapping_helper(board, 'K2')).toBe(false);
  });
});
