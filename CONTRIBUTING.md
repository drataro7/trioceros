# Contributing to Trioceros-Viz

Thank you for your interest in contributing!

## Development Setup

### Prerequisites

- Node.js 18+
- Rust + wasm-pack (for WASM engine modifications)
- npm

### Quick Start

```bash
# Clone the repository
git clone https://github.com/YOUR_ORG/trioceros-viz.git
cd trioceros-viz

# Install dependencies
npm install

# Set up AI provider (interactive wizard)
npx trioceros auth setup

# Start development server
npm run dev
```

### WASM Engine (optional)

Only needed if modifying the Rust data engine:

```bash
cd wasm-data-engine
cargo install wasm-pack
wasm-pack build --target web --out-dir pkg
cd ..
npm install
```

## Project Structure

```
src/
  app/           # Next.js App Router (pages, API routes)
  components/    # React components (3D canvas, settings UI, chat)
  lib/
    credentials/ # Encrypted credential store + config
    ai/          # AI provider factory + model resolver
    cli/         # CLI tool handlers
bin/             # CLI entry point
wasm-data-engine/ # Rust/WASM data processing engine
docs/            # Documentation + specifications
```

## Coding Guidelines

- TypeScript strict mode. No `as any`.
- Functional components only. No class components.
- Keep files under 300 lines. Split if larger.
- Use existing CSS patterns (glassmorphism theme in `globals.css`).

## Pull Request Process

1. Fork the repository
2. Create a feature branch (`git checkout -b feat/my-feature`)
3. Make your changes
4. Run checks: `npm run build && npx tsc --noEmit`
5. Commit with conventional format (`feat:`, `fix:`, `refactor:`, etc.)
6. Open a PR against `main`

## Commit Message Format

Follow [Conventional Commits](https://www.conventionalcommits.org/):

```
feat: add globe visualization mode
fix: resolve memory leak in topology renderer
refactor: split Canvas3DComponent into submodules
docs: update API documentation
```

## License

By contributing, you agree that your contributions will be licensed under the MIT License.
