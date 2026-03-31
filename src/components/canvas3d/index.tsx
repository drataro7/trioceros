"use client";

import { useEffect, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Stars } from "@react-three/drei";
import ParticleScene from "./ParticleScene";
import TopologyPanel from "./TopologyPanel";
import type { VisualizationMode, TopologyTheme, DataPoint, TriocerosCommand } from "./types";

// Re-export types for backward compatibility
export type { DataPoint, VisualizationMode } from "./types";

interface ObjFile {
  name: string;
  path: string;
}

interface Canvas3DComponentProps {
  dataMode: VisualizationMode;
  customData?: DataPoint[] | null;
  imageUrl?: string | null;
  particleCount?: number;
}

export default function Canvas3DComponent({
  dataMode,
  customData,
  imageUrl,
  particleCount,
}: Canvas3DComponentProps) {
  const [topologyTheme, setTopologyTheme] = useState<TopologyTheme>("cyberpunk");
  const [activeSims, setActiveSims] = useState<string[]>([]);
  const [objFiles, setObjFiles] = useState<ObjFile[]>([]);
  const [selectedObj, setSelectedObj] = useState<string | undefined>(undefined);

  // Fetch available OBJ files
  useEffect(() => {
    fetch("/api/obj-list")
      .then((res) => res.json())
      .then((data) => {
        if (data.files?.length > 0) {
          setObjFiles(data.files);
          setSelectedObj(data.files[0].path);
        }
      })
      .catch(() => {});
  }, []);

  // External agent hook via window.trioceros.dispatch
  useEffect(() => {
    (window as any).trioceros = {
      dispatch: (cmd: TriocerosCommand) => {
        console.log("[Trioceros Agent Hook] Command Received:", cmd);
        if (cmd.action === "change_theme" && "theme" in cmd) {
          setTopologyTheme(cmd.theme);
        }
        if (cmd.action === "toggle_sim" && "sim" in cmd) {
          setActiveSims((prev) =>
            prev.includes(cmd.sim) ? prev.filter((s) => s !== cmd.sim) : [...prev, cmd.sim]
          );
        }
      },
    };
  }, []);

  const toggleSim = (sim: string) => {
    setActiveSims((prev) =>
      prev.includes(sim) ? prev.filter((s) => s !== sim) : [...prev, sim]
    );
  };

  return (
    <div className="canvas-container relative w-full h-full">
      <Canvas camera={{ position: [0, 0, 150], fov: 60 }}>
        <color attach="background" args={["#0a0f1c"]} />
        <ambientLight intensity={0.5} />
        <OrbitControls enableDamping dampingFactor={0.05} />
        <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
        <ParticleScene
          dataMode={dataMode}
          customData={customData}
          imageUrl={imageUrl}
          particleCount={particleCount}
          topologyTheme={topologyTheme}
          activeSims={activeSims}
          objPath={selectedObj}
        />
      </Canvas>

      {dataMode === "topology" && (
        <TopologyPanel
          topologyTheme={topologyTheme}
          setTopologyTheme={setTopologyTheme}
          activeSims={activeSims}
          toggleSim={toggleSim}
          objFiles={objFiles}
          selectedObj={selectedObj ?? ""}
          onSelectObj={setSelectedObj}
        />
      )}
    </div>
  );
}
