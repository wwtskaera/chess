import { check, make_array, side_finder, pawns, white_pieces, black_pieces } from './moves';
import { directions } from './directions';

// ---------------------------------------------------------------------------
// check()
// ---------------------------------------------------------------------------
describe('check()', () => {
  it('returns true when coords are inside the board', () => {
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
    const arr = make_array(5);
    arr.forEach(el => expect(el).toBe(''));
  });
});

// ---------------------------------------------------------------------------
// side_finder()
// ---------------------------------------------------------------------------
describe('side_finder()', () => {
  it('identifies white back-rank pieces as White', () => {
    white_pieces.forEach(name => expect(side_finder(name)).toBe('W'));
  });

  it('identifies black back-rank pieces as Black', () => {
    black_pieces.forEach(name => expect(side_finder(name)).toBe('B'));
  });

  it('identifies white pawns (P1–P8) as White', () => {
    ['P1', 'P2', 'P8'].forEach(name => expect(side_finder(name)).toBe('W'));
  });

  it('identifies black pawns (P9–P16) as Black', () => {
    // piece number > 8 → second digit is 2 chars, so name.length === 3
    ['P9', 'P10', 'P16'].forEach(name => expect(side_finder(name)).toBe('B'));
  });
});

// ---------------------------------------------------------------------------
// pawns / white_pieces / black_pieces arrays
// ---------------------------------------------------------------------------
describe('piece name arrays', () => {
  it('generates 16 pawns', () => {
    expect(pawns).toHaveLength(16);
  });

  it('pawn names follow the P<n> pattern', () => {
    pawns.forEach((p, i) => expect(p).toBe(`P${i + 1}`));
  });

  it('generates 8 white back-rank pieces', () => {
    expect(white_pieces).toHaveLength(8);
  });

  it('generates 8 black back-rank pieces', () => {
    expect(black_pieces).toHaveLength(8);
  });

  it('white and black back-rank pieces share no names', () => {
    const overlap = white_pieces.filter(p => black_pieces.includes(p));
    expect(overlap).toHaveLength(0);
  });
});

// ---------------------------------------------------------------------------
// directions
// ---------------------------------------------------------------------------
describe('directions', () => {
  it('every direction has exactly 2 rows (x-offsets and y-offsets)', () => {
    Object.values(directions).forEach(dir => expect(dir).toHaveLength(2));
  });

  it('both rows of each direction have the same length', () => {
    Object.values(directions).forEach(([xs, ys]) =>
      expect(xs).toHaveLength(ys.length)
    );
  });

  it('sliding directions (l, r, u, d, ul, ur, dl, dr) have 7 steps', () => {
    const sliding = ['l', 'r', 'u', 'd', 'ul', 'ur', 'dl', 'dr'] as const;
    sliding.forEach(key => expect(directions[key][0]).toHaveLength(7));
  });

  it('knight direction (h) has 8 moves', () => {
    expect(directions.h[0]).toHaveLength(8);
  });

  it('king direction (k) has 8 moves', () => {
    expect(directions.k[0]).toHaveLength(8);
  });
});
