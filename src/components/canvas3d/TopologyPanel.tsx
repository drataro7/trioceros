"use client";

import type { TopologyTheme } from "./types";

interface ObjFile {
  name: string;
  path: string;
}

interface TopologyPanelProps {
  topologyTheme: TopologyTheme;
  setTopologyTheme: (theme: TopologyTheme) => void;
  activeSims: string[];
  toggleSim: (sim: string) => void;
  objFiles: ObjFile[];
  selectedObj: string;
  onSelectObj: (path: string) => void;
}

const THEMES = [
  { id: "cyberpunk" as const, label: "🌆 Cyberpunk" },
  { id: "matrix" as const, label: "🟢 Matrix Rain" },
  { id: "gold" as const, label: "🥇 Gold Arch" },
  { id: "ghost" as const, label: "👻 Ghost Scan" },
];

const SIMS = [
  { id: "datacenter", label: "🏗️ Add AI Datacenter (Tower)" },
  { id: "heatmap", label: "📍 Traffic Heatmap (Disaster)" },
  { id: "air_traffic", label: "🚁 Drone Air Routes" },
];

export default function TopologyPanel({
  topologyTheme,
  setTopologyTheme,
  activeSims,
  toggleSim,
  objFiles,
  selectedObj,
  onSelectObj,
}: TopologyPanelProps) {
  return (
    <div className="absolute top-4 right-4 bg-gray-900/60 backdrop-blur-md border border-white/20 p-4 rounded-xl text-white flex flex-col gap-4 w-72 shadow-2xl z-50">
      {/* OBJ Model Selector */}
      {objFiles.length > 1 && (
        <div>
          <div className="text-xs font-bold tracking-widest text-gray-400 mb-2 uppercase flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            3D Model
          </div>
          <select
            value={selectedObj}
            onChange={(e) => onSelectObj(e.target.value)}
            className="w-full text-xs py-2 px-3 rounded-lg bg-white/5 border border-white/10 text-white outline-none appearance-none cursor-pointer"
          >
            {objFiles.map((f) => (
              <option key={f.path} value={f.path} style={{ background: "#1a1a2e" }}>
                {f.name}
              </option>
            ))}
          </select>
        </div>
      )}

      <div>
        <div className="text-xs font-bold tracking-widest text-gray-400 mb-2 uppercase flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
          Render Themes
        </div>
        <div className="grid grid-cols-2 gap-2">
          {THEMES.map((t) => (
            <button
              key={t.id}
              onClick={() => setTopologyTheme(t.id)}
              className={`text-xs py-1.5 px-2 rounded-lg transition-all border ${
                topologyTheme === t.id
                  ? "bg-cyan-500/20 border-cyan-400 text-cyan-300 shadow-[0_0_10px_rgba(34,211,238,0.2)]"
                  : "bg-white/5 border-white/10 hover:bg-white/10"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <div className="text-xs font-bold tracking-widest text-gray-400 mb-2 uppercase flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-pink-500 shadow-[0_0_5px_#ec4899]" />
          AI Agent Simulators
        </div>
        <div className="flex flex-col gap-2">
          {SIMS.map((sim) => (
            <button
              key={sim.id}
              onClick={() => toggleSim(sim.id)}
              className={`text-xs text-left py-2 px-3 rounded-lg transition-all border ${
                activeSims.includes(sim.id)
                  ? "bg-pink-500/20 border-pink-400 text-pink-300 shadow-[0_0_10px_rgba(236,72,153,0.3)]"
                  : "bg-white/5 border-white/10 hover:bg-white/10"
              }`}
            >
              {sim.label}
            </button>
          ))}
        </div>
      </div>
      <div className="text-[10px] text-gray-500 mt-2 text-center italic border-t border-white/10 pt-2">
        Drop .obj files in public/obj/ to add models
      </div>
    </div>
  );
}
