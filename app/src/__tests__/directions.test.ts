import { directions } from '../directions';

describe('directions', () => {
  const { l, r, u, d, ul, ur, dl, dr, h, k } = directions;

  describe('straight directions have 7 steps', () => {
    it('left direction moves x negatively and keeps y constant', () => {
      expect(l[0]).toEqual([-1, -2, -3, -4, -5, -6, -7]);
      expect(l[1]).toEqual([0, 0, 0, 0, 0, 0, 0]);
    });

    it('right direction moves x positively and keeps y constant', () => {
      expect(r[0]).toEqual([1, 2, 3, 4, 5, 6, 7]);
      expect(r[1]).toEqual([0, 0, 0, 0, 0, 0, 0]);
    });

    it('up direction keeps x constant and moves y negatively', () => {
      expect(u[0]).toEqual([0, 0, 0, 0, 0, 0, 0]);
      expect(u[1]).toEqual([-1, -2, -3, -4, -5, -6, -7]);
    });

    it('down direction keeps x constant and moves y positively', () => {
      expect(d[0]).toEqual([0, 0, 0, 0, 0, 0, 0]);
      expect(d[1]).toEqual([1, 2, 3, 4, 5, 6, 7]);
    });
  });

  describe('diagonal directions have 7 steps', () => {
    it('up-left moves x negatively and y negatively', () => {
      expect(ul[0]).toEqual([-1, -2, -3, -4, -5, -6, -7]);
      expect(ul[1]).toEqual([-1, -2, -3, -4, -5, -6, -7]);
    });

    it('up-right moves x positively and y negatively', () => {
      expect(ur[0]).toEqual([1, 2, 3, 4, 5, 6, 7]);
      expect(ur[1]).toEqual([-1, -2, -3, -4, -5, -6, -7]);
    });

    it('down-left moves x negatively and y positively', () => {
      expect(dl[0]).toEqual([-1, -2, -3, -4, -5, -6, -7]);
      expect(dl[1]).toEqual([1, 2, 3, 4, 5, 6, 7]);
    });

    it('down-right moves x positively and y positively', () => {
      expect(dr[0]).toEqual([1, 2, 3, 4, 5, 6, 7]);
      expect(dr[1]).toEqual([1, 2, 3, 4, 5, 6, 7]);
    });
  });

  describe('knight (h) direction', () => {
    it('has 8 possible L-shaped moves', () => {
      expect(h[0].length).toBe(8);
      expect(h[1].length).toBe(8);
    });

    it('each move is a valid L-shape (one axis ±1, other ±2)', () => {
      for (let i = 0; i < h[0].length; i++) {
        const dx = Math.abs(h[0][i]);
        const dy = Math.abs(h[1][i]);
        expect(
          (dx === 2 && dy === 1) || (dx === 1 && dy === 2)
        ).toBe(true);
      }
    });
  });

  describe('king (k) direction', () => {
    it('has 8 possible moves', () => {
      expect(k[0].length).toBe(8);
      expect(k[1].length).toBe(8);
    });

    it('each move is at most 1 step in any direction', () => {
      for (let i = 0; i < k[0].length; i++) {
        expect(Math.abs(k[0][i])).toBeLessThanOrEqual(1);
        expect(Math.abs(k[1][i])).toBeLessThanOrEqual(1);
      }
    });

    it('no move is a no-op (0, 0)', () => {
      for (let i = 0; i < k[0].length; i++) {
        expect(k[0][i] === 0 && k[1][i] === 0).toBe(false);
      }
    });
  });
});
