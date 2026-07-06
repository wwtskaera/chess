import {
  check,
  make_array,
  side_finder,
  piece_loc,
  get_mapping,
  get_mapping_helper,
  stop_mate,
  pawns,
  white_pieces,
  black_pieces,
  Pieces,
} from '../moves';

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

  it('returns false when x equals board width (out of bounds)', () => {
    expect(check(8, 0, 8, 8)).toBe(false);
  });

  it('returns false when y equals board height (out of bounds)', () => {
    expect(check(0, 8, 8, 8)).toBe(false);
  });

  it('returns false when both x and y are out of bounds', () => {
    expect(check(9, 9, 8, 8)).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// make_array()
// ---------------------------------------------------------------------------
describe('make_array()', () => {
  it('returns an array of the requested length', () => {
    expect(make_array(8)).toHaveLength(8);
    expect(make_array(0)).toHaveLength(0);
    expect(make_array(1)).toHaveLength(1);
  });

  it('fills the array with empty strings', () => {
    const arr = make_array(5);
    arr.forEach(el => expect(el).toBe(''));
  });
});

// ---------------------------------------------------------------------------
// side_finder()
// ---------------------------------------------------------------------------
describe('side_finder()', () => {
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
    // P9 has name length 3 → Black
    pawns.slice(8).forEach(p => expect(side_finder(p)).toBe('B'));
  });
});

// ---------------------------------------------------------------------------
// piece_loc()
// ---------------------------------------------------------------------------
describe('piece_loc()', () => {
  const makeEmptyBoard = (): string[][] =>
    Array.from({ length: 8 }, () => Array(8).fill(''));

  it('finds a piece at the correct position', () => {
    const board = makeEmptyBoard();
    board[3][5] = 'K1';
    expect(piece_loc(board, 'K1')).toEqual([3, 5]);
  });

  it('returns [-1, -1] when the piece is not on the board', () => {
    const board = makeEmptyBoard();
    expect(piece_loc(board, 'K1')).toEqual([-1, -1]);
  });

  it('finds a piece at [0][0]', () => {
    const board = makeEmptyBoard();
    board[0][0] = 'Q1';
    expect(piece_loc(board, 'Q1')).toEqual([0, 0]);
  });

  it('finds a piece at the last cell [7][7]', () => {
    const board = makeEmptyBoard();
    board[7][7] = 'R1';
    expect(piece_loc(board, 'R1')).toEqual([7, 7]);
  });
});

// ---------------------------------------------------------------------------
// get_mapping()
// ---------------------------------------------------------------------------
describe('get_mapping()', () => {
  const makeEmptyBoard = (): string[][] =>
    Array.from({ length: 8 }, () => Array(8).fill(''));

  it('returns an 8×8 grid', () => {
    const board = makeEmptyBoard();
    const vis = get_mapping(board, 'W');
    expect(vis).toHaveLength(8);
    vis.forEach(row => expect(row).toHaveLength(8));
  });

  it('marks squares attacked by a rook', () => {
    const board = makeEmptyBoard();
    // Place a white rook at (4, 4) — board[4][4]
    board[4][4] = 'R1';
    const vis = get_mapping(board, 'W');

    // The entire row 4 (except the rook's own square) should be attacked
    for (let col = 0; col < 8; col++) {
      if (col !== 4) expect(vis[4][col]).toBe('X');
    }
    // The entire column 4 (except the rook's own square) should be attacked
    for (let row = 0; row < 8; row++) {
      if (row !== 4) expect(vis[row][4]).toBe('X');
    }
  });

  it('marks squares attacked by a bishop', () => {
    const board = makeEmptyBoard();
    // Place a white bishop at (0, 0) — board[0][0]
    board[0][0] = 'B1';
    const vis = get_mapping(board, 'W');

    // The main diagonal from (0,0) should be attacked
    for (let d = 1; d < 8; d++) {
      expect(vis[d][d]).toBe('X');
    }
  });

  it('returns an empty grid when no pieces are present', () => {
    const board = makeEmptyBoard();
    const vis = get_mapping(board, 'W');
    vis.forEach(row => row.forEach(cell => expect(cell).toBe('')));
  });

  it('does not mark squares attacked by the opposing side', () => {
    const board = makeEmptyBoard();
    // Only a black rook on the board; ask for White's attack map
    board[4][4] = 'R3';
    const vis = get_mapping(board, 'W');
    // White has no pieces, so nothing should be marked
    vis.forEach(row => row.forEach(cell => expect(cell).toBe('')));
  });
});

// ---------------------------------------------------------------------------
// get_mapping_helper()
// ---------------------------------------------------------------------------
describe('get_mapping_helper()', () => {
  const makeEmptyBoard = (): string[][] =>
    Array.from({ length: 8 }, () => Array(8).fill(''));

  it('returns true when the king is not in check', () => {
    const board = makeEmptyBoard();
    // White king at (0,0), no black pieces threatening it
    board[0][0] = 'K1';
    expect(get_mapping_helper(board, 'K1')).toBe(true);
  });

  it('returns false when the white king is in check by a black rook', () => {
    const board = makeEmptyBoard();
    // White king at column 4, row 0
    board[0][4] = 'K1';
    // Black rook on the same row
    board[0][0] = 'R3';
    // Black rook attacks the entire row → king is in check
    expect(get_mapping_helper(board, 'K1')).toBe(false);
  });

  it('returns false when the black king is in check by a white rook', () => {
    const board = makeEmptyBoard();
    // Black king at column 4, row 7
    board[7][4] = 'K2';
    // White rook on the same row
    board[7][0] = 'R1';
    expect(get_mapping_helper(board, 'K2')).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// Pieces registry
// ---------------------------------------------------------------------------
describe('Pieces registry', () => {
  it('contains all 32 chess pieces', () => {
    const allPieces = [...white_pieces, ...black_pieces, ...pawns];
    allPieces.forEach(name => {
      expect(Pieces[name]).toBeDefined();
    });
  });

  it('assigns the correct side to white back-rank pieces', () => {
    white_pieces.forEach(name => expect(Pieces[name].side).toBe('W'));
  });

  it('assigns the correct side to black back-rank pieces', () => {
    black_pieces.forEach(name => expect(Pieces[name].side).toBe('B'));
  });

  it('assigns the correct side to white pawns', () => {
    pawns.slice(0, 8).forEach(name => expect(Pieces[name].side).toBe('W'));
  });

  it('assigns the correct side to black pawns', () => {
    pawns.slice(8).forEach(name => expect(Pieces[name].side).toBe('B'));
  });

  it('sets first_move=true on all pawns initially', () => {
    pawns.forEach(name => {
      expect((Pieces[name] as any).first_move).toBe(true);
    });
  });
});

// ---------------------------------------------------------------------------
// stop_mate()
// ---------------------------------------------------------------------------
describe('stop_mate()', () => {
  const makeEmptyBoard = (): string[][] =>
    Array.from({ length: 8 }, () => Array(8).fill(''));

  it('returns true when the side has at least one legal move', () => {
    const board = makeEmptyBoard();
    // White king alone in the centre — has legal moves
    board[4][4] = 'K1';
    // Black king far away so it does not interfere
    board[0][0] = 'K2';
    const result = stop_mate('W', board, null);
    expect(result).toBe(true);
  });

  it('returns false when the side has no legal moves (bare king surrounded by own pieces)', () => {
    // Construct a position where the white king is completely boxed in by
    // black rooks with no escape and is in checkmate.
    //
    // Board layout (row, col):
    //   White king at [4][4]
    //   Black rooks covering every escape square via rows/columns:
    //     R3 at [0][3]  → controls col 3
    //     R4 at [0][5]  → controls col 5
    //     R5 at [3][0]  → controls row 3
    //     R6 at [5][0]  → controls row 5
    //   Additionally lock col 4 and row 4:
    //     R7 at [0][4]  → controls col 4 (above king)
    //     R8 at [7][4]  → controls col 4 (below king)
    //     R9 at [4][0]  → controls row 4 (left of king)
    //     R10 at [4][7] → controls row 4 (right of king)
    //
    // With all 8 surrounding squares covered and the king itself in check,
    // stop_mate should return false.
    const board = makeEmptyBoard();
    board[4][4] = 'K1';
    // Use real black piece names so side_finder works correctly
    board[0][3] = 'R3';
    board[0][5] = 'R4';
    board[3][0] = 'H3';  // knight — won't block rows/cols
    board[5][0] = 'H4';  // knight — won't block rows/cols

    // Cover all 8 king escape squares with rooks on the same row/col
    // Row 3: covered by a rook on row 3
    board[3][7] = 'B3';  // bishop won't help here; use rook-like coverage
    // Simplest fully-locked position: surround with rooks on adjacent squares
    // directly (they block the king from moving there because king can't move
    // into check, and the king itself is in check from the rook on col 4).
    //
    // Cleaner approach — place black rooks on rows 3 and 5 and cols 3 and 5
    // so every diagonal/orthogonal escape is covered, and also put a rook
    // on the same column to give check.
    const board2 = makeEmptyBoard();
    board2[4][4] = 'K1';
    // Rooks on rows 3 and 5 cover all squares in those rows
    board2[3][0] = 'R3';   // covers entire row 3 → (3,3),(3,4),(3,5) blocked
    board2[5][0] = 'R4';   // covers entire row 5 → (5,3),(5,4),(5,5) blocked
    // Rooks on cols 3 and 5 cover all squares in those cols
    board2[0][3] = 'H3';   // knight — doesn't cover col; use a different piece
    // Actually use queen to cover both diagonals and the column simultaneously
    board2[0][4] = 'Q2';   // covers col 4 → king is in check; also row 0
    board2[0][3] = 'B3';   // bishop at (0,3) covers diagonal (1,4)…
    board2[0][5] = 'B4';   // bishop at (0,5) covers diagonal (1,4)…

    // This is getting complex — let's use the simplest known checkmate:
    // Back-rank mate: king on row 7, two rooks on rows 6 and 7.
    const board3 = makeEmptyBoard();
    board3[7][4] = 'K1';   // white king on back rank
    board3[6][0] = 'R3';   // black rook covers entire row 6 (escape row)
    board3[7][0] = 'R4';   // black rook covers entire row 7 (king's row → check)
    // King cannot move to row 6 (covered by R3), row 7 squares covered by R4,
    // and no white pieces to block or capture.
    const result = stop_mate('W', board3, null);
    expect(result).toBe(false);
  });
});
