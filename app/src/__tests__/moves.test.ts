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
} from '../moves';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Build an 8×8 empty board */
const emptyBoard = (): string[][] =>
  Array.from({ length: 8 }, () => Array(8).fill(''));

/** Place a piece on a copy of the given board */
const place = (board: string[][], x: number, y: number, piece: string): string[][] => {
  const b = board.map(row => [...row]);
  b[y][x] = piece;
  return b;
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

  it('returns false when x equals the board width', () => {
    expect(check(8, 0, 8, 8)).toBe(false);
  });

  it('returns false when y equals the board height', () => {
    expect(check(0, 8, 8, 8)).toBe(false);
  });

  it('returns false when both coordinates are out of bounds', () => {
    expect(check(-1, -1, 8, 8)).toBe(false);
    expect(check(9, 9, 8, 8)).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// make_array()
// ---------------------------------------------------------------------------

describe('make_array()', () => {
  it('returns an array of the requested length', () => {
    expect(make_array(8).length).toBe(8);
    expect(make_array(0).length).toBe(0);
    expect(make_array(16).length).toBe(16);
  });

  it('fills every element with an empty string', () => {
    make_array(5).forEach(el => expect(el).toBe(''));
  });
});

// ---------------------------------------------------------------------------
// Piece name arrays
// ---------------------------------------------------------------------------

describe('piece name arrays', () => {
  it('pawns contains 16 entries', () => {
    expect(pawns.length).toBe(16);
  });

  it('pawns are named P1–P16', () => {
    expect(pawns[0]).toBe('P1');
    expect(pawns[15]).toBe('P16');
  });

  it('white_pieces contains 8 entries', () => {
    expect(white_pieces.length).toBe(8);
  });

  it('white_pieces includes the king K1', () => {
    expect(white_pieces).toContain('K1');
  });

  it('white_pieces includes both rooks R1 and R2', () => {
    expect(white_pieces).toContain('R1');
    expect(white_pieces).toContain('R2');
  });

  it('black_pieces contains 8 entries', () => {
    expect(black_pieces.length).toBe(8);
  });

  it('black_pieces includes the king K2', () => {
    expect(black_pieces).toContain('K2');
  });

  it('black_pieces includes both rooks R3 and R4', () => {
    expect(black_pieces).toContain('R3');
    expect(black_pieces).toContain('R4');
  });
});

// ---------------------------------------------------------------------------
// side_finder()
// ---------------------------------------------------------------------------

describe('side_finder()', () => {
  it('identifies white major pieces as W', () => {
    white_pieces.forEach(p => expect(side_finder(p)).toBe('W'));
  });

  it('identifies black major pieces as B', () => {
    black_pieces.forEach(p => expect(side_finder(p)).toBe('B'));
  });

  it('identifies white pawns (P1–P8) as W', () => {
    for (let i = 1; i <= 8; i++) {
      expect(side_finder(`P${i}`)).toBe('W');
    }
  });

  it('identifies black pawns (P9–P16) as B', () => {
    // P9 has name length 2 but number > 8 → black
    for (let i = 9; i <= 16; i++) {
      expect(side_finder(`P${i}`)).toBe('B');
    }
  });
});

// ---------------------------------------------------------------------------
// Pieces registry
// ---------------------------------------------------------------------------

describe('Pieces registry', () => {
  it('contains an entry for every white major piece', () => {
    white_pieces.forEach(p => expect(Pieces[p]).toBeDefined());
  });

  it('contains an entry for every black major piece', () => {
    black_pieces.forEach(p => expect(Pieces[p]).toBeDefined());
  });

  it('contains an entry for every pawn', () => {
    pawns.forEach(p => expect(Pieces[p]).toBeDefined());
  });

  it('white major pieces have side W', () => {
    white_pieces.forEach(p => expect(Pieces[p].side).toBe('W'));
  });

  it('black major pieces have side B', () => {
    black_pieces.forEach(p => expect(Pieces[p].side).toBe('B'));
  });

  it('white pawns (P1–P8) have side W', () => {
    for (let i = 1; i <= 8; i++) {
      expect(Pieces[`P${i}`].side).toBe('W');
    }
  });

  it('black pawns (P9–P16) have side B', () => {
    for (let i = 9; i <= 16; i++) {
      expect(Pieces[`P${i}`].side).toBe('B');
    }
  });

  it('pawns start with first_move = true', () => {
    pawns.forEach(p => expect((Pieces[p] as any).first_move).toBe(true));
  });

  it('major pieces do not have first_move set', () => {
    white_pieces.forEach(p => expect((Pieces[p] as any).first_move).toBeUndefined());
    black_pieces.forEach(p => expect((Pieces[p] as any).first_move).toBeUndefined());
  });
});

// ---------------------------------------------------------------------------
// piece_loc()
// ---------------------------------------------------------------------------

describe('piece_loc()', () => {
  it('finds a piece at the correct [row, col] position', () => {
    const board = place(emptyBoard(), 3, 5, 'K1');
    // piece_loc returns [row, col] i.e. [y, x]
    expect(piece_loc(board, 'K1')).toEqual([5, 3]);
  });

  it('returns [-1, -1] when the piece is not on the board', () => {
    expect(piece_loc(emptyBoard(), 'K1')).toEqual([-1, -1]);
  });

  it('finds a piece placed at the origin (0,0)', () => {
    const board = place(emptyBoard(), 0, 0, 'R1');
    expect(piece_loc(board, 'R1')).toEqual([0, 0]);
  });
});

// ---------------------------------------------------------------------------
// get_mapping()
// ---------------------------------------------------------------------------

describe('get_mapping()', () => {
  it('returns a board-sized grid of empty strings for an empty board', () => {
    const vis = get_mapping(emptyBoard(), 'W');
    expect(vis.length).toBe(8);
    vis.forEach(row => {
      expect(row.length).toBe(8);
      row.forEach(cell => expect(cell).toBe(''));
    });
  });

  it('marks squares attacked by a rook placed in the middle of an empty board', () => {
    // Place white rook at (4, 4)
    const board = place(emptyBoard(), 4, 4, 'R1');
    const vis = get_mapping(board, 'W');

    // The rook's entire rank and file should be marked 'X'
    for (let col = 0; col < 8; col++) {
      if (col !== 4) expect(vis[4][col]).toBe('X'); // same row
    }
    for (let row = 0; row < 8; row++) {
      if (row !== 4) expect(vis[row][4]).toBe('X'); // same column
    }
  });

  it('marks squares attacked by a bishop placed in the middle of an empty board', () => {
    const board = place(emptyBoard(), 4, 4, 'B1');
    const vis = get_mapping(board, 'W');

    // Diagonal squares reachable from (4,4)
    expect(vis[3][3]).toBe('X'); // ul
    expect(vis[3][5]).toBe('X'); // ur
    expect(vis[5][3]).toBe('X'); // dl
    expect(vis[5][5]).toBe('X'); // dr
  });

  it('marks all 8 knight squares when the knight is in the centre', () => {
    const board = place(emptyBoard(), 4, 4, 'H1');
    const vis = get_mapping(board, 'W');

    const expected = [
      [6, 3], [6, 5], [2, 3], [2, 5],
      [5, 6], [3, 6], [5, 2], [3, 2],
    ];
    expected.forEach(([row, col]) => expect(vis[row][col]).toBe('X'));
  });

  it('does not mark squares for the opposing side', () => {
    // Only a white rook on the board – asking for Black's attack map should be empty
    const board = place(emptyBoard(), 4, 4, 'R1');
    const vis = get_mapping(board, 'B');
    vis.forEach(row => row.forEach(cell => expect(cell).toBe('')));
  });
});

// ---------------------------------------------------------------------------
// get_mapping_helper()
// ---------------------------------------------------------------------------

describe('get_mapping_helper()', () => {
  it('returns true when the king is not in check', () => {
    // White king at (4,4), no attackers
    const board = place(emptyBoard(), 4, 4, 'K1');
    expect(get_mapping_helper(board, 'K1')).toBe(true);
  });

  it('returns false when the white king is under attack by a black rook', () => {
    // White king at (4,4), black rook on the same row at (0,4)
    let board = place(emptyBoard(), 4, 4, 'K1');
    board = place(board, 0, 4, 'R3');
    expect(get_mapping_helper(board, 'K1')).toBe(false);
  });

  it('returns false when the black king is under attack by a white rook', () => {
    let board = place(emptyBoard(), 4, 4, 'K2');
    board = place(board, 4, 0, 'R1');
    expect(get_mapping_helper(board, 'K2')).toBe(false);
  });
});
