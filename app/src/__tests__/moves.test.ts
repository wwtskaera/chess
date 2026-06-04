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

/** Build an empty 8×8 board */
const emptyBoard = (): string[][] =>
  Array.from({ length: 8 }, () => Array(8).fill(''));

/** Place a piece on a board (mutates and returns the board) */
const place = (board: string[][], piece: string, x: number, y: number) => {
  board[y][x] = piece;
  return board;
};

// ---------------------------------------------------------------------------
// check()
// ---------------------------------------------------------------------------

describe('check()', () => {
  test('returns true for valid coordinates inside an 8×8 board', () => {
    expect(check(0, 0, 8, 8)).toBe(true);
    expect(check(7, 7, 8, 8)).toBe(true);
    expect(check(3, 4, 8, 8)).toBe(true);
  });

  test('returns false when x is negative', () => {
    expect(check(-1, 0, 8, 8)).toBe(false);
  });

  test('returns false when y is negative', () => {
    expect(check(0, -1, 8, 8)).toBe(false);
  });

  test('returns false when x equals board width', () => {
    expect(check(8, 0, 8, 8)).toBe(false);
  });

  test('returns false when y equals board height', () => {
    expect(check(0, 8, 8, 8)).toBe(false);
  });

  test('returns false when both coordinates are out of bounds', () => {
    expect(check(-1, -1, 8, 8)).toBe(false);
    expect(check(9, 9, 8, 8)).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// make_array()
// ---------------------------------------------------------------------------

describe('make_array()', () => {
  test('returns an array of the requested length', () => {
    expect(make_array(8)).toHaveLength(8);
    expect(make_array(0)).toHaveLength(0);
    expect(make_array(16)).toHaveLength(16);
  });

  test('every element is an empty string', () => {
    make_array(5).forEach((el) => expect(el).toBe(''));
  });
});

// ---------------------------------------------------------------------------
// pawns / white_pieces / black_pieces constants
// ---------------------------------------------------------------------------

describe('piece name constants', () => {
  test('there are 16 pawns', () => {
    expect(pawns).toHaveLength(16);
  });

  test('white pawns are P1–P8', () => {
    expect(pawns.slice(0, 8)).toEqual(['P1', 'P2', 'P3', 'P4', 'P5', 'P6', 'P7', 'P8']);
  });

  test('black pawns are P9–P16', () => {
    expect(pawns.slice(8)).toEqual(['P9', 'P10', 'P11', 'P12', 'P13', 'P14', 'P15', 'P16']);
  });

  test('there are 8 white pieces', () => {
    expect(white_pieces).toHaveLength(8);
  });

  test('white pieces include both kings and queens', () => {
    expect(white_pieces).toContain('K1');
    expect(white_pieces).toContain('Q1');
  });

  test('there are 8 black pieces', () => {
    expect(black_pieces).toHaveLength(8);
  });

  test('black pieces include both kings and queens', () => {
    expect(black_pieces).toContain('K2');
    expect(black_pieces).toContain('Q2');
  });
});

// ---------------------------------------------------------------------------
// side_finder()
// ---------------------------------------------------------------------------

describe('side_finder()', () => {
  test('identifies white back-rank pieces', () => {
    white_pieces.forEach((p) => expect(side_finder(p)).toBe('W'));
  });

  test('identifies black back-rank pieces', () => {
    black_pieces.forEach((p) => expect(side_finder(p)).toBe('B'));
  });

  test('white pawns (P1–P8) are white', () => {
    pawns.slice(0, 8).forEach((p) => expect(side_finder(p)).toBe('W'));
  });

  test('black pawns (P9–P16) are black', () => {
    pawns.slice(8).forEach((p) => expect(side_finder(p)).toBe('B'));
  });

  test('piece with 3-character name is black', () => {
    // e.g. "P10" has length 3
    expect(side_finder('P10')).toBe('B');
  });
});

// ---------------------------------------------------------------------------
// piece_loc()
// ---------------------------------------------------------------------------

describe('piece_loc()', () => {
  test('finds a piece at the correct [row, col] position', () => {
    const board = emptyBoard();
    place(board, 'K1', 4, 3); // x=4, y=3 → board[3][4]
    expect(piece_loc(board, 'K1')).toEqual([3, 4]);
  });

  test('returns [-1, -1] when the piece is not on the board', () => {
    const board = emptyBoard();
    expect(piece_loc(board, 'K1')).toEqual([-1, -1]);
  });

  test('finds a piece in the top-left corner', () => {
    const board = emptyBoard();
    place(board, 'R1', 0, 0);
    expect(piece_loc(board, 'R1')).toEqual([0, 0]);
  });

  test('finds a piece in the bottom-right corner', () => {
    const board = emptyBoard();
    place(board, 'R4', 7, 7);
    expect(piece_loc(board, 'R4')).toEqual([7, 7]);
  });
});

// ---------------------------------------------------------------------------
// get_mapping()
// ---------------------------------------------------------------------------

describe('get_mapping()', () => {
  test('returns a board-sized grid of empty strings for an empty board', () => {
    const board = emptyBoard();
    const mapping = get_mapping(board, 'W');
    expect(mapping).toHaveLength(8);
    mapping.forEach((row) => {
      expect(row).toHaveLength(8);
      row.forEach((cell) => expect(cell).toBe(''));
    });
  });

  test('a lone rook marks its entire rank and file as attacked', () => {
    const board = emptyBoard();
    place(board, 'R1', 4, 4); // white rook at (4,4)
    const mapping = get_mapping(board, 'W');

    // Same row (y=4) — all other columns should be 'X'
    for (let x = 0; x < 8; x++) {
      if (x !== 4) expect(mapping[4][x]).toBe('X');
    }
    // Same column (x=4) — all other rows should be 'X'
    for (let y = 0; y < 8; y++) {
      if (y !== 4) expect(mapping[y][4]).toBe('X');
    }
  });

  test('a lone bishop marks its diagonals as attacked', () => {
    const board = emptyBoard();
    place(board, 'B1', 4, 4); // white bishop at (4,4)
    const mapping = get_mapping(board, 'W');

    // Check a few diagonal squares
    expect(mapping[3][3]).toBe('X'); // ul
    expect(mapping[3][5]).toBe('X'); // ur
    expect(mapping[5][3]).toBe('X'); // dl
    expect(mapping[5][5]).toBe('X'); // dr
  });

  test('a lone knight marks exactly its L-shape squares as attacked', () => {
    const board = emptyBoard();
    place(board, 'H1', 4, 4); // white knight at (4,4)
    const mapping = get_mapping(board, 'W');

    const knightSquares = [
      [2, 3], [6, 3], [2, 5], [6, 5],
      [3, 2], [5, 2], [3, 6], [5, 6],
    ];
    knightSquares.forEach(([x, y]) => expect(mapping[y][x]).toBe('X'));

    // The knight's own square should NOT be marked
    expect(mapping[4][4]).toBe('');
  });

  test('a lone king marks all adjacent squares as attacked', () => {
    const board = emptyBoard();
    place(board, 'K1', 4, 4); // white king at (4,4)
    const mapping = get_mapping(board, 'W');

    const adjacent = [
      [3, 3], [4, 3], [5, 3],
      [3, 4],         [5, 4],
      [3, 5], [4, 5], [5, 5],
    ];
    adjacent.forEach(([x, y]) => expect(mapping[y][x]).toBe('X'));
    expect(mapping[4][4]).toBe('');
  });
});

// ---------------------------------------------------------------------------
// get_mapping_helper()
// ---------------------------------------------------------------------------

describe('get_mapping_helper()', () => {
  test('returns true when the friendly king is not in check', () => {
    const board = emptyBoard();
    // White king safely in a corner, no attackers
    place(board, 'K1', 0, 0);
    expect(get_mapping_helper(board, 'K1')).toBe(true);
  });

  test('returns false when the friendly king is under attack', () => {
    const board = emptyBoard();
    // White king at (4,4), black rook on the same rank at (4,0)
    place(board, 'K1', 4, 4);
    place(board, 'R3', 4, 0); // black rook attacks column x=4
    expect(get_mapping_helper(board, 'K1')).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// Pieces registry
// ---------------------------------------------------------------------------

describe('Pieces registry', () => {
  test('all white back-rank pieces are registered', () => {
    white_pieces.forEach((p) => expect(Pieces[p]).toBeDefined());
  });

  test('all black back-rank pieces are registered', () => {
    black_pieces.forEach((p) => expect(Pieces[p]).toBeDefined());
  });

  test('all pawns are registered', () => {
    pawns.forEach((p) => expect(Pieces[p]).toBeDefined());
  });

  test('white pieces have side "W"', () => {
    white_pieces.forEach((p) => expect(Pieces[p].side).toBe('W'));
  });

  test('black pieces have side "B"', () => {
    black_pieces.forEach((p) => expect(Pieces[p].side).toBe('B'));
  });

  test('white pawns have side "W"', () => {
    pawns.slice(0, 8).forEach((p) => expect(Pieces[p].side).toBe('W'));
  });

  test('black pawns have side "B"', () => {
    pawns.slice(8).forEach((p) => expect(Pieces[p].side).toBe('B'));
  });

  test('each piece has a name matching its key', () => {
    [...white_pieces, ...black_pieces, ...pawns].forEach((p) =>
      expect(Pieces[p].name).toBe(p)
    );
  });

  test('pawns have first_move set to true initially', () => {
    pawns.forEach((p) => expect((Pieces[p] as any).first_move).toBe(true));
  });

  test('back-rank pieces do not have first_move', () => {
    [...white_pieces, ...black_pieces].forEach((p) =>
      expect((Pieces[p] as any).first_move).toBeUndefined()
    );
  });
});
