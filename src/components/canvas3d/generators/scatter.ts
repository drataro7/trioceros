import type { DataPoint } from "../types";

export function generateScatterData(particleCount: number): DataPoint[] {
  return Array.from({ length: particleCount }, (_, i) => {
    const radius = Math.random() * 80;
    const branches = 3;
    const spinAngle = radius * 0.05;
    const branchAngle = (i % branches) * ((2 * Math.PI) / branches);
    return {
      x: Math.cos(branchAngle + spinAngle) * radius + (Math.random() - 0.5) * 5,
      y: (Math.random() - 0.5) * 20,
      z: Math.sin(branchAngle + spinAngle) * radius + (Math.random() - 0.5) * 5,
      value: Math.random() * 100,
    };
  });
}
