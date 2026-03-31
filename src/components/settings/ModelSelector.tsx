"use client";

import { useState } from "react";
import { ChevronDown, X, Plus } from "lucide-react";
import { useSettings } from "./SettingsContext";
import type { ModelSpec } from "@/lib/credentials/types";

export default function ModelSelector() {
  const { settings, refreshSettings } = useSettings();
  const [isAddingFallback, setIsAddingFallback] = useState(false);

  if (!settings) return null;

  const configuredProviders = settings.providers.filter((p) => p.configured).map((p) => p.provider);
  const availableModels = settings.availableModels.filter((m) => configuredProviders.includes(m.provider));

  const handleSetPrimary = async (spec: string) => {
    await fetch("/api/settings/model", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ primary: spec }),
    });
    refreshSettings();
  };

  const handleAddFallback = async (spec: string) => {
    const newFallbacks = [...settings.model.fallbacks, spec];
    await fetch("/api/settings/model", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fallbacks: newFallbacks }),
    });
    setIsAddingFallback(false);
    refreshSettings();
  };

  const handleRemoveFallback = async (spec: string) => {
    const newFallbacks = settings.model.fallbacks.filter((f) => f !== spec);
    await fetch("/api/settings/model", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fallbacks: newFallbacks }),
    });
    refreshSettings();
  };

  const modelLabel = (spec: string): string => {
    const found = settings.availableModels.find((m) => `${m.provider}/${m.model}` === spec);
    return found ? found.displayName : spec;
  };

  return (
    <div style={{ marginTop: "16px" }}>
      <div className="section-title">Primary Model</div>
      <div style={{ position: "relative", marginBottom: "16px" }}>
        <select
          value={settings.model.primary || ""}
          onChange={(e) => handleSetPrimary(e.target.value)}
          className="settings-select"
        >
          <option value="">Auto-detect</option>
          {availableModels.map((m) => (
            <option key={`${m.provider}/${m.model}`} value={`${m.provider}/${m.model}`}>
              {m.displayName}
            </option>
          ))}
        </select>
        <ChevronDown size={14} style={{ position: "absolute", right: "12px", top: "50%", transform: "translateY(-50%)", pointerEvents: "none", color: "#a0aec0" }} />
      </div>

      <div className="section-title">Fallback Chain</div>
      {settings.model.fallbacks.length === 0 && !isAddingFallback && (
        <div style={{ fontSize: "0.8rem", color: "#64748b", marginBottom: "8px" }}>No fallbacks configured</div>
      )}
      {settings.model.fallbacks.map((spec, i) => (
        <div key={spec} className="fallback-item">
          <span style={{ fontSize: "0.8rem", color: "#a0aec0" }}>#{i + 1}</span>
          <span style={{ flex: 1, fontSize: "0.85rem" }}>{modelLabel(spec)}</span>
          <button onClick={() => handleRemoveFallback(spec)} className="settings-btn-sm">
            <X size={14} />
          </button>
        </div>
      ))}

      {isAddingFallback ? (
        <select
          autoFocus
          onChange={(e) => { if (e.target.value) handleAddFallback(e.target.value); }}
          onBlur={() => setIsAddingFallback(false)}
          className="settings-select"
        >
          <option value="">Select model...</option>
          {availableModels
            .filter((m) => !settings.model.fallbacks.includes(`${m.provider}/${m.model}`) && `${m.provider}/${m.model}` !== settings.model.primary)
            .map((m) => (
              <option key={`${m.provider}/${m.model}`} value={`${m.provider}/${m.model}`}>
                {m.displayName}
              </option>
            ))}
        </select>
      ) : (
        <button onClick={() => setIsAddingFallback(true)} className="settings-btn" style={{ width: "100%", marginTop: "8px", display: "flex", alignItems: "center", justifyContent: "center", gap: "6px" }}>
          <Plus size={14} /> Add Fallback
        </button>
      )}
    </div>
  );
}
