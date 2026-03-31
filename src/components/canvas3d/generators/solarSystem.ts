import type { DataPoint } from "../types";

type ColorResult = { r: number; g: number; b: number; a: number };

function pushSphere(
  data: DataPoint[],
  cx: number, cy: number, cz: number,
  radius: number, count: number,
  colorFn: (x: number, y: number, z: number, r: number) => ColorResult,
): void {
  for (let i = 0; i < count; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(Math.random() * 2 - 1);
    const r = radius * Math.cbrt(Math.random());
    const px = cx + r * Math.sin(phi) * Math.cos(theta);
    const py = cy + r * Math.cos(phi);
    const pz = cz + r * Math.sin(phi) * Math.sin(theta);
    const col = colorFn(px, py, pz, r);
    if (col.a !== 0) {
      data.push({ x: px, y: py, z: pz, value: py, color_r: col.r, color_g: col.g, color_b: col.b });
    }
  }
}

function pushRing(
  data: DataPoint[],
  cx: number, cy: number, cz: number,
  innerR: number, outerR: number, count: number,
  colorFn: (r: number) => ColorResult,
  tiltX = 0, tiltZ = 0,
): void {
  for (let i = 0; i < count; i++) {
    const theta = Math.random() * Math.PI * 2;
    const r = innerR + Math.random() * (outerR - innerR);
    let px = r * Math.cos(theta);
    let pz = r * Math.sin(theta);
    let py = (Math.random() - 0.5) * (r * 0.05);

    if (tiltX !== 0) {
      const tz = pz * Math.cos(tiltX) - py * Math.sin(tiltX);
      const ty = pz * Math.sin(tiltX) + py * Math.cos(tiltX);
      pz = tz; py = ty;
    }
    if (tiltZ !== 0) {
      const tx = px * Math.cos(tiltZ) - py * Math.sin(tiltZ);
      const ty = px * Math.sin(tiltZ) + py * Math.cos(tiltZ);
      px = tx; py = ty;
    }

    const col = colorFn(r);
    if (col.a !== 0) {
      data.push({ x: px + cx, y: py + cy, z: pz + cz, value: py + cy, color_r: col.r, color_g: col.g, color_b: col.b });
    }
  }
}

function pushOrbitLine(
  data: DataPoint[],
  radius: number, count: number,
  colorFn: () => ColorResult,
): void {
  for (let i = 0; i < count; i++) {
    const theta = (i / count) * Math.PI * 2;
    const col = colorFn();
    if (col.a !== 0) {
      data.push({ x: radius * Math.cos(theta), y: 0, z: radius * Math.sin(theta), value: 0, color_r: col.r, color_g: col.g, color_b: col.b });
    }
  }
}

export function generateSolarSystemData(particleCount: number): DataPoint[] {
  const mockData: DataPoint[] = [];
  const totalPoints = particleCount;
  let usedPoints = 0;
  const track = (n: number) => { usedPoints += n; return n; };

  const rBase = (): ColorResult => ({ r: 0.3, g: 0.6, b: 0.8, a: 1 });
  const angles = Array.from({ length: 8 }, () => Math.random() * Math.PI * 2);
  const orbitCount = track(Math.floor(totalPoints * 0.005));

  // Sun
  pushSphere(mockData, 0, 0, 0, 16, track(Math.floor(totalPoints * 0.20)), (_px, _py, _pz, r) => {
    const temp = r / 16;
    const heat = Math.random();
    return { r: 1.0, g: (1.0 - temp) + heat * 0.5, b: (1.0 - temp) * 0.5, a: 1 };
  });

  // Mercury
  pushOrbitLine(mockData, 24, Math.floor(orbitCount * 0.05), rBase);
  pushSphere(mockData, 24 * Math.cos(angles[0]), 0, 24 * Math.sin(angles[0]), 0.8, track(Math.floor(totalPoints * 0.015)), () => ({ r: 0.5, g: 0.5, b: 0.5, a: 1 }));

  // Venus
  pushOrbitLine(mockData, 30, Math.floor(orbitCount * 0.07), rBase);
  pushSphere(mockData, 30 * Math.cos(angles[1]), 0, 30 * Math.sin(angles[1]), 1.5, track(Math.floor(totalPoints * 0.025)), () => ({ r: 0.9, g: 0.8, b: 0.4, a: 1 }));

  // Earth & Moon
  pushOrbitLine(mockData, 38, Math.floor(orbitCount * 0.1), rBase);
  const ex = 38 * Math.cos(angles[2]);
  const ez = 38 * Math.sin(angles[2]);
  pushSphere(mockData, ex, 0, ez, 1.8, track(Math.floor(totalPoints * 0.035)), () =>
    Math.random() > 0.4 ? { r: 0.1, g: 0.4, b: 0.9, a: 1 } : { r: 0.2, g: 0.7, b: 0.3, a: 1 }
  );
  pushSphere(mockData, ex + 2.5, 0.5, ez + 1.5, 0.4, track(Math.floor(totalPoints * 0.005)), () => ({ r: 0.7, g: 0.7, b: 0.7, a: 1 }));

  // Mars
  pushOrbitLine(mockData, 46, Math.floor(orbitCount * 0.12), rBase);
  pushSphere(mockData, 46 * Math.cos(angles[3]), 0, 46 * Math.sin(angles[3]), 1.1, track(Math.floor(totalPoints * 0.02)), () => ({ r: 0.8, g: 0.3, b: 0.1, a: 1 }));

  // Asteroid Belt
  pushRing(mockData, 0, 0, 0, 52, 62, track(Math.floor(totalPoints * 0.08)), () => {
    const v = 0.3 + Math.random() * 0.4;
    return { r: v, g: v * 0.9, b: v * 0.8, a: 1 };
  });

  // Jupiter
  pushOrbitLine(mockData, 75, Math.floor(orbitCount * 0.18), rBase);
  const jx = 75 * Math.cos(angles[4]);
  const jz = 75 * Math.sin(angles[4]);
  pushSphere(mockData, jx, 0, jz, 5.0, track(Math.floor(totalPoints * 0.12)), (_px, py) => {
    const stripe = Math.sin(py * 2.5);
    if (stripe > 0.5) return { r: 0.8, g: 0.7, b: 0.6, a: 1 };
    else if (stripe > 0) return { r: 0.6, g: 0.4, b: 0.3, a: 1 };
    return { r: 0.75, g: 0.65, b: 0.55, a: 1 };
  });

  // Saturn & Rings
  pushOrbitLine(mockData, 95, Math.floor(orbitCount * 0.23), rBase);
  const sx = 95 * Math.cos(angles[5]);
  const sz = 95 * Math.sin(angles[5]);
  pushSphere(mockData, sx, 0, sz, 4.2, track(Math.floor(totalPoints * 0.08)), () => ({ r: 0.9, g: 0.8, b: 0.5, a: 1 }));
  pushRing(mockData, sx, 0, sz, 5.5, 10.5, track(Math.floor(totalPoints * 0.10)), (r) => {
    if (r > 7.5 && r < 8.0) return { r: 0, g: 0, b: 0, a: 0 }; // Cassini Division
    const v = 0.8 + Math.random() * 0.2;
    return { r: v, g: v * 0.9, b: v * 0.7, a: 1 };
  }, 0.35, 0.15);

  // Uranus
  pushOrbitLine(mockData, 115, Math.floor(orbitCount * 0.28), rBase);
  pushSphere(mockData, 115 * Math.cos(angles[6]), 0, 115 * Math.sin(angles[6]), 2.5, track(Math.floor(totalPoints * 0.03)), () => ({ r: 0.6, g: 0.9, b: 0.9, a: 1 }));

  // Neptune
  pushOrbitLine(mockData, 135, Math.floor(orbitCount * 0.32), rBase);
  pushSphere(mockData, 135 * Math.cos(angles[7]), 0, 135 * Math.sin(angles[7]), 2.4, track(Math.floor(totalPoints * 0.03)), () => ({ r: 0.2, g: 0.3, b: 0.9, a: 1 }));

  // Kuiper Belt
  pushRing(mockData, 0, 0, 0, 150, 250, track(Math.floor(totalPoints * 0.08)), () => {
    const v = 0.1 + Math.random() * 0.3;
    return { r: v * 0.2, g: v * 0.5, b: v, a: 1 };
  });

  // Fill remaining with sun particles
  while (mockData.length < particleCount) {
    mockData.push({ x: 0, y: 0, z: 0, value: 0, color_r: 1, color_g: 0.8, color_b: 0.1 });
  }

  return mockData;
}
