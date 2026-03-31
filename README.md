<div align="center">
  <img src="./public/trioceros_mascot.png" alt="Trioceros-Viz" width="280"/>
  <h1>Trioceros-Viz</h1>
  <p><strong>AI-Powered Universal 3D Data Visualization Engine</strong></p>
  <p>
    <a href="#quick-start">Quick Start</a> &bull;
    <a href="#features">Features</a> &bull;
    <a href="#architecture">Architecture</a> &bull;
    <a href="#ai-chat-commands">AI Chat</a> &bull;
    <a href="#cli">CLI</a> &bull;
    <a href="#contributing">Contributing</a>
  </p>
  <p>
    <img alt="License" src="https://img.shields.io/badge/license-MIT-blue.svg"/>
    <img alt="Next.js" src="https://img.shields.io/badge/Next.js-16-black"/>
    <img alt="Rust" src="https://img.shields.io/badge/Rust-WASM-orange"/>
    <img alt="Three.js" src="https://img.shields.io/badge/Three.js-WebGL-green"/>
  </p>
</div>

<div align="center">
  <img src="./public/demo.gif" alt="Trioceros-Viz Demo" width="800"/>
</div>

---

## What is Trioceros-Viz?

Trioceros-Viz is a **real-time 3D particle visualization engine** that you control through natural language. Type a message in the AI chat, and watch 100,000+ particles morph into globes, solar systems, city topologies, and custom shapes — all rendered in WebGL with custom GLSL shaders.

Built with **Next.js 16**, **Three.js** (React Three Fiber), and a **Rust/WebAssembly** data processing core.

## Features

- **5 Built-in Visualization Modes** — Trioceros Mascot, Geo Globe, Solar System, Cyber Topology, Spiral Galaxy
- **AI Chat Control** — Talk to the engine: "Show the solar system", "Change to Matrix theme", "Set particles to 1 million"
- **Particle Morphing** — Seamless transitions between modes with scatter-and-reassemble animations
- **Custom GLSL Shaders** — Per-mode effects: breathing animation, Kepler orbits, cyberpunk data flow
- **Cyber Topology** — Load `.obj` 3D city models with theme switching (Cyberpunk, Matrix, Gold, Ghost)
- **Hot-Swappable OBJ Models** — Drop `.obj` files into `public/obj/` and select them from the Topology panel. No code changes needed.
- **AI Agent Simulators** — Overlay datacenter towers, traffic heatmaps, and drone routes on topology
- **Image-to-Particles** — Drag & drop any image to convert it into a 3D particle cloud
- **Custom Shape Generation** — Ask the AI to create owls, pyramids, or anything (experimental, alpha)
- **Multi-Provider AI** — Bring your own key: OpenAI, Anthropic, Google, OpenRouter, or local Ollama
- **Encrypted Credential Store** — API keys stored in `~/.trioceros/credentials.json` with AES-256-GCM
- **Model Fallback Chain** — Auto-failover on rate limits (429) or service outages (503)
- **Rust/WASM Core** — Data parsing and geometry generation at near-native speed
- **10K to 1M Particles** — Adjustable density via slider or AI command

## Quick Start

### Prerequisites

- **Node.js 18+**
- An API key from [OpenAI](https://platform.openai.com/api-keys), [Anthropic](https://console.anthropic.com/settings/keys), [Google AI](https://aistudio.google.com/apikey), or [OpenRouter](https://openrouter.ai/keys)

### Installation

```bash
git clone https://github.com/YOUR_ORG/trioceros-viz.git
cd trioceros-viz
npm install
```

### Setup AI Provider

**Option A: Interactive CLI (recommended)**
```bash
npx trioceros auth setup
```

**Option B: Settings UI**
```bash
npm run dev
# Open http://localhost:3000 → Click the ⚙️ gear icon → Add API Key
```

### Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    Next.js 16 App Router                 │
├──────────────┬──────────────┬───────────────────────────┤
│  AI Chat UI  │  Settings UI │  3D Canvas (R3F + WebGL)  │
│  (useChat)   │  (Wizard)    │  (Custom GLSL Shaders)    │
├──────────────┴──────────────┴───────────────────────────┤
│                    API Routes                            │
│  /api/chat (streaming + tool calls + model fallback)     │
│  /api/settings (credential store + config management)    │
│  /api/push-data (external agent data ingestion)          │
├─────────────────────────────────────────────────────────┤
│  Credential Store          │  AI Model Resolver          │
│  AES-256-GCM encryption   │  Provider factory + chain    │
├─────────────────────────────────────────────────────────┤
│              Rust / WebAssembly Data Engine               │
│  DataParser → GeometryBuilder → Float32Array → GPU       │
└─────────────────────────────────────────────────────────┘
```

## AI Chat Commands

Talk to the AI in natural language. Examples:

| Command | Action |
|---------|--------|
| "Show the mascot" | Switch to Trioceros Mascot mode |
| "Show the solar system" | Switch to Solar System with Kepler orbits |
| "Make it cyberpunk" | Change topology theme to Cyberpunk |
| "Matrix style" | Change topology theme to Matrix Rain |
| "Set particles to 500,000" | Adjust particle density |
| "Create an owl" | Generate custom 3D shape (experimental) |

The AI can also answer questions about the visualization and suggest what to try next.

## CLI

Trioceros-Viz includes a CLI for managing AI provider credentials and model configuration.

```bash
# Setup (interactive wizard)
npx trioceros auth setup

# Manage credentials
npx trioceros auth list           # Show all providers & auth status
npx trioceros auth add anthropic  # Add a specific provider key
npx trioceros auth test           # Test all stored keys
npx trioceros auth remove openai  # Remove a key

# Model configuration
npx trioceros model status        # Show current model config
npx trioceros model list          # List all available models
npx trioceros model set openai/gpt-5.4-mini
npx trioceros model fallback add google/gemini-2.5-flash
```

Credentials are encrypted with AES-256-GCM and stored at `~/.trioceros/credentials.json`. Environment variables (`OPENAI_API_KEY`, etc.) are also supported for CI/CD.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 16 (App Router), React 19 |
| 3D Rendering | Three.js via React Three Fiber + custom GLSL |
| Data Engine | Rust compiled to WebAssembly |
| AI Integration | Vercel AI SDK v6 (OpenAI, Anthropic, Google) |
| Styling | CSS with glassmorphism design system |
| CLI | Node.js with tsx |

## WASM Engine (optional rebuild)

The pre-built WASM binary is included in `wasm-data-engine/pkg/`. Only rebuild if modifying the Rust code:

```bash
cd wasm-data-engine
cargo install wasm-pack  # if not installed
wasm-pack build --target web --out-dir pkg
cd ..
npm install
```

## Custom 3D Models

Add your own `.obj` files to visualize in the Cyber Topology mode:

1. Place any `.obj` file into the `public/obj/` directory
2. Open the app and switch to **Cyber Topology** mode
3. If multiple `.obj` files exist, a **model selector dropdown** appears in the Topology panel
4. Select a model — particles re-render instantly

```bash
# Example: add a new city model
cp my-city.obj public/obj/
# Reload the browser — the new model appears in the selector
```

No code changes or server restarts required. The app automatically detects files in `public/obj/` at runtime.

## External Agent Integration

Trioceros-Viz accepts data from external AI agents via two channels:

**HTTP Push API:**
```bash
curl -X POST http://localhost:3000/api/push-data \
  -H "Content-Type: application/json" \
  -d '[{"x":0,"y":10,"z":0,"value":1,"color_r":1,"color_g":0,"color_b":0}]'
```

**JavaScript Hook (browser console):**
```javascript
window.trioceros.dispatch({ action: 'change_theme', theme: 'matrix' });
```

## Roadmap

- [ ] Image generation API → particle conversion pipeline (DALL-E / Stable Diffusion)
- [ ] Plugin architecture for community visualization modes
- [ ] Web Worker offloading for heavy data generation
- [ ] WASM-powered clustering, spatial indexing, and physics simulation
- [ ] MCP (Model Context Protocol) integration for AI agent orchestration

## Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md) for development setup and guidelines.

## License

[MIT](./LICENSE)

---

<div align="center">
  <sub>Built with Rust, WebGL, and a love for data.</sub>
</div>
