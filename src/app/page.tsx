"use client";
import "./globals.css";
import Canvas3DComponent from "../components/Canvas3DComponent";
import type { DataPoint } from "../components/Canvas3DComponent";
import { useState, useEffect, useRef } from "react";
import { useChat } from "@ai-sdk/react";
import type { UIMessage } from "ai";
import AIParticleButton from "../components/AIParticleButton";
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import TextareaAutosize from 'react-textarea-autosize';
import { Send, User, Sparkles, X, Menu, Settings } from 'lucide-react';
import { useSettings } from "../components/settings/SettingsContext";
import SetupWizard from "../components/settings/SetupWizard";
import SettingsPanel from "../components/settings/SettingsPanel";

type VisualizationMode = "scatter" | "trioceros_mascot" | "graxity_system" | "globe" | "topology" | "custom" | "image" | "none";

export default function Home() {
  const { settings, isLoading: settingsLoading } = useSettings();
  const [mode, setMode] = useState<VisualizationMode>("trioceros_mascot");
  const [customData, setCustomData] = useState<DataPoint[] | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [particleCount, setParticleCount] = useState<number>(100000);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Poll for pushed data from external AI Agents
  useEffect(() => {
    let lastUpdate = 0;
    const interval = setInterval(async () => {
      try {
        const url = `/api/push-data?t=${Date.now()}`;
        const res = await fetch(url, { cache: 'no-store' });
        if (res.ok) {
          const json = await res.json();
          if (json.data && json.updatedAt > lastUpdate) {
            lastUpdate = json.updatedAt;
            setCustomData(json.data);
            setMode("custom");
          }
        }
      } catch {
        // ignore polling errors
      }
    }, 1500);
    return () => clearInterval(interval);
  }, []);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };
  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();

    let file: File | null = null;
    if (e.dataTransfer.items && e.dataTransfer.items.length > 0) {
      const item = e.dataTransfer.items[0];
      if (item.kind === 'file') file = item.getAsFile();
    } else if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      file = e.dataTransfer.files[0];
    }

    if (file && file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setImageUrl(event.target.result as string);
          setMode("image");
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Vercel AI SDK v6 Chat integration
  const { messages, sendMessage, addToolResult, status } = useChat({
    onToolCall({ toolCall }) {
      const input = toolCall.input as Record<string, unknown>;
      let result: Record<string, unknown> = { success: true };

      if (toolCall.toolName === 'setMode') {
        setMode(input.mode as VisualizationMode);
        setCustomData(null);
        result = { success: true, mode: input.mode };
      } else if (toolCall.toolName === 'changeTheme') {
        setMode('topology');
        if ((window as any).trioceros) {
          (window as any).trioceros.dispatch({ action: 'change_theme', theme: input.theme });
        }
        result = { success: true, theme: input.theme };
      } else if (toolCall.toolName === 'setParticleCount') {
        setParticleCount(input.count as number);
        result = { success: true, count: input.count };
      }
      // generateCustomShape is server-executed, no client handling needed

      // Return tool result so AI can continue the conversation
      addToolResult({ toolCallId: toolCall.toolCallId, tool: toolCall.toolName, output: result });
    }
  });

  const isLoading = status === 'submitted' || status === 'streaming';

  // Watch for server-executed generateCustomShape tool results in messages
  useEffect(() => {
    if (messages.length === 0) return;
    const lastMsg = messages[messages.length - 1];
    if (lastMsg.role !== 'assistant') return;
    for (const part of lastMsg.parts) {
      if (part.type === 'tool-generateCustomShape' || (part.type === 'dynamic-tool' && 'toolName' in part && part.toolName === 'generateCustomShape')) {
        const p = part as { state?: string; output?: { data?: DataPoint[] } };
        if (p.state === 'output-available' && p.output?.data) {
          setCustomData(p.output.data);
          setMode('custom');
        }
      }
    }
  }, [messages]);

  const handleSubmitMessage = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || isLoading) return;
    sendMessage({ text: input });
    setInput('');
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      if (e.nativeEvent.isComposing) return;
      e.preventDefault();
      handleSubmitMessage();
    }
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Helper: extract text from UIMessage parts
  const getMessageText = (m: UIMessage): string => {
    return m.parts
      .filter((p): p is { type: 'text'; text: string } => p.type === 'text')
      .map(p => p.text)
      .join('');
  };

  // Helper: extract tool invocations from UIMessage parts
  const getToolParts = (m: UIMessage) => {
    return m.parts.filter(p => p.type.startsWith('tool-') || p.type === 'dynamic-tool');
  };

  return (
    <div
      className="layout-container"
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      {/* 3D Canvas Layer */}
      <Canvas3DComponent dataMode={mode} customData={customData} imageUrl={imageUrl} particleCount={particleCount} />

      {/* Floating Toggle: Dashboard */}
      {!isSidebarOpen && (
        <button
          onClick={() => setIsSidebarOpen(true)}
          style={{ position: 'absolute', top: '20px', left: '20px', zIndex: 20, background: 'rgba(0,0,0,0.5)', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '12px', padding: '12px', cursor: 'pointer', color: '#fff', backdropFilter: 'blur(8px)', transition: 'all 0.2s', boxShadow: '0 8px 16px rgba(0,0,0,0.4)' }}
          onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}
          onMouseLeave={(e) => e.currentTarget.style.background = 'rgba(0,0,0,0.5)'}
        >
          <Menu size={24} />
        </button>
      )}

      {/* Premium Dashboard UI Layer */}
      <div className="sidebar glass-panel" style={{ display: isSidebarOpen ? 'flex' : 'none', flexDirection: 'column', maxHeight: 'calc(100vh - 40px)', overflow: 'hidden' }}>

        {/* Header Section */}
        <div style={{ flex: 'none' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
            <h1 style={{ margin: 0, fontSize: '1.8rem', fontWeight: '900', letterSpacing: '-0.02em', background: 'linear-gradient(135deg, #fff 0%, #a0aec0 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              Trioceros-Viz Dashboard
            </h1>
            <div style={{ display: 'flex', gap: '4px' }}>
              <button onClick={() => setShowSettings(!showSettings)} style={{ background: showSettings ? 'rgba(255,255,255,0.1)' : 'transparent', border: 'none', color: '#a0aec0', cursor: 'pointer', padding: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '50%', transition: 'all 0.2s' }} onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'} onMouseLeave={(e) => { if (!showSettings) e.currentTarget.style.background = 'transparent'; }}>
                <Settings size={18} />
              </button>
              <button onClick={() => setIsSidebarOpen(false)} style={{ background: 'transparent', border: 'none', color: '#a0aec0', cursor: 'pointer', padding: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '50%', transition: 'all 0.2s' }} onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'} onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}>
                <X size={20} />
              </button>
            </div>
          </div>
          <p style={{ color: '#a0aec0', fontSize: '0.85rem', marginBottom: '24px', lineHeight: '1.4' }}>
            AI-Powered Universal Data Visualization Hub.<br/>
            Engineered with Next.js, Three.js & Rust/WASM WebGL Core.
          </p>

          {/* Settings Panel (toggleable) */}
          {showSettings && (
            <SettingsPanel onClose={() => setShowSettings(false)} />
          )}

          {/* Visualization Modes (hidden when settings open) */}
          {!showSettings && <>
          <div className="section-title">Hologram Modes</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '24px' }}>
            <button className={mode === "topology" ? "btn active" : "btn"} style={{ flex: '1 1 calc(50% - 4px)', padding: '8px 4px', fontSize: '0.8rem' }} onClick={() => {setMode("topology"); setImageUrl(null);}}>
              Cyber Topology
            </button>
            <button className={mode === "globe" ? "btn active" : "btn"} style={{ flex: '1 1 calc(50% - 4px)', padding: '8px 4px', fontSize: '0.8rem' }} onClick={() => {setMode("globe"); setImageUrl(null);}}>
              Geo Globe
            </button>
            <button className={mode === "graxity_system" ? "btn active" : "btn"} style={{ flex: '1 1 calc(50% - 4px)', padding: '8px 4px', fontSize: '0.8rem' }} onClick={() => {setMode("graxity_system"); setImageUrl(null);}}>
              Solar System
            </button>
            <button className={mode === "trioceros_mascot" ? "btn active" : "btn"} style={{ flex: '1 1 calc(50% - 4px)', padding: '8px 4px', fontSize: '0.8rem' }} onClick={() => {setMode("trioceros_mascot"); setImageUrl(null);}}>
              Trioceros Mascot
            </button>
          </div>

          {/* System Telemetry & Controls */}
          <div className="section-title">System Telemetry & Controls</div>
          <div className="status-box">
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
              <span style={{ color: '#4facfe', fontWeight: 'bold' }}>ENGINE:</span>
              <span style={{ color: '#68d391' }}>ONLINE</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
              <span style={{ color: '#4facfe', fontWeight: 'bold' }}>RENDERER:</span>
              <span style={{ color: '#fff' }}>WEBGL (WASM)</span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
              <span style={{ color: '#4facfe', fontWeight: 'bold' }}>POINTS:</span>
              <span style={{ color: '#fff' }}>{particleCount.toLocaleString()} PTS</span>
            </div>
            <input
              type="range"
              min="10000"
              max="1000000"
              step="10000"
              value={particleCount}
              onChange={(e) => setParticleCount(Number(e.target.value))}
              style={{ width: '100%', cursor: 'pointer', accentColor: '#4facfe' }}
            />
          </div>
          </>}
        </div>
      </div>

      {/* Setup Wizard (shown when no AI provider configured) */}
      {!settingsLoading && settings && !settings.configured && !showSettings && <SetupWizard />}

      {/* RIGHT PANEL: AI Chat Interface */}
      {!isChatOpen && (
        <AIParticleButton onClick={() => setIsChatOpen(true)} />
      )}

      <div className="chat-panel glass-panel" style={{
        position: 'absolute', right: '20px', top: '20px', bottom: '20px', width: '450px',
        display: isChatOpen ? 'flex' : 'none', flexDirection: 'column', zIndex: 10, overflow: 'hidden', padding: '0',
        boxShadow: '0 30px 60px rgba(0, 0, 0, 0.6), inset 0 1px 0 rgba(255, 255, 255, 0.1)'
      }}>
        {/* Header */}
        <div style={{ padding: '20px 24px', borderBottom: '1px solid rgba(255,255,255,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'rgba(0,0,0,0.2)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <Sparkles size={20} color="#4facfe" />
            <h2 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 700, background: 'linear-gradient(135deg, #60a5fa, #c084fc)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Agent Console</h2>
          </div>
          <button onClick={() => setIsChatOpen(false)} style={{ background: 'transparent', border: 'none', color: '#a0aec0', cursor: 'pointer', padding: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '50%', transition: 'all 0.2s' }} onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'} onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}>
            <X size={20} />
          </button>
        </div>

        {/* Message Area */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {messages.length === 0 ? (
            <div style={{ margin: 'auto', textAlign: 'center', color: '#64748b' }}>
              <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '16px', opacity: 0.5 }}><Sparkles size={32} /></div>
              <p style={{ margin: 0 }}>Type a message to control the engine.</p>
              <p style={{ fontSize: '0.8rem', marginTop: '8px' }}>(e.g. "Change to Matrix theme")</p>
            </div>
          ) : messages.map((m) => (
            <div key={m.id} style={{ display: 'flex', gap: '12px', flexDirection: m.role === 'user' ? 'row-reverse' : 'row' }}>

              {/* Avatar */}
              <div style={{
                width: '32px', height: '32px', borderRadius: '50%', flexShrink: 0,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: m.role === 'user' ? 'linear-gradient(135deg, #3b82f6, #60a5fa)' : 'rgba(255,255,255,0.1)',
                border: m.role === 'user' ? 'none' : '1px solid rgba(255,255,255,0.2)'
              }}>
                {m.role === 'user' ? <User size={16} color="#fff" /> : <Sparkles size={16} color="#a0aec0" />}
              </div>

              {/* Bubble */}
              <div style={{
                maxWidth: '80%', padding: '12px 16px', borderRadius: '12px',
                background: m.role === 'user' ? 'rgba(59, 130, 246, 0.2)' : 'rgba(0, 0, 0, 0.3)',
                border: m.role === 'user' ? '1px solid rgba(59, 130, 246, 0.4)' : '1px solid rgba(255, 255, 255, 0.05)',
                color: '#e2e8f0', fontSize: '0.95rem', lineHeight: '1.5',
                borderTopRightRadius: m.role === 'user' ? '2px' : '12px',
                borderTopLeftRadius: m.role === 'user' ? '12px' : '2px',
              }}>
                {getToolParts(m).map((t, i) => (
                  <div key={i} style={{ fontSize: '0.8rem', color: '#60a5fa', marginBottom: '8px', borderLeft: '2px solid #60a5fa', paddingLeft: '8px' }}>
                    [Executed: {'toolName' in t ? t.toolName : t.type.replace('tool-', '')}]
                  </div>
                ))}
                <div className="markdown-body">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>{getMessageText(m)}</ReactMarkdown>
                </div>
              </div>

            </div>
          ))}
          {isLoading && (
            <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
              <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Sparkles size={16} color="#a0aec0" className="pulse-anim" />
              </div>
              <div style={{ color: '#64748b', fontSize: '0.85rem', fontStyle: 'italic' }}>Thinking...</div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div style={{ padding: '20px', borderTop: '1px solid rgba(255,255,255,0.08)', background: 'rgba(0,0,0,0.25)' }}>
          <form onSubmit={handleSubmitMessage} style={{ position: 'relative', display: 'flex', alignItems: 'flex-end', background: 'rgba(0,0,0,0.5)', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.15)', padding: '4px' }}>
            <TextareaAutosize
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask AI or hit Enter..."
              minRows={1}
              maxRows={6}
              style={{
                flex: 1, padding: '12px 16px', background: 'transparent', border: 'none', color: '#fff',
                outline: 'none', fontSize: '0.95rem', resize: 'none', lineHeight: '1.5'
              }}
            />
            <button
              type="submit"
              style={{
                background: input.trim() ? '#3b82f6' : 'rgba(255,255,255,0.1)',
                border: 'none', borderRadius: '12px', width: '36px', height: '36px',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                cursor: 'pointer',
                margin: '8px', flexShrink: 0, transition: 'all 0.2s'
              }}
            >
              <Send size={16} color={input.trim() ? '#fff' : '#64748b'} />
            </button>
          </form>
          <div style={{ textAlign: 'center', marginTop: '8px', fontSize: '0.7rem', color: '#475569' }}>
            AI may make mistakes. Check important info.
          </div>
        </div>
      </div>
    </div>
  );
}
