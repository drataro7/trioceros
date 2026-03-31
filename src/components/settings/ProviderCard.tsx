"use client";

import { useState } from "react";
import { CheckCircle, XCircle, Circle, Loader2, Trash2, FlaskConical } from "lucide-react";
import type { AuthStatus } from "@/lib/credentials/types";

interface ProviderCardProps {
  provider: AuthStatus;
  onKeyAdded: () => void;
}

export default function ProviderCard({ provider, onKeyAdded }: ProviderCardProps) {
  const [apiKey, setApiKey] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [testResult, setTestResult] = useState<{ valid: boolean; error?: string } | null>(null);

  const handleSave = async () => {
    if (!apiKey.trim()) return;
    setIsSaving(true);
    try {
      const res = await fetch("/api/settings/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ provider: provider.provider, apiKey }),
      });
      if (res.ok) {
        setApiKey("");
        setIsEditing(false);
        setTestResult(null);
        onKeyAdded();
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleTest = async () => {
    setIsTesting(true);
    setTestResult(null);
    try {
      const res = await fetch("/api/settings/auth", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ provider: provider.provider, apiKey: apiKey || undefined }),
      });
      const data = await res.json();
      setTestResult(data);
    } catch {
      setTestResult({ valid: false, error: "Connection failed" });
    } finally {
      setIsTesting(false);
    }
  };

  const handleRemove = async () => {
    const res = await fetch(`/api/settings/auth/${provider.provider}`, { method: "DELETE" });
    if (res.ok) {
      setTestResult(null);
      onKeyAdded();
    }
  };

  const StatusIcon = provider.configured
    ? CheckCircle
    : Circle;
  const statusColor = provider.configured ? "#68d391" : "#64748b";

  return (
    <div className="provider-card">
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "8px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <StatusIcon size={16} color={statusColor} />
          <span style={{ fontWeight: 600, fontSize: "0.9rem" }}>{provider.name}</span>
        </div>
        <div style={{ display: "flex", gap: "4px" }}>
          {provider.configured && provider.source === "store" && (
            <button onClick={handleRemove} className="settings-btn-sm" title="Remove key">
              <Trash2 size={14} />
            </button>
          )}
          {provider.configured && (
            <button onClick={handleTest} className="settings-btn-sm" title="Test key" disabled={isTesting}>
              {isTesting ? <Loader2 size={14} className="pulse-anim" /> : <FlaskConical size={14} />}
            </button>
          )}
        </div>
      </div>

      {provider.configured && (
        <div style={{ fontSize: "0.75rem", color: "#68d391", marginBottom: "4px" }}>
          Configured ({provider.source === "env" ? "environment variable" : "credential store"})
        </div>
      )}

      {!provider.configured && !isEditing && provider.requiresKey && (
        <button onClick={() => setIsEditing(true)} className="settings-btn" style={{ width: "100%", marginTop: "4px" }}>
          Add API Key
        </button>
      )}

      {!provider.requiresKey && (
        <div style={{ fontSize: "0.75rem", color: "#a0aec0" }}>No key required (local)</div>
      )}

      {isEditing && (
        <div style={{ marginTop: "8px" }}>
          <input
            type="password"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder="Paste your API key..."
            style={{
              width: "100%", padding: "8px 12px", background: "rgba(0,0,0,0.4)",
              border: "1px solid rgba(255,255,255,0.15)", borderRadius: "8px",
              color: "#fff", fontSize: "0.85rem", outline: "none", marginBottom: "8px",
            }}
          />
          <div style={{ display: "flex", gap: "8px" }}>
            <button onClick={handleSave} className="settings-btn" disabled={isSaving || !apiKey.trim()}>
              {isSaving ? "Saving..." : "Save"}
            </button>
            <button onClick={handleTest} className="settings-btn" disabled={isTesting || !apiKey.trim()}>
              {isTesting ? "Testing..." : "Test"}
            </button>
            <button onClick={() => { setIsEditing(false); setApiKey(""); setTestResult(null); }} className="settings-btn-ghost">
              Cancel
            </button>
          </div>
        </div>
      )}

      {testResult && (
        <div style={{ marginTop: "8px", fontSize: "0.8rem", display: "flex", alignItems: "center", gap: "6px" }}>
          {testResult.valid ? (
            <><CheckCircle size={14} color="#68d391" /> <span style={{ color: "#68d391" }}>Valid</span></>
          ) : (
            <><XCircle size={14} color="#fc8181" /> <span style={{ color: "#fc8181" }}>{testResult.error || "Invalid key"}</span></>
          )}
        </div>
      )}
    </div>
  );
}
