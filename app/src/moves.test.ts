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

// ---------------------------------------------------------------------------
// check()
// ---------------------------------------------------------------------------
describe('check()', () => {
  it('returns true for coordinates inside the board', () => {
    expect(check(0, 0, 8, 8)).toBe(true);
    expect(check(7, 7, 8, 8)).toBe(true);
    expect(check(3, 4, 8, 8)).toBe(true);
  });

  it('returns false for negative coordinates', () => {
    expect(check(-1, 0, 8, 8)).toBe(false);
    expect(check(0, -1, 8, 8)).toBe(false);
  });

  it('returns false for coordinates equal to or beyond board limits', () => {
    expect(check(8, 0, 8, 8)).toBe(false);
    expect(check(0, 8, 8, 8)).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// make_array()
// ---------------------------------------------------------------------------
describe('make_array()', () => {
  it('creates an array of the requested length filled with empty strings', () => {
    const arr = make_array(5);
    expect(arr).toHaveLength(5);
    arr.forEach(el => expect(el).toBe(''));
  });

  it('returns an empty array when called with 0', () => {
    expect(make_array(0)).toEqual([]);
  });
});

// ---------------------------------------------------------------------------
// pawns / white_pieces / black_pieces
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

  it('pawn names follow the P<n> pattern', () => {
    pawns.forEach(p => expect(p).toMatch(/^P\d+$/));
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

  it('identifies white pawns (P1–P8) correctly', () => {
    for (let i = 1; i <= 8; i++) {
      expect(side_finder(`P${i}`)).toBe('W');
    }
  });

  it('identifies black pawns (P9–P16) correctly', () => {
    for (let i = 9; i <= 16; i++) {
      expect(side_finder(`P${i}`)).toBe('B');
    }
  });
});

// ---------------------------------------------------------------------------
// Pieces registry
// ---------------------------------------------------------------------------
describe('Pieces registry', () => {
  it('contains entries for all white pieces', () => {
    white_pieces.forEach(p => {
      expect(Pieces).toHaveProperty(p);
      expect(Pieces[p].side).toBe('W');
    });
  });

  it('contains entries for all black pieces', () => {
    black_pieces.forEach(p => {
      expect(Pieces).toHaveProperty(p);
      expect(Pieces[p].side).toBe('B');
    });
  });

  it('contains entries for all pawns', () => {
    pawns.forEach((p, i) => {
      expect(Pieces).toHaveProperty(p);
      expect(Pieces[p].side).toBe(i <= 7 ? 'W' : 'B');
    });
  });

  it('pawns start with first_move = true', () => {
    pawns.forEach(p => {
      expect((Pieces[p] as any).first_move).toBe(true);
    });
  });
});

// ---------------------------------------------------------------------------
// piece_loc()
// ---------------------------------------------------------------------------
describe('piece_loc()', () => {
  const makeBoard = () =>
    Array.from({ length: 8 }, () => Array(8).fill(''));

  it('finds a piece at the correct location', () => {
    const board = makeBoard();
    board[3][5] = 'K1';
    expect(piece_loc(board, 'K1')).toEqual([3, 5]);
  });

  it('returns [-1, -1] when the piece is not on the board', () => {
    const board = makeBoard();
    expect(piece_loc(board, 'K1')).toEqual([-1, -1]);
  });
});

// ---------------------------------------------------------------------------
// get_mapping() – threat map
// ---------------------------------------------------------------------------
describe('get_mapping()', () => {
  const makeBoard = () =>
    Array.from({ length: 8 }, () => Array(8).fill(''));

  it('returns an 8×8 grid', () => {
    const board = makeBoard();
    const map = get_mapping(board, 'W');
    expect(map).toHaveLength(8);
    map.forEach(row => expect(row).toHaveLength(8));
  });

  it('marks squares attacked by a rook', () => {
    const board = makeBoard();
    board[4][4] = 'R1'; // white rook at (col=4, row=4)
    const map = get_mapping(board, 'W');
    // same row
    expect(map[4][0]).toBe('X');
    expect(map[4][7]).toBe('X');
    // same column
    expect(map[0][4]).toBe('X');
    expect(map[7][4]).toBe('X');
  });

  it('does not mark squares when the board is empty', () => {
    const board = makeBoard();
    const map = get_mapping(board, 'W');
    map.forEach(row => row.forEach(cell => expect(cell).toBe('')));
  });
});

// ---------------------------------------------------------------------------
// get_mapping_helper()
// ---------------------------------------------------------------------------
describe('get_mapping_helper()', () => {
  const makeBoard = () =>
    Array.from({ length: 8 }, () => Array(8).fill(''));

  it('returns true when the king is not in check', () => {
    const board = makeBoard();
    board[0][4] = 'K1'; // white king at col=4, row=0
    expect(get_mapping_helper(board, 'K1')).toBe(true);
  });

  it('returns false when the king is in check', () => {
    const board = makeBoard();
    // White king at col=4, row=0
    board[0][4] = 'K1';
    // Black rook on the same column threatening the king
    board[7][4] = 'R3';
    expect(get_mapping_helper(board, 'K1')).toBe(false);
  });
});
