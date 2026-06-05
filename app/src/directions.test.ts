import { directions } from './directions';

describe('directions', () => {
  it('should export all expected direction keys', () => {
    const keys = ['ul', 'ur', 'dl', 'dr', 'l', 'r', 'u', 'd', 'h', 'k'];
    keys.forEach(key => {
      expect(directions).toHaveProperty(key);
    });
  });

  it('each direction should have exactly 2 arrays (x and y offsets)', () => {
    Object.values(directions).forEach(dir => {
      expect(dir).toHaveLength(2);
      expect(Array.isArray(dir[0])).toBe(true);
      expect(Array.isArray(dir[1])).toBe(true);
    });
  });

  it('linear directions should have 7 steps', () => {
    const linearDirs: (keyof typeof directions)[] = ['ul', 'ur', 'dl', 'dr', 'l', 'r', 'u', 'd'];
    linearDirs.forEach(key => {
      expect(directions[key][0]).toHaveLength(7);
      expect(directions[key][1]).toHaveLength(7);
    });
  });

  it('knight direction (h) should have 8 moves', () => {
    expect(directions.h[0]).toHaveLength(8);
    expect(directions.h[1]).toHaveLength(8);
  });

  it('king direction (k) should have 8 moves', () => {
    expect(directions.k[0]).toHaveLength(8);
    expect(directions.k[1]).toHaveLength(8);
  });

  it('left direction should have negative x offsets', () => {
    directions.l[0].forEach(val => expect(val).toBeLessThan(0));
    directions.l[1].forEach(val => expect(val).toBe(0));
  });

  it('right direction should have positive x offsets', () => {
    directions.r[0].forEach(val => expect(val).toBeGreaterThan(0));
    directions.r[1].forEach(val => expect(val).toBe(0));
  });

  it('up direction should have negative y offsets', () => {
    directions.u[0].forEach(val => expect(val).toBe(0));
    directions.u[1].forEach(val => expect(val).toBeLessThan(0));
  });

  it('down direction should have positive y offsets', () => {
    directions.d[0].forEach(val => expect(val).toBe(0));
    directions.d[1].forEach(val => expect(val).toBeGreaterThan(0));
  });
});
