export const vertexShader = `
uniform float uProgress;
uniform float uTime;
uniform float uDataMode;
attribute vec3 targetPosition;
attribute vec3 targetColor;
attribute vec3 aRandom;
varying vec3 vColor;

void main() {
  float scatterPhase = sin(uProgress * 3.14159265359);
  vec3 scatter = aRandom * scatterPhase * 40.0;

  vec3 pos = mix(position, targetPosition, uProgress) + scatter;
  vColor = mix(color, targetColor, uProgress);

  // === Trioceros Mascot (1.0) ===
  if (uDataMode == 1.0) {
      float breath = sin(uTime * 2.0 + pos.y * 0.1) * 0.3 * uProgress;
      pos.z += breath;
      vColor.r += sin(uTime * 0.5) * 0.1 * uProgress;
      vColor.b += cos(uTime * 0.3) * 0.1 * uProgress;
  }

  // === Solar System (2.0) ===
  if (uDataMode == 2.0) {
      float radius = length(pos.xz);
      if (radius > 17.0) {
          float baseRadius = radius;
          if (abs(radius - 24.0) < 2.0) baseRadius = 24.0;
          else if (abs(radius - 30.0) < 2.5) baseRadius = 30.0;
          else if (abs(radius - 38.0) < 3.5) baseRadius = 38.0;
          else if (abs(radius - 46.0) < 2.5) baseRadius = 46.0;
          else if (abs(radius - 75.0) < 6.0) baseRadius = 75.0;
          else if (abs(radius - 95.0) < 11.5) baseRadius = 95.0;
          else if (abs(radius - 115.0) < 3.5) baseRadius = 115.0;
          else if (abs(radius - 135.0) < 3.5) baseRadius = 135.0;

          float orbitSpeed = 150.0 / (baseRadius * baseRadius + 50.0);
          float angle = uTime * orbitSpeed;

          float s = sin(angle);
          float c = cos(angle);
          float newX = pos.x * c - pos.z * s;
          float newZ = pos.x * s + pos.z * c;
          pos.x = newX;
          pos.z = newZ;
      }
  }

  // === Topology (4.0) ===
  if (uDataMode == 4.0) {
      float flow = sin(uTime * 0.5 + pos.x * 0.05 + pos.z * 0.05) * 1.5 * uProgress;
      pos.y += flow;
      vColor *= 0.8 + 0.2 * sin(uTime * 5.0 + aRandom.x * 10.0);
  }

  vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
  gl_PointSize = 2.0 * (150.0 / -mvPosition.z);
  gl_Position = projectionMatrix * mvPosition;
}
`;

export const fragmentShader = `
varying vec3 vColor;

void main() {
  vec2 xy = gl_PointCoord.xy - vec2(0.5);
  float ll = length(xy);
  if (ll > 0.5) discard;

  float alpha = (0.5 - ll) * 2.0;

  gl_FragColor = vec4(vColor, alpha * 0.8);
}
`;

/** Maps visualization mode to shader uniform float */
export function getModeUniform(mode: string): number {
  switch (mode) {
    case "scatter": return 0.0;
    case "trioceros_mascot": return 1.0;
    case "graxity_system": return 2.0;
    case "globe": return 3.0;
    case "topology": return 4.0;
    default: return 5.0;
  }
}
