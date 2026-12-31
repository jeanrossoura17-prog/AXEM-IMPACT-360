export type V3 = [number, number, number];
type Key = { at: number; p: V3; l: V3 };

export const STEP_N = 40;
export const RUN = 0.42;
export const RISE = 0.17;
export const STAIR_Z0 = -17;
export const stairY = (z: number) => Math.min(STEP_N, Math.max(0, (STAIR_Z0 - z) / RUN)) * RISE;

const sy = (z: number) => stairY(z) + 1.7;
const k = (at: number, p: V3, l: V3): Key => ({ at, p, l });

export const PATHS: Key[][] = [
  // 0 — the building: courtyard, atrium, stair, Aura room
  [
    k(0, [-21, 1.8, 15], [-11.5, 4.4, 0]),
    k(0.45, [-11, 1.8, 12.5], [-3, 3.6, 0]),
    k(0.8, [-1.6, 1.7, 6.5], [0.4, 2.7, -4]),
    k(1.0, [0, 1.7, 1.4], [1.6, 2.9, -8]),
    k(1.25, [0.4, 1.7, -3.4], [4.5, 6.4, -8]),
    k(1.7, [0.8, 1.7, -5.6], [4.5, 5.9, -8]),
    k(2.0, [0, 1.7, -11.5], [0, 4.6, -24]),
    k(2.3, [0, sy(-20), -20], [0, sy(-32) + 1.2, -32]),
    k(2.5, [-0.6, sy(-24), -24], [3, stairY(-26) + 2.5, -26.5]),
    k(2.72, [0, sy(-28.5), -28.5], [0, 9.6, -42]),
    k(3.0, [0, 8.5, -35.2], [0, 9.3, -52]),
    k(3.2, [0, 9.3, -38.4], [0, 7.9, -43]),
    k(3.42, [-3.4, 9.4, -39.3], [-0.9, 8.1, -43]),
    k(3.6, [3.9, 9.0, -39.4], [0, 8.4, -43]),
    k(3.78, [4.4, 9.0, -43.6], [0.6, 9.2, -47]),
    k(3.9, [1.2, 9.9, -47.4], [0, 10.4, -52]),
    k(4.0, [0, 10.4, -49.9], [0, 10.4, -52]),
  ],
  // 1 — Azura
  [
    k(4.0, [0, 3, 22], [3, 5, -60]),
    k(4.3, [-3, 3.2, 18], [3, 4.2, -60]),
    k(4.5, [-32, 5, -10], [-2, 3, -30]),
    k(4.66, [-5, 6, 6], [0, 4.6, -30]),
    k(4.8, [12, 2.6, -4], [0, 5, -30]),
    k(4.92, [7, 0.7, -19], [3, 3.2, -30]),
    k(5.0, [6.5, -3.6, -20], [3, -3.2, -34]),
  ],
  // 2 — Noir
  [
    k(5.0, [0, 2.6, 9], [1, 5, -40]),
    k(5.2, [0.2, 1.5, 4], [1.5, 4, -40]),
    k(5.4, [-1.7, 1.25, -3.3], [0.3, 1.5, -6]),
    k(5.62, [-1.3, 1.5, -0.6], [-1.1, 2.4, -6]),
    k(5.86, [2.4, 1.6, -2.5], [7, 2.6, -16]),
    k(6.0, [6.6, 1.7, -13.4], [7, 3.2, -16]),
  ],
  // 3 — Axem gallery
  [
    k(6.0, [0, 1.7, 7], [0, 4.6, -8]),
    k(6.2, [0, 1.7, -3.5], [0, 3.6, -20]),
    k(6.4, [0.4, 1.7, -16], [0, 4, -32]),
    k(6.55, [1.2, 1.8, -28], [0, 4, -44]),
    k(6.72, [0.4, 1.7, -40], [1.4, 3.7, -58]),
    k(6.9, [0, 3, -50], [0, 4.3, -58]),
    k(7.0, [-1.1, 4.5, -55.4], [-0.5, 4.5, -58]),
  ],
  // 4 — Studio
  [
    k(7.0, [0.5, 1.7, 3.4], [1.5, 3.1, -5]),
    k(7.3, [-1.2, 1.7, 1], [1.5, 3.2, -5]),
    k(7.6, [-3.6, 1.7, -3], [3, 2.5, -12]),
    k(7.86, [2, 1.8, -8.6], [3, 2.3, -20]),
    k(8.0, [3, 1.9, -11.2], [3, 2.2, -30]),
  ],
  // 5 — Terrace
  [
    k(8.0, [3, 1.9, 3], [0, 4.5, -42]),
    k(8.3, [0, 1.8, -4], [0, 5.5, -42]),
    k(8.58, [-1.8, 1.8, -11], [-8, 3.6, -42]),
    k(9.0, [-2.4, 2.0, -14.5], [-9.5, 3.6, -42]),
  ],
];

function hermite(p0: number, p1: number, p2: number, p3: number, t0: number, t1: number, t2: number, t3: number, u: number) {
  const dt = t2 - t1;
  const m1 = t2 > t0 ? ((p2 - p0) / (t2 - t0)) * dt : 0;
  const m2 = t3 > t1 ? ((p3 - p1) / (t3 - t1)) * dt : 0;
  const u2 = u * u;
  const u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * p1 + (u3 - 2 * u2 + u) * m1 + (-2 * u3 + 3 * u2) * p2 + (u3 - u2) * m2;
}

/** Position and look target on a scene's camera path at chapter position c. */
export function samplePath(scene: number, c: number, outP: V3, outL: V3) {
  const keys = PATHS[scene] ?? PATHS[0]!;
  const last = keys.length - 1;
  let i = 0;
  while (i < last - 1 && c >= keys[i + 1]!.at) i++;
  const a = keys[i]!;
  const b = keys[i + 1]!;
  const z = keys[Math.max(0, i - 1)]!;
  const d = keys[Math.min(last, i + 2)]!;
  const u = Math.min(1, Math.max(0, (c - a.at) / (b.at - a.at)));
  for (let n = 0; n < 3; n++) {
    outP[n] = hermite(z.p[n]!, a.p[n]!, b.p[n]!, d.p[n]!, z.at, a.at, b.at, d.at, u);
    outL[n] = hermite(z.l[n]!, a.l[n]!, b.l[n]!, d.l[n]!, z.at, a.at, b.at, d.at, u);
  }
}
