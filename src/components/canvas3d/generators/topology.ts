import type { DataPoint, TopologyTheme } from "../types";

export async function generateTopologyData(
  particleCount: number,
  topologyTheme: TopologyTheme,
  activeSims: string[],
  objPath: string = "/obj/cyber_city.obj",
): Promise<DataPoint[]> {
  const response = await fetch(objPath);
  if (!response.ok) return [];

  const objText = await response.text();
  const vertices: { x: number; y: number; z: number }[] = [];
  const faces: [number, number, number][] = [];
  let minX = Infinity, maxX = -Infinity;
  let minY = Infinity, maxY = -Infinity;
  let minZ = Infinity, maxZ = -Infinity;

  for (const line of objText.split("\n")) {
    if (line.startsWith("v ")) {
      const parts = line.split(" ").filter((p) => p.trim() !== "");
      if (parts.length >= 4) {
        const x = parseFloat(parts[1]);
        const y = parseFloat(parts[2]);
        const z = parseFloat(parts[3]);
        vertices.push({ x, y, z });
        if (x < minX) minX = x; if (x > maxX) maxX = x;
        if (y < minY) minY = y; if (y > maxY) maxY = y;
        if (z < minZ) minZ = z; if (z > maxZ) maxZ = z;
      }
    } else if (line.startsWith("f ")) {
      const parts = line.split(" ").filter((p) => p.trim() !== "");
      if (parts.length >= 4) {
        const v1 = parseInt(parts[1].split("/")[0], 10) - 1;
        const v2 = parseInt(parts[2].split("/")[0], 10) - 1;
        const v3 = parseInt(parts[3].split("/")[0], 10) - 1;
        if (v1 >= 0 && v2 >= 0 && v3 >= 0) {
          faces.push([v1, v2, v3]);
          if (parts.length >= 5) {
            const v4 = parseInt(parts[4].split("/")[0], 10) - 1;
            if (v4 >= 0) faces.push([v1, v3, v4]);
          }
        }
      }
    }
  }

  const centerX = (minX + maxX) / 2;
  const centerY = (minY + maxY) / 2;
  const centerZ = (minZ + maxZ) / 2;
  const rangeX = maxX - minX;
  const rangeY = maxY - minY;
  const rangeZ = maxZ - minZ;
  const maxRange = Math.max(rangeX, rangeY, rangeZ) || 1;
  const scale = 50.0 / maxRange;

  const mockData: DataPoint[] = Array.from({ length: particleCount }, () => {
    const isAirTraffic = activeSims.includes("air_traffic") && Math.random() < 0.05;
    const isDataCenter = activeSims.includes("datacenter") && !isAirTraffic && Math.random() < 0.15;

    if (isAirTraffic) {
      let pX = (Math.random() - 0.5) * 80;
      let pZ = (Math.random() - 0.5) * 80;
      const pY = 15 + Math.random() * 20;
      pX = Math.round(pX / 4) * 4 + (Math.random() - 0.5) * 0.2;
      pZ = Math.round(pZ / 4) * 4 + (Math.random() - 0.5) * 0.2;
      return { x: pX, y: pY, z: pZ, value: pY, color_r: 0.1, color_g: 1.0, color_b: 0.4 };
    }

    if (isDataCenter) {
      const radius = 4;
      const height = 35;
      const r = Math.random() * radius;
      const theta = Math.random() * Math.PI * 2;
      const py_dc = -10 + Math.random() * height;
      let br = 0.9, bg = 0.1, bb = 1.0;
      if (Math.sin(py_dc * 2.5) > 0.8) { br = 1.0; bg = 1.0; bb = 1.0; }
      return { x: r * Math.cos(theta), y: py_dc, z: r * Math.sin(theta), value: py_dc, color_r: br, color_g: bg, color_b: bb };
    }

    let v = { x: 0, y: 0, z: 0 };
    let isRoof = false;
    if (faces.length > 0) {
      const face = faces[Math.floor(Math.random() * faces.length)];
      const A = vertices[face[0]], B = vertices[face[1]], C = vertices[face[2]];
      const r1 = Math.random(), r2 = Math.random(), sqrtR1 = Math.sqrt(r1);
      const u = 1 - sqrtR1, v_bary = sqrtR1 * (1 - r2), w = sqrtR1 * r2;
      v.x = A.x * u + B.x * v_bary + C.x * w;
      v.y = A.y * u + B.y * v_bary + C.y * w;
      v.z = A.z * u + B.z * v_bary + C.z * w;
      const dx1 = B.x - A.x, dy1 = B.y - A.y, dz1 = B.z - A.z;
      const dx2 = C.x - A.x, dy2 = C.y - A.y, dz2 = C.z - A.z;
      const nz = dx1 * dy2 - dy1 * dx2;
      isRoof = Math.abs(nz / Math.sqrt((dy1 * dz2 - dz1 * dy2) ** 2 + (dz1 * dx2 - dx1 * dz2) ** 2 + nz ** 2 || 1)) > 0.5;
    }

    const px = (v.x - centerX) * scale;
    const py = (v.z - centerZ) * scale - 10;
    const pz = (v.y - centerY) * scale;
    const heightRatio = Math.max(0, Math.min(1.0, (v.z - minZ) / (rangeZ || 1)));
    let cr = 1.0, cg = 1.0, cb = 1.0;

    if (topologyTheme === "cyberpunk") {
      if (isRoof) { cr = heightRatio * 0.5 + 0.1; cg = heightRatio * 0.5 + 0.6; cb = 1.0; }
      else { cr = heightRatio * 1.5 + 0.2; cg = 0.05; cb = (1.0 - heightRatio) * 0.8 + 0.3; }
    } else if (topologyTheme === "matrix") {
      if (isRoof) { cr = 0.2; cg = 1.0; cb = 0.3; } else { cr = 0.0; cg = 0.6 * heightRatio + 0.1; cb = 0.0; }
    } else if (topologyTheme === "gold") {
      if (isRoof) { cr = 1.0; cg = 0.8; cb = 0.2; } else { cr = 0.15; cg = 0.12; cb = 0.1; }
    } else if (topologyTheme === "ghost") {
      if (isRoof) { cr = 1.0; cg = 1.0; cb = 1.0; } else { cr = 0.05; cg = 0.1; cb = 0.2; }
    }

    if (activeSims.includes("heatmap")) {
      const dist = Math.sqrt(px * px + pz * pz);
      if (dist < 15.0) { const heat = 1.0 - dist / 15.0; cr = heat * 1.0 + 0.5; cg = heat * 0.3; cb = 0.0; }
    }

    return { x: px, y: py, z: pz, value: py, color_r: Math.min(1.0, cr), color_g: Math.min(1.0, cg), color_b: Math.min(1.0, cb) };
  });

  return mockData;
}
