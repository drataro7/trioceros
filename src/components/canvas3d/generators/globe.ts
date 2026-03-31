import type { DataPoint } from "../types";

export async function generateGlobeData(particleCount: number): Promise<DataPoint[]> {
  const img = new Image();
  img.src = "/earth.jpg";
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = () => reject(new Error("Failed to load earth.jpg"));
  });

  const canvasW = 1024;
  const canvasH = 512;
  const canvas = document.createElement("canvas");
  canvas.width = canvasW;
  canvas.height = canvasH;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return [];

  ctx.drawImage(img, 0, 0, canvasW, canvasH);
  const imgData = ctx.getImageData(0, 0, canvasW, canvasH);

  const mockData: DataPoint[] = [];
  let attempts = 0;
  const maxAttempts = particleCount * 20;

  while (mockData.length < particleCount && attempts < maxAttempts) {
    attempts++;

    const z_sphere = (Math.random() - 0.5) * 2.0;
    const r_sphere = Math.sqrt(1 - z_sphere * z_sphere);
    const theta = Math.random() * 2 * Math.PI;

    const x_sphere = r_sphere * Math.cos(theta);
    const y_sphere = r_sphere * Math.sin(theta);

    const u = 0.5 + Math.atan2(x_sphere, -y_sphere) / (2 * Math.PI);
    const v = 0.5 - Math.asin(z_sphere) / Math.PI;

    const px = Math.min(canvasW - 1, Math.floor(u * canvasW));
    const py = Math.min(canvasH - 1, Math.floor(v * canvasH));
    const idx = (py * canvasW + px) * 4;

    let r = imgData.data[idx];
    let g = imgData.data[idx + 1];
    let b = imgData.data[idx + 2];

    const isOcean = r < 50 && b > g;

    if (isOcean && Math.random() > 0.15) continue;

    if (!isOcean) {
      r = Math.min(255, r * 0.4);
      g = Math.min(255, g * 1.5 + 40);
      b = Math.min(255, b * 1.5 + 60);
    } else {
      r = Math.min(255, r * 1.2 + 20);
      g = g * 0.4;
      b = Math.min(255, b * 1.5 + 40);
    }

    const R = isOcean ? 45 : 45.5 + Math.random();

    mockData.push({
      x: x_sphere * R,
      y: z_sphere * R,
      z: y_sphere * R,
      value: 0,
      color_r: r / 255,
      color_g: g / 255,
      color_b: b / 255,
    });
  }

  return mockData.length > 0 ? mockData : [{ x: 0, y: 0, z: 0, value: 0 }];
}
