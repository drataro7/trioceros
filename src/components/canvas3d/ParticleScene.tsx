"use client";

import { useEffect, useRef, useState, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { vertexShader, fragmentShader, getModeUniform } from "./shaders";
import { generateDataForMode } from "./generators";
import type { VisualizationMode, TopologyTheme, DataPoint } from "./types";
import type { DataParser, GeometryBuilder } from "data-engine-core";

// WASM module types
interface WasmModule {
  DataParser: new () => DataParser;
  GeometryBuilder: new () => GeometryBuilder;
}

// WASM module singleton (client-side only)
let wasmModule: WasmModule | null = null;

interface ParticleSceneProps {
  dataMode: VisualizationMode;
  customData?: DataPoint[] | null;
  imageUrl?: string | null;
  particleCount?: number;
  topologyTheme: TopologyTheme;
  activeSims: string[];
  objPath?: string;
}

export default function ParticleScene({
  dataMode,
  customData,
  imageUrl,
  particleCount = 100000,
  topologyTheme,
  activeSims,
  objPath,
}: ParticleSceneProps) {
  const pointsRef = useRef<THREE.Points>(null);
  const geomRef = useRef<THREE.BufferGeometry>(null);
  const materialRef = useRef<THREE.ShaderMaterial>(null);

  const progressRef = useRef(1.0);
  const [isReady, setIsReady] = useState(false);

  const initialRandoms = useMemo(() => {
    const arr = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount * 3; i++) {
      arr[i] = (Math.random() - 0.5) * 2.0;
    }
    return arr;
  }, [particleCount]);

  const activeSimsKey = activeSims.join(",");

  useEffect(() => {
    let active = true;
    const initData = async () => {
      try {
        if (!wasmModule) {
          wasmModule = await import("data-engine-core") as WasmModule;
        }

        const mockData = await generateDataForMode(dataMode, {
          particleCount,
          topologyTheme,
          activeSims,
          imageUrl,
          customData,
          objPath,
        });

        if (!active || mockData.length === 0) return;

        const parser = new wasmModule.DataParser();
        parser.parse_json(JSON.stringify(mockData));
        const jsData = parser.get_data();
        const builder = new wasmModule.GeometryBuilder();
        const posArray = builder.generate_positions(jsData);
        const colArray = builder.generate_colors(jsData);
        const numGenerated = posArray.length / 3;

        if (numGenerated === 0) return;

        const nextPos = new Float32Array(particleCount * 3);
        const nextCol = new Float32Array(particleCount * 3);
        for (let i = 0; i < particleCount; i++) {
          const srcIdx = i % numGenerated;
          nextPos[i * 3] = posArray[srcIdx * 3];
          nextPos[i * 3 + 1] = posArray[srcIdx * 3 + 1];
          nextPos[i * 3 + 2] = posArray[srcIdx * 3 + 2];
          nextCol[i * 3] = colArray[srcIdx * 3];
          nextCol[i * 3 + 1] = colArray[srcIdx * 3 + 1];
          nextCol[i * 3 + 2] = colArray[srcIdx * 3 + 2];
        }

        if (geomRef.current) {
          const oldCount = geomRef.current.attributes.position ? geomRef.current.attributes.position.count : 0;
          if (!isReady || oldCount !== particleCount) {
            // First render or particle count changed: scatter from random positions
            const startPos = new Float32Array(particleCount * 3);
            for (let i = 0; i < particleCount * 3; i++) {
              startPos[i] = (Math.random() - 0.5) * 400;
            }
            geomRef.current.setAttribute("position", new THREE.BufferAttribute(startPos, 3));
            geomRef.current.setAttribute("color", new THREE.BufferAttribute(nextCol, 3));
            geomRef.current.setAttribute("targetPosition", new THREE.BufferAttribute(nextPos, 3));
            geomRef.current.setAttribute("targetColor", new THREE.BufferAttribute(nextCol, 3));
            geomRef.current.setAttribute("aRandom", new THREE.BufferAttribute(initialRandoms, 3));
            progressRef.current = 0.0;
            setIsReady(true);
          } else {
            // Morphing transition (same particle count)
            const oldTargetPos = geomRef.current.attributes.targetPosition.array as Float32Array;
            const oldTargetCol = geomRef.current.attributes.targetColor.array as Float32Array;
            const startPos = new Float32Array(particleCount * 3);
            const startCol = new Float32Array(particleCount * 3);
            for (let i = 0; i < particleCount; i++) {
              const srcIdx = i % oldCount;
              startPos[i * 3] = oldTargetPos[srcIdx * 3];
              startPos[i * 3 + 1] = oldTargetPos[srcIdx * 3 + 1];
              startPos[i * 3 + 2] = oldTargetPos[srcIdx * 3 + 2];
              startCol[i * 3] = oldTargetCol[srcIdx * 3];
              startCol[i * 3 + 1] = oldTargetCol[srcIdx * 3 + 1];
              startCol[i * 3 + 2] = oldTargetCol[srcIdx * 3 + 2];
            }
            geomRef.current.setAttribute("position", new THREE.BufferAttribute(startPos, 3));
            geomRef.current.setAttribute("color", new THREE.BufferAttribute(startCol, 3));
            geomRef.current.setAttribute("targetPosition", new THREE.BufferAttribute(nextPos, 3));
            geomRef.current.setAttribute("targetColor", new THREE.BufferAttribute(nextCol, 3));
            progressRef.current = 0.0;
          }
        }
      } catch (err) {
        console.error(err);
      }
    };

    if (dataMode !== "none") initData();
    return () => { active = false; };
  }, [dataMode, customData, imageUrl, particleCount, topologyTheme, activeSimsKey, objPath]);

  useFrame((state, delta) => {
    if (progressRef.current < 1.0) {
      progressRef.current += delta * 0.4;
      if (progressRef.current > 1.0) progressRef.current = 1.0;
    }

    if (materialRef.current) {
      materialRef.current.uniforms.uProgress.value = progressRef.current;
      materialRef.current.uniforms.uParticleCount.value = particleCount;
      materialRef.current.uniforms.uTime.value = state.clock.getElapsedTime();
      materialRef.current.uniforms.uDataMode.value = getModeUniform(dataMode);
    }

    if (pointsRef.current) {
      const elapsed = state.clock.getElapsedTime();
      if (dataMode === "scatter") {
        pointsRef.current.rotation.y = elapsed * 0.05;
        pointsRef.current.rotation.x = 0.2;
      } else if (dataMode === "globe") {
        pointsRef.current.rotation.y = elapsed * 0.08;
        pointsRef.current.rotation.x = 0.15;
      } else if (dataMode === "topology") {
        pointsRef.current.rotation.y = elapsed * 0.15;
        pointsRef.current.rotation.x = 0.05;
      } else {
        pointsRef.current.rotation.y = Math.sin(elapsed * 0.5) * 0.1;
        pointsRef.current.rotation.x = Math.cos(elapsed * 0.3) * 0.05;
      }
    }
  });

  const uniforms = useMemo(
    () => ({
      uProgress: { value: 1.0 },
      uParticleCount: { value: 100000.0 },
      uTime: { value: 0.0 },
      uDataMode: { value: 0.0 },
    }),
    [],
  );

  return (
    <points ref={pointsRef}>
      <bufferGeometry ref={geomRef} />
      <shaderMaterial
        ref={materialRef}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={dataMode === "graxity_system"}
        blending={dataMode === "graxity_system" ? THREE.NormalBlending : THREE.AdditiveBlending}
        vertexColors
      />
    </points>
  );
}
