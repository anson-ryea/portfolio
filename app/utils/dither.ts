export const BAYER_4X4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
] as const;

export const SPARSE_SYMBOLS = [".", "·", ":", "-"] as const;
export const MID_SYMBOLS = ["+", ":", "=", "-"] as const;
export const DENSE_SYMBOLS = ["#", "%", "*", "+", "="] as const;

export const ANSON_LOWER = ["a", "n", "s", "o", "n"] as const;
export const ANSON_UPPER = ["A", "N", "S", "O", "N", "5"] as const;
export const AUDRYE_LOWER = ["a", "u", "d", "r", "y", "e"] as const;
export const AUDRYE_UPPER = ["A", "U", "D", "R", "Y", "E"] as const;

export function clamp(v: number, min: number, max: number): number {
  return Math.min(Math.max(v, min), max);
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

export function hash2d(x: number, y: number): number {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

export function parseHexColour(
  hex: string,
  fallback: [number, number, number] = [32, 37, 39],
): [number, number, number] {
  const clean = hex.trim().replace("#", "");
  if (clean.length === 3) {
    return [
      Number.parseInt(clean[0]! + clean[0]!, 16),
      Number.parseInt(clean[1]! + clean[1]!, 16),
      Number.parseInt(clean[2]! + clean[2]!, 16),
    ];
  }
  return [
    Number.parseInt(clean.slice(0, 2), 16) || fallback[0],
    Number.parseInt(clean.slice(2, 4), 16) || fallback[1],
    Number.parseInt(clean.slice(4, 6), 16) || fallback[2],
  ];
}
