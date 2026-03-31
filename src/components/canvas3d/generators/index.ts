import type { DataPoint, VisualizationMode, GeneratorConfig } from "../types";
import { generateScatterData } from "./scatter";
import { generateTopologyData } from "./topology";
import { generateGlobeData } from "./globe";
import { generateImageData } from "./mascot";
import { generateSolarSystemData } from "./solarSystem";

export async function generateDataForMode(
  mode: VisualizationMode,
  config: GeneratorConfig,
): Promise<DataPoint[]> {
  try {
    switch (mode) {
      case "custom":
        if (config.customData && config.customData.length > 0) return config.customData;
        return [];
      case "scatter":
        return generateScatterData(config.particleCount);
      case "topology":
        return generateTopologyData(config.particleCount, config.topologyTheme, config.activeSims, config.objPath);
      case "globe":
        return generateGlobeData(config.particleCount);
      case "trioceros_mascot":
      case "image":
        return generateImageData(config.particleCount, mode, config.imageUrl);
      case "graxity_system":
        return generateSolarSystemData(config.particleCount);
      case "none":
        return [];
      default:
        return [];
    }
  } catch (err) {
    console.warn(`[Trioceros] Data generation failed for mode "${mode}", falling back to scatter:`, err);
    return generateScatterData(config.particleCount);
  }
}

export type { DataPoint } from "../types";
