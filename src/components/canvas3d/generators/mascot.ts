import type { DataPoint, VisualizationMode } from "../types";

export async function generateImageData(
  particleCount: number,
  dataMode: VisualizationMode,
  imageUrl?: string | null,
): Promise<DataPoint[]> {
  const img = new Image();
  if (dataMode === "trioceros_mascot") img.src = "/trioceros_mascot.png";
  else if (imageUrl) img.src = imageUrl;
  else return [{ x: 0, y: 0, z: 0, value: 0 }];

  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = () => reject(new Error(`Failed to load image: ${img.src}`));
  });

  if (!img.width || !img.height) return [{ x: 0, y: 0, z: 0, value: 0 }];

  const canvasW = img.width;
  const canvasH = img.height;
  const canvas = document.createElement("canvas");
  canvas.width = canvasW;
  canvas.height = canvasH;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return [];

  ctx.drawImage(img, 0, 0, canvasW, canvasH);
  const imgData = ctx.getImageData(0, 0, canvasW, canvasH);

  const bgR = imgData.data[0];
  const bgG = imgData.data[1];
  const bgB = imgData.data[2];

  const mockData: DataPoint[] = [];
  let attempts = 0;
  const maxAttempts = particleCount * 20;

  while (mockData.length < particleCount && attempts < maxAttempts) {
    attempts++;

    const px = Math.floor(Math.random() * canvasW);
    const py = Math.floor(Math.random() * canvasH);
    const idx = (py * canvasW + px) * 4;

    const r = imgData.data[idx];
    const g = imgData.data[idx + 1];
    const b = imgData.data[idx + 2];
    const a = imgData.data[idx + 3];

    const isBg = Math.sqrt(Math.pow(r - bgR, 2) + Math.pow(g - bgG, 2) + Math.pow(b - bgB, 2)) < 60;
    const isTooDark = (r + g + b) / 3 < 30;

    if (a < 50 || isBg || isTooDark) continue;

    if (dataMode === "trioceros_mascot" && py > canvasH * 0.75) {
      if (py > canvasH * 0.87) continue;
      if (px > canvasW * 0.85) continue;
      if (px < canvasW * 0.10) continue;
    }

    const scale = 120 / Math.max(canvasW, canvasH);
    const x = (px - canvasW / 2) * scale + (Math.random() - 0.5) * 1.5;
    const y = -(py - canvasH / 2) * scale + (Math.random() - 0.5) * 1.5;
    const z = (Math.random() - 0.5) * 10;

    mockData.push({
      x, y, z,
      value: 0,
      color_r: r / 255,
      color_g: g / 255,
      color_b: b / 255,
    });
  }

  return mockData.length > 0 ? mockData : [{ x: 0, y: 0, z: 0, value: 0 }];
}
