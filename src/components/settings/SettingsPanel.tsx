"use client";

import { useSettings } from "./SettingsContext";
import ProviderCard from "./ProviderCard";
import ModelSelector from "./ModelSelector";
import { Loader2, ArrowLeft } from "lucide-react";

interface SettingsPanelProps {
  onClose: () => void;
}

export default function SettingsPanel({ onClose }: SettingsPanelProps) {
  const { settings, isLoading, refreshSettings } = useSettings();

  if (isLoading || !settings) {
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", padding: "40px" }}>
        <Loader2 size={24} className="pulse-anim" color="#4facfe" />
      </div>
    );
  }

  return (
    <div style={{ flex: "none" }}>
      <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "20px" }}>
        <button onClick={onClose} className="settings-btn-sm">
          <ArrowLeft size={16} />
        </button>
        <h2 style={{ margin: 0, fontSize: "1.2rem", fontWeight: 700, background: "linear-gradient(135deg, #60a5fa, #c084fc)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
          AI Provider Settings
        </h2>
      </div>

      <div className="section-title">Providers</div>
      <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginBottom: "16px" }}>
        {settings.providers
          .filter((p) => p.requiresKey)
          .map((p) => (
            <ProviderCard key={p.provider} provider={p} onKeyAdded={refreshSettings} />
          ))}
      </div>

      <ModelSelector />
    </div>
  );
}
