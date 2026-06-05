import { directions } from './directions';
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
// directions.ts
// ---------------------------------------------------------------------------
describe('directions', () => {
  it('exports all expected direction keys', () => {
    const keys = ['ul', 'ur', 'dl', 'dr', 'l', 'r', 'u', 'd', 'h', 'k'];
    keys.forEach(key => {
      expect(directions).toHaveProperty(key);
    });
  });

  it('each direction has exactly two rows (x-offsets and y-offsets)', () => {
    Object.values(directions).forEach(dir => {
      expect(dir).toHaveLength(2);
    });
  });

  it('left direction moves in the negative-x axis', () => {
    const { l } = directions;
    l[0].forEach(v => expect(v).toBeLessThan(0));
    l[1].forEach(v => expect(v).toBe(0));
  });

  it('right direction moves in the positive-x axis', () => {
    const { r } = directions;
    r[0].forEach(v => expect(v).toBeGreaterThan(0));
    r[1].forEach(v => expect(v).toBe(0));
  });

  it('up direction moves in the negative-y axis', () => {
    const { u } = directions;
    u[0].forEach(v => expect(v).toBe(0));
    u[1].forEach(v => expect(v).toBeLessThan(0));
  });

  it('down direction moves in the positive-y axis', () => {
    const { d } = directions;
    d[0].forEach(v => expect(v).toBe(0));
    d[1].forEach(v => expect(v).toBeGreaterThan(0));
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

  it('returns false when both coordinates are out of bounds', () => {
    expect(check(-1, -1, 8, 8)).toBe(false);
    expect(check(8, 8, 8, 8)).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// make_array()
// ---------------------------------------------------------------------------
describe('make_array()', () => {
  it('creates an array of the requested length', () => {
    expect(make_array(8)).toHaveLength(8);
    expect(make_array(0)).toHaveLength(0);
    expect(make_array(16)).toHaveLength(16);
  });

  it('fills the array with empty strings', () => {
    make_array(5).forEach(v => expect(v).toBe(''));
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

  it('pawns are labelled P1–P16', () => {
    expect(pawns[0]).toBe('P1');
    expect(pawns[15]).toBe('P16');
  });

  it('white back-rank starts with R1 and ends with R2', () => {
    expect(white_pieces[0]).toBe('R1');
    expect(white_pieces[7]).toBe('R2');
  });

  it('black back-rank starts with R3 and ends with R4', () => {
    expect(black_pieces[0]).toBe('R3');
    expect(black_pieces[7]).toBe('R4');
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
    for (let i = 1; i <= 8; i++) {
      expect(side_finder(`P${i}`)).toBe('W');
    }
  });

  it('identifies black pawns (P9–P16) as B', () => {
    for (let i = 9; i <= 16; i++) {
      expect(side_finder(`P${i}`)).toBe('B');
    }
  });
});

// ---------------------------------------------------------------------------
// Pieces registry
// ---------------------------------------------------------------------------
describe('Pieces registry', () => {
  it('contains an entry for every white back-rank piece', () => {
    white_pieces.forEach(p => expect(Pieces).toHaveProperty(p));
  });

  it('contains an entry for every black back-rank piece', () => {
    black_pieces.forEach(p => expect(Pieces).toHaveProperty(p));
  });

  it('contains an entry for every pawn', () => {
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
// Helper: build an empty 8×8 board
// ---------------------------------------------------------------------------
const emptyBoard = (): string[][] =>
  Array.from({ length: 8 }, () => Array(8).fill(''));

// ---------------------------------------------------------------------------
// piece_loc()
// ---------------------------------------------------------------------------
describe('piece_loc()', () => {
  it('finds a piece placed on the board', () => {
    const board = emptyBoard();
    board[3][4] = 'K1';
    expect(piece_loc(board, 'K1')).toEqual([3, 4]);
  });

  it('returns [-1, -1] when the piece is not on the board', () => {
    const board = emptyBoard();
    expect(piece_loc(board, 'Q1')).toEqual([-1, -1]);
  });
});

// ---------------------------------------------------------------------------
// get_mapping() – threat-map generation
// ---------------------------------------------------------------------------
describe('get_mapping()', () => {
  it('returns an 8×8 grid for an empty board', () => {
    const board = emptyBoard();
    const map = get_mapping(board, 'W');
    expect(map).toHaveLength(8);
    map.forEach(row => expect(row).toHaveLength(8));
  });

  it('marks no squares as threatened on an empty board', () => {
    const board = emptyBoard();
    const map = get_mapping(board, 'W');
    map.forEach(row => row.forEach(cell => expect(cell).toBe('')));
  });

  it('a rook in the centre threatens its entire rank and file', () => {
    const board = emptyBoard();
    board[4][4] = 'R1'; // white rook at (4,4)
    const map = get_mapping(board, 'W');

    // same row (y=4)
    for (let x = 0; x < 8; x++) {
      if (x !== 4) expect(map[4][x]).toBe('X');
    }
    // same column (x=4)
    for (let y = 0; y < 8; y++) {
      if (y !== 4) expect(map[y][4]).toBe('X');
    }
  });

  it('a bishop in the centre threatens its diagonals', () => {
    const board = emptyBoard();
    board[4][4] = 'B1'; // white bishop at (4,4)
    const map = get_mapping(board, 'W');

    // upper-left diagonal: (3,3), (2,2), (1,1), (0,0)
    expect(map[3][3]).toBe('X');
    expect(map[2][2]).toBe('X');
    // lower-right diagonal: (5,5), (6,6), (7,7)
    expect(map[5][5]).toBe('X');
    expect(map[6][6]).toBe('X');
  });
});

// ---------------------------------------------------------------------------
// get_mapping_helper()
// ---------------------------------------------------------------------------
describe('get_mapping_helper()', () => {
  it('returns true when the king is not in check', () => {
    const board = emptyBoard();
    board[0][4] = 'K1'; // white king at (4,0)
    expect(get_mapping_helper(board, 'K1')).toBe(true);
  });

  it('returns false when the king is in check', () => {
    const board = emptyBoard();
    board[0][4] = 'K1';  // white king at (4,0)
    board[0][0] = 'R3';  // black rook on same rank → threatens king
    expect(get_mapping_helper(board, 'K1')).toBe(false);
  });
});
