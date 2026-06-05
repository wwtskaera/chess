import { directions } from '../directions';

describe('directions', () => {
  describe('straight directions', () => {
    it('left (l) moves in the negative x direction with no y change', () => {
      expect(directions.l[0]).toEqual([-1, -2, -3, -4, -5, -6, -7]);
      expect(directions.l[1]).toEqual([0, 0, 0, 0, 0, 0, 0]);
    });

    it('right (r) moves in the positive x direction with no y change', () => {
      expect(directions.r[0]).toEqual([1, 2, 3, 4, 5, 6, 7]);
      expect(directions.r[1]).toEqual([0, 0, 0, 0, 0, 0, 0]);
    });

    it('up (u) moves in the negative y direction with no x change', () => {
      expect(directions.u[0]).toEqual([0, 0, 0, 0, 0, 0, 0]);
      expect(directions.u[1]).toEqual([-1, -2, -3, -4, -5, -6, -7]);
    });

    it('down (d) moves in the positive y direction with no x change', () => {
      expect(directions.d[0]).toEqual([0, 0, 0, 0, 0, 0, 0]);
      expect(directions.d[1]).toEqual([1, 2, 3, 4, 5, 6, 7]);
    });
  });

  describe('diagonal directions', () => {
    it('upper-left (ul) moves negative x and negative y equally', () => {
      expect(directions.ul[0]).toEqual([-1, -2, -3, -4, -5, -6, -7]);
      expect(directions.ul[1]).toEqual([-1, -2, -3, -4, -5, -6, -7]);
    });

    it('upper-right (ur) moves positive x and negative y equally', () => {
      expect(directions.ur[0]).toEqual([1, 2, 3, 4, 5, 6, 7]);
      expect(directions.ur[1]).toEqual([-1, -2, -3, -4, -5, -6, -7]);
    });

    it('down-left (dl) moves negative x and positive y equally', () => {
      expect(directions.dl[0]).toEqual([-1, -2, -3, -4, -5, -6, -7]);
      expect(directions.dl[1]).toEqual([1, 2, 3, 4, 5, 6, 7]);
    });

    it('down-right (dr) moves positive x and positive y equally', () => {
      expect(directions.dr[0]).toEqual([1, 2, 3, 4, 5, 6, 7]);
      expect(directions.dr[1]).toEqual([1, 2, 3, 4, 5, 6, 7]);
    });
  });

  describe('special piece directions', () => {
    it('knight (h) has exactly 8 L-shaped move offsets', () => {
      expect(directions.h[0].length).toBe(8);
      expect(directions.h[1].length).toBe(8);
    });

    it('knight (h) offsets are valid L-shapes (2+1 or 1+2)', () => {
      for (let i = 0; i < directions.h[0].length; i++) {
        const dx = Math.abs(directions.h[0][i]);
        const dy = Math.abs(directions.h[1][i]);
        expect((dx === 2 && dy === 1) || (dx === 1 && dy === 2)).toBe(true);
      }
    });

    it('king (k) has exactly 8 move offsets', () => {
      expect(directions.k[0].length).toBe(8);
      expect(directions.k[1].length).toBe(8);
    });

    it('king (k) offsets are all within 1 square', () => {
      for (let i = 0; i < directions.k[0].length; i++) {
        expect(Math.abs(directions.k[0][i])).toBeLessThanOrEqual(1);
        expect(Math.abs(directions.k[1][i])).toBeLessThanOrEqual(1);
      }
    });

    it('king (k) offsets are all non-zero moves', () => {
      for (let i = 0; i < directions.k[0].length; i++) {
        expect(directions.k[0][i] !== 0 || directions.k[1][i] !== 0).toBe(true);
      }
    });
  });

  describe('direction symmetry', () => {
    it('all sliding directions have 7 steps (full board coverage)', () => {
      const slidingDirs = ['l', 'r', 'u', 'd', 'ul', 'ur', 'dl', 'dr'] as const;
      slidingDirs.forEach(dir => {
        expect(directions[dir][0].length).toBe(7);
        expect(directions[dir][1].length).toBe(7);
      });
    });

    it('left and right are mirror images of each other', () => {
      directions.l[0].forEach((val, i) => {
        expect(val).toBe(-directions.r[0][i]);
      });
    });

    it('up and down are mirror images of each other', () => {
      directions.u[1].forEach((val, i) => {
        expect(val).toBe(-directions.d[1][i]);
      });
    });

    it('ul and dr are mirror images of each other', () => {
      directions.ul[0].forEach((val, i) => {
        expect(val).toBe(-directions.dr[0][i]);
        expect(directions.ul[1][i]).toBe(-directions.dr[1][i]);
      });
    });
  });
});
