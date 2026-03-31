import type { DataPoint } from "@/components/canvas3d/types";

export type Vector3 = [number, number, number];
export type ColorRGB = { r: number; g: number; b: number };

function createPoint(
  x: number, y: number, z: number,
  color: ColorRGB,
  cx: number, cy: number, cz: number,
  scaleX: number = 1, scaleY: number = 1, scaleZ: number = 1
): DataPoint {
  const WORLD_SCALE = 10;
  // Apply scale relative to part, then translate by part center, then apply global world scale
  const px = (cx + x * scaleX) * WORLD_SCALE;
  const py = (cy + y * scaleY) * WORLD_SCALE;
  const pz = (cz + z * scaleZ) * WORLD_SCALE;

  return {
    x: px,
    y: py,
    z: pz,
    value: Math.random(),
    color_r: color.r,
    color_g: color.g,
    color_b: color.b,
  };
}

// Generate points uniformly within/on a sphere
export function generateSphere(
  [cx, cy, cz]: Vector3,
  [sx, sy, sz]: Vector3,
  color: ColorRGB,
  count: number,
  surfaceOnly: boolean = false
): DataPoint[] {
  const points: DataPoint[] = [];
  for (let i = 0; i < count; i++) {
    // Math reference: Marsaglia (1972) picking a random point on/in a sphere
    let x, y, z, pSq;
    do {
      x = 2.0 * Math.random() - 1.0;
      y = 2.0 * Math.random() - 1.0;
      z = 2.0 * Math.random() - 1.0;
      pSq = x * x + y * y + z * z;
    } while (pSq >= 1.0 || pSq === 0);

    const mag = surfaceOnly ? 1 / Math.sqrt(pSq) : 1;
    const px = x * mag;
    const py = y * mag;
    const pz = z * mag;

    points.push(createPoint(px, py, pz, color, cx, cy, cz, sx, sy, sz));
  }
  return points;
}

// Generate points uniformly within a box
export function generateBox(
  [cx, cy, cz]: Vector3,
  [sx, sy, sz]: Vector3,
  color: ColorRGB,
  count: number,
  surfaceOnly: boolean = false
): DataPoint[] {
  const points: DataPoint[] = [];
  for (let i = 0; i < count; i++) {
    let px = (Math.random() - 0.5) * 2;
    let py = (Math.random() - 0.5) * 2;
    let pz = (Math.random() - 0.5) * 2;

    if (surfaceOnly) {
      // randomly pick one of the 3 axes to push to the surface (+1 or -1)
      const axis = Math.floor(Math.random() * 3);
      const sign = Math.random() > 0.5 ? 1 : -1;
      if (axis === 0) px = sign;
      else if (axis === 1) py = sign;
      else pz = sign;
    }

    points.push(createPoint(px, py, pz, color, cx, cy, cz, sx, sy, sz));
  }
  return points;
}

// Generate points inside/on a cylinder/cone along Y axis
export function generateCylinder(
  [cx, cy, cz]: Vector3,
  [sx, sy, sz]: Vector3,
  color: ColorRGB,
  count: number,
  taper: number = 1.0 // 1.0 = cylinder, 0.0 = cone
): DataPoint[] {
  const points: DataPoint[] = [];
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    // Y goes from -1 to 1
    const y = (Math.random() - 0.5) * 2;
    
    // Taper radius based on Y height if needed
    // y=-1 -> normalizedY=0. y=1 -> normalizedY=1
    const normalizedY = (y + 1) / 2;
    // Current radius factor at this Y height
    const rFactor = 1.0 - (normalizedY * (1.0 - taper));
    
    // Random radius up to the max radius
    const r = Math.sqrt(Math.random()) * rFactor;

    const x = Math.cos(angle) * r;
    const z = Math.sin(angle) * r;

    points.push(createPoint(x, y, z, color, cx, cy, cz, sx, sy, sz));
  }
  return points;
}

export function generateTorus(
  [cx, cy, cz]: Vector3,
  [sx, sy, sz]: Vector3,
  color: ColorRGB,
  count: number,
  tubeRatio: number = 0.3 // ratio of tube radius to major radius
): DataPoint[] {
  const points: DataPoint[] = [];
  for (let i = 0; i < count; i++) {
    const theta = Math.random() * Math.PI * 2; // around major ring
    const phi = Math.random() * Math.PI * 2;   // around minor tube

    // Random radius within tube
    const rTube = Math.sqrt(Math.random()) * tubeRatio;

    // Offset by tube radius
    const ox = Math.cos(phi) * rTube;
    const oy = Math.sin(phi) * rTube;

    // Local point: major + minor
    const px = Math.cos(theta) * (1.0 + ox);
    const py = oy;
    const pz = Math.sin(theta) * (1.0 + ox);

    points.push(createPoint(px, py, pz, color, cx, cy, cz, sx, sy, sz));
  }
  return points;
}

// Add a flat plane (good for ground or wings)
export function generatePlane(
  [cx, cy, cz]: Vector3,
  [sx, sy, sz]: Vector3,
  color: ColorRGB,
  count: number
): DataPoint[] {
  const points: DataPoint[] = [];
  for (let i = 0; i < count; i++) {
    const x = (Math.random() - 0.5) * 2;
    const z = (Math.random() - 0.5) * 2;
    points.push(createPoint(x, 0, z, color, cx, cy, cz, sx, sy, sz));
  }
  return points;
}
