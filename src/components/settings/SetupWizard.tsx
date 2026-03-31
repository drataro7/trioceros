"use client";

import { useState } from "react";
import { CheckCircle, Loader2, ChevronRight, Sparkles } from "lucide-react";
import { useSettings } from "./SettingsContext";
import type { SettingsResponse } from "@/lib/credentials/types";

type WizardStep = "provider" | "key" | "test" | "model" | "done";

const PROVIDER_OPTIONS = [
  { id: "anthropic" as const, name: "Anthropic (Claude)", desc: "Recommended" },
  { id: "openai" as const, name: "OpenAI (GPT)", desc: "Widely used" },
  { id: "google" as const, name: "Google (Gemini)", desc: "Free tier available" },
  { id: "openrouter" as const, name: "OpenRouter", desc: "Multi-model gateway" },
];

const KEY_URLS: Record<string, string> = {
  anthropic: "https://console.anthropic.com/settings/keys",
  openai: "https://platform.openai.com/api-keys",
  google: "https://aistudio.google.com/apikey",
  openrouter: "https://openrouter.ai/keys",
};

export default function SetupWizard() {
  const { settings, refreshSettings } = useSettings();
  const [step, setStep] = useState<WizardStep>("provider");
  const [selectedProvider, setSelectedProvider] = useState<string>("");
  const [apiKey, setApiKey] = useState("");
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ valid: boolean; error?: string } | null>(null);
  const [selectedModel, setSelectedModel] = useState("");

  const handleSelectProvider = (id: string) => {
    setSelectedProvider(id);
    setStep("key");
  };

  const handleSaveAndTest = async () => {
    if (!apiKey.trim()) return;
    setIsTesting(true);
    setTestResult(null);

    // Save key
    await fetch("/api/settings/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ provider: selectedProvider, apiKey }),
    });

    // Test key
    const res = await fetch("/api/settings/auth", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ provider: selectedProvider }),
    });
    const data = await res.json();
    setTestResult(data);
    setIsTesting(false);

    if (data.valid) {
      setStep("test");
    }
  };

  const handlePickModel = async () => {
    if (selectedModel) {
      await fetch("/api/settings/model", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ primary: selectedModel }),
      });
    }
    await refreshSettings();
    setStep("done");
  };

  const availableModels = settings?.availableModels.filter((m) => m.provider === selectedProvider) ?? [];

  return (
    <div className="wizard-overlay">
      <div className="wizard-container glass-panel">
        <div style={{ textAlign: "center", marginBottom: "24px" }}>
          <Sparkles size={32} color="#4facfe" style={{ marginBottom: "12px" }} />
          <h1 style={{ fontSize: "1.5rem", fontWeight: 800, margin: 0, background: "linear-gradient(135deg, #60a5fa, #c084fc)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
            Welcome to Trioceros-Viz
          </h1>
          <p style={{ color: "#a0aec0", fontSize: "0.85rem", marginTop: "8px" }}>
            Set up your AI provider to get started
          </p>
        </div>

        {/* Step 1: Choose Provider */}
        {step === "provider" && (
          <div>
            <div className="section-title">Choose your AI provider</div>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              {PROVIDER_OPTIONS.map((p) => (
                <button
                  key={p.id}
                  onClick={() => handleSelectProvider(p.id)}
                  className="wizard-option"
                >
                  <div>
                    <div style={{ fontWeight: 600 }}>{p.name}</div>
                    <div style={{ fontSize: "0.75rem", color: "#a0aec0" }}>{p.desc}</div>
                  </div>
                  <ChevronRight size={16} color="#64748b" />
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 2: Enter Key */}
        {step === "key" && (
          <div>
            <div className="section-title">Enter your API key</div>
            <p style={{ fontSize: "0.8rem", color: "#a0aec0", marginBottom: "12px" }}>
              Get your key from{" "}
              <a href={KEY_URLS[selectedProvider]} target="_blank" rel="noopener noreferrer" style={{ color: "#60a5fa", textDecoration: "underline" }}>
                {KEY_URLS[selectedProvider]?.replace("https://", "")}
              </a>
            </p>
            <input
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="Paste your API key here..."
              autoFocus
              onKeyDown={(e) => { if (e.key === "Enter") handleSaveAndTest(); }}
              style={{
                width: "100%", padding: "12px 16px", background: "rgba(0,0,0,0.4)",
                border: "1px solid rgba(255,255,255,0.15)", borderRadius: "10px",
                color: "#fff", fontSize: "0.9rem", outline: "none", marginBottom: "16px",
              }}
            />
            <div style={{ display: "flex", gap: "8px" }}>
              <button onClick={() => setStep("provider")} className="settings-btn-ghost" style={{ flex: 1 }}>
                Back
              </button>
              <button onClick={handleSaveAndTest} className="settings-btn-primary" style={{ flex: 2 }} disabled={!apiKey.trim() || isTesting}>
                {isTesting ? <><Loader2 size={14} className="pulse-anim" /> Verifying...</> : "Save & Verify"}
              </button>
            </div>
            {testResult && !testResult.valid && (
              <div style={{ marginTop: "12px", fontSize: "0.8rem", color: "#fc8181" }}>
                {testResult.error || "Invalid API key. Please check and try again."}
              </div>
            )}
          </div>
        )}

        {/* Step 3: Test Success */}
        {step === "test" && (
          <div style={{ textAlign: "center" }}>
            <CheckCircle size={48} color="#68d391" style={{ marginBottom: "16px" }} />
            <h2 style={{ fontSize: "1.2rem", fontWeight: 700, marginBottom: "8px" }}>Authentication Successful!</h2>
            <p style={{ color: "#a0aec0", fontSize: "0.85rem", marginBottom: "24px" }}>
              Your API key has been encrypted and stored securely.
            </p>
            <button onClick={() => setStep("model")} className="settings-btn-primary" style={{ width: "100%" }}>
              Choose Model <ChevronRight size={14} style={{ marginLeft: "4px" }} />
            </button>
          </div>
        )}

        {/* Step 4: Select Model */}
        {step === "model" && (
          <div>
            <div className="section-title">Select your preferred model</div>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginBottom: "16px" }}>
              {availableModels.map((m) => (
                <button
                  key={`${m.provider}/${m.model}`}
                  onClick={() => setSelectedModel(`${m.provider}/${m.model}`)}
                  className={`wizard-option ${selectedModel === `${m.provider}/${m.model}` ? "active" : ""}`}
                >
                  <span style={{ fontWeight: 600 }}>{m.displayName}</span>
                  {selectedModel === `${m.provider}/${m.model}` && <CheckCircle size={16} color="#68d391" />}
                </button>
              ))}
            </div>
            <button onClick={handlePickModel} className="settings-btn-primary" style={{ width: "100%" }}>
              {selectedModel ? "Start Using Trioceros-Viz" : "Skip (Auto-detect)"}
            </button>
          </div>
        )}

        {/* Step 5: Done */}
        {step === "done" && (
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: "3rem", marginBottom: "16px" }}>🎉</div>
            <h2 style={{ fontSize: "1.2rem", fontWeight: 700, marginBottom: "8px" }}>You&apos;re all set!</h2>
            <p style={{ color: "#a0aec0", fontSize: "0.85rem" }}>
              Start chatting with the AI to control your 3D visualizations.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
