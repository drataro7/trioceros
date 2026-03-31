export type DataPoint = {
  x: number;
  y: number;
  z: number;
  value: number;
  color_r?: number;
  color_g?: number;
  color_b?: number;
};

export type VisualizationMode =
  | "scatter"
  | "trioceros_mascot"
  | "graxity_system"
  | "globe"
  | "topology"
  | "custom"
  | "image"
  | "none";

export type TopologyTheme = "cyberpunk" | "matrix" | "gold" | "ghost";

export interface GeneratorConfig {
  particleCount: number;
  topologyTheme: TopologyTheme;
  activeSims: string[];
  imageUrl?: string | null;
  customData?: DataPoint[] | null;
  objPath?: string;
}

export type TriocerosCommand = {
  action: "change_theme";
  theme: TopologyTheme;
} | {
  action: "toggle_sim";
  sim: string;
};
