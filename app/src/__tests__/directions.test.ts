import { directions } from '../directions';

describe('directions', () => {
  const BOARD_SIZE = 7; // max steps on an 8×8 board

  // Every direction vector must have exactly 2 rows (x-offsets and y-offsets)
  // and each row must have BOARD_SIZE entries.
  const linearDirections = ['l', 'r', 'u', 'd', 'ul', 'ur', 'dl', 'dr'] as const;

  test.each(linearDirections)('%s has two rows of length 7', (dir) => {
    const d = directions[dir];
    expect(d).toHaveLength(2);
    expect(d[0]).toHaveLength(BOARD_SIZE);
    expect(d[1]).toHaveLength(BOARD_SIZE);
  });

  test('left direction decreases x, keeps y constant', () => {
    directions.l[0].forEach((v, i) => expect(v).toBe(-(i + 1)));
    directions.l[1].forEach((v) => expect(v).toBe(0));
  });

  test('right direction increases x, keeps y constant', () => {
    directions.r[0].forEach((v, i) => expect(v).toBe(i + 1));
    directions.r[1].forEach((v) => expect(v).toBe(0));
  });

  test('up direction keeps x constant, decreases y', () => {
    directions.u[0].forEach((v) => expect(v).toBe(0));
    directions.u[1].forEach((v, i) => expect(v).toBe(-(i + 1)));
  });

  test('down direction keeps x constant, increases y', () => {
    directions.d[0].forEach((v) => expect(v).toBe(0));
    directions.d[1].forEach((v, i) => expect(v).toBe(i + 1));
  });

  test('ul diagonal decreases both x and y', () => {
    directions.ul[0].forEach((v, i) => expect(v).toBe(-(i + 1)));
    directions.ul[1].forEach((v, i) => expect(v).toBe(-(i + 1)));
  });

  test('ur diagonal increases x, decreases y', () => {
    directions.ur[0].forEach((v, i) => expect(v).toBe(i + 1));
    directions.ur[1].forEach((v, i) => expect(v).toBe(-(i + 1)));
  });

  test('dl diagonal decreases x, increases y', () => {
    directions.dl[0].forEach((v, i) => expect(v).toBe(-(i + 1)));
    directions.dl[1].forEach((v, i) => expect(v).toBe(i + 1));
  });

  test('dr diagonal increases both x and y', () => {
    directions.dr[0].forEach((v, i) => expect(v).toBe(i + 1));
    directions.dr[1].forEach((v, i) => expect(v).toBe(i + 1));
  });

  test('knight (h) has 8 moves with correct L-shape offsets', () => {
    const [xs, ys] = directions.h;
    expect(xs).toHaveLength(8);
    expect(ys).toHaveLength(8);
    // Every knight move must satisfy |dx|+|dy| === 3 and neither dx nor dy is 0
    xs.forEach((dx, i) => {
      const dy = ys[i];
      expect(Math.abs(dx) + Math.abs(dy)).toBe(3);
      expect(dx).not.toBe(0);
      expect(dy).not.toBe(0);
    });
  });

  test('king (k) has 8 moves, each a single step', () => {
    const [xs, ys] = directions.k;
    expect(xs).toHaveLength(8);
    expect(ys).toHaveLength(8);
    xs.forEach((dx, i) => {
      const dy = ys[i];
      expect(Math.abs(dx)).toBeLessThanOrEqual(1);
      expect(Math.abs(dy)).toBeLessThanOrEqual(1);
      // Must actually move somewhere
      expect(Math.abs(dx) + Math.abs(dy)).toBeGreaterThan(0);
    });
  });

  test('king (k) covers all 8 surrounding squares exactly once', () => {
    const [xs, ys] = directions.k;
    const moves = xs.map((dx, i) => `${dx},${ys[i]}`).sort();
    const expected = ['-1,-1', '-1,0', '-1,1', '0,-1', '0,1', '1,-1', '1,0', '1,1'].sort();
    expect(moves).toEqual(expected);
  });
});
