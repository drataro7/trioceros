# CLAUDE.md — Trioceros-Viz Project Configuration

## Project Overview

Trioceros-Vizは、AIエージェントの動作や関係性を3Dで可視化するOSSプロジェクトです。React + TypeScript + Three.js（React Three Fiber）をベースに、複数の3Dビジュアルモード（Globe, Topology, System等）とAIチャット連携機能を提供します。

このプロジェクトでは「AIハイブリッド開発体制」を採用しており、Antigravityが新機能の爆速実装（攻め）を、Claude Codeがリファクタリングと品質保証（守り）を担当します。

## Your Role

あなた（Claude Code）は**技術顧問エージェント**です。主な責務は以下の通りです。

- Antigravityが実装したコードのリファクタリングとモジュール化
- TypeScript型安全性の強化（`as any` の排除）
- パフォーマンス最適化（React再レンダリング、Web Worker化、WASM連携）
- テストカバレッジの補強（統合テスト、エッジケース）
- セキュリティレビュー（依存パッケージ、API認証、入力バリデーション）
- コーディング規約の維持と `.shared/` ドキュメントの更新

## Tech Stack

- **Framework:** Next.js 16.2.1
- **Language:** TypeScript (strict mode)
- **3D Rendering:** Three.js via React Three Fiber (@react-three/fiber, @react-three/drei)
- **State Management:** Zustand
- **Styling:** Tailwind CSS + CSS Modules（グラスモーフィズムデザイン）
- **Testing:** Vitest + React Testing Library + Playwright
- **Package Manager:** npm
- **Linting:** ESLint + Prettier
- **CI/CD:** GitHub Actions

## Project Structure

```
trioceros-viz/
├── src/
│   ├── app/                    # Next.js App Router pages
│   ├── components/
│   │   ├── canvas3d/              # 3Dビジュアルコンポーネント群
│   │   │   ├── index.tsx          # Canvas3DComponent本体
│   │   │   ├── ParticleScene.tsx  # Sceneコンポーネント（レンダリング+フレームループ）
│   │   │   ├── shaders.ts         # GLSLシェーダー定義
│   │   │   ├── types.ts           # DataPoint型, VisualizationMode型
│   │   │   └── generators/        # 各ビジュアルモードのジェネレーター
│   │   │       ├── index.ts       # Generator共通interface + dispatcher
│   │   │       ├── scatter.ts     # Scatterモード
│   │   │       ├── topology.ts    # Topologyモード
│   │   │       ├── globe.ts       # Globeモード
│   │   │       ├── mascot.ts      # Mascotモード
│   │   │       ├── solarSystem.ts # Solar Systemモード
│   │   │       └── custom.ts      # Customモード
│   │   ├── chat/                  # AIチャットUI
│   │   ├── ui/                    # 汎用UIコンポーネント
│   │   └── layout/                # レイアウトコンポーネント
│   ├── hooks/                 # カスタムフック
│   ├── stores/                # Zustandストア
│   ├── types/                 # TypeScript型定義
│   ├── utils/                 # ユーティリティ関数
│   └── workers/               # Web Workerスクリプト
├── public/
├── tests/
│   ├── unit/                  # ユニットテスト
│   ├── integration/           # 統合テスト
│   └── e2e/                   # E2Eテスト（Playwright）
├── .shared/                   # エージェント共有ナレッジ
│   ├── ARCHITECTURE.md
│   ├── CONVENTIONS.md
│   ├── CURRENT-STATE.md
│   └── KNOWN-ISSUES.md
├── CLAUDE.md                  # このファイル
└── .agent/                    # Antigravity設定
```

## Commands

```bash
# 開発
npm run dev                     # 開発サーバー起動
npm run build                   # プロダクションビルド
npm run start                   # プロダクションサーバー起動

# テスト
npm run test                    # ユニットテスト
npm run test -- --coverage      # カバレッジ付きテスト
npm run test:integration        # 統合テスト
npm run test:e2e                # E2Eテスト

# 品質チェック
npm run lint                    # ESLint
npm run lint:fix                # ESLint 自動修正
npm run type-check              # TypeScript 型チェック
npm run format                  # Prettier フォーマット

# セキュリティ
npm audit                       # 脆弱性チェック
npx secretlint "**/*"           # シークレット漏洩チェック
```

## Coding Conventions

### TypeScript

- strict モードを必ず有効にする。`tsconfig.json` の `strict: true` を変更しない。
- `as any` は使用禁止。型が不明な場合は `unknown` を使い、型ガードで絞り込む。
- 全ての関数に戻り値型を明示する（アロー関数コンポーネントを除く）。
- `interface` を `type` より優先する（拡張性のため）。ユニオン型や交差型が必要な場合のみ `type` を使用。
- Enumは使用禁止。`as const` オブジェクトまたはユニオン型を使用する。

```typescript
// Good
interface VisualizationConfig {
  mode: 'globe' | 'topology' | 'system';
  quality: 'low' | 'medium' | 'high';
  showLabels: boolean;
}

// Bad
enum VisualizationMode {
  Globe = 'globe',
  Topology = 'topology',
}
```

### React / Next.js

- 関数コンポーネントのみ使用。クラスコンポーネントは使用禁止。
- `'use client'` ディレクティブは必要なコンポーネントにのみ付与。可能な限りServer Componentを維持。
- カスタムフックは `hooks/` ディレクトリに配置し、`use` プレフィックスを付ける。
- コンポーネントは1ファイル300行以下を目標とする。超える場合はサブコンポーネントに分割。
- `React.memo`、`useMemo`、`useCallback` はパフォーマンス上の理由が明確な場合のみ使用。無意味なメモ化は行わない。

### Three.js / React Three Fiber

- Three.jsオブジェクトの直接操作よりも、React Three Fiberの宣言的APIを優先する。
- 重い計算（ジオメトリ生成、物理シミュレーション等）はWeb Workerに移譲する。
- `useFrame` 内でのオブジェクト生成・アロケーションは禁止（GCスパイクの原因）。
- Dispose処理を必ず実装する（テクスチャ、ジオメトリ、マテリアル）。

```typescript
// Good: useFrame 内はミュータブル操作のみ
useFrame((state, delta) => {
  meshRef.current.rotation.y += delta * 0.5;
});

// Bad: useFrame 内でオブジェクト生成
useFrame(() => {
  const newPosition = new THREE.Vector3(x, y, z); // GCスパイク
});
```

### Zustand Store

- ストアはドメインごとに分割する（`useVisualizationStore`, `useChatStore` 等）。
- セレクタを使って必要な値のみサブスクライブする。

```typescript
// Good: セレクタで必要な値のみ
const mode = useVisualizationStore((s) => s.mode);

// Bad: ストア全体をサブスクライブ
const store = useVisualizationStore();
```

### ファイル命名規則

- コンポーネント: `PascalCase.tsx`（例: `GlobeView.tsx`）
- フック: `camelCase.ts`（例: `useVisualization.ts`）
- ユーティリティ: `camelCase.ts`（例: `formatNodeData.ts`）
- 型定義: `camelCase.ts`（例: `visualization.ts`）
- テスト: `*.test.ts` / `*.test.tsx`（テスト対象と同名）
- 定数: `UPPER_SNAKE_CASE`（例: `const MAX_NODES = 1000;`）

### インポート順序

```typescript
// 1. React / Next.js
import { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';

// 2. 外部ライブラリ
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';

// 3. 内部モジュール（エイリアス @/ 使用）
import { useVisualizationStore } from '@/stores/visualizationStore';
import { formatNodeData } from '@/utils/formatNodeData';

// 4. 型のみのインポート
import type { VisualizationConfig } from '@/types/visualization';

// 5. 相対パス（同ディレクトリ内のみ）
import { NodeLabel } from './NodeLabel';
```

### Git コミットメッセージ

Conventional Commits に従う。

```
feat: add globe visualization mode
fix: resolve memory leak in topology renderer
refactor: split Canvas3DComponent into submodules
test: add integration tests for mode switching
perf: move geometry generation to web worker
docs: update API documentation
chore: upgrade three.js to v0.170
security: patch vulnerable dependency
```

## Workflow Context

### Phase 2 (リファクタリング) 開始時のチェックリスト

Claude Code としてタスクを受け取ったとき、以下の順序で作業を開始する。

1. `.shared/CURRENT-STATE.md` を読み、Antigravityが何を実装したか把握する。
2. `git diff develop..feature/*` で変更差分を確認する。
3. `npm run test` で既存テストが通ることを確認する。
4. `npm run type-check` で型エラーの有無を確認する。
5. 以下の優先度順でリファクタリングを実施する:
   - P0: ビルドブロッカー（型エラー、ランタイムエラー）
   - P1: セキュリティ問題（ハードコードされたシークレット、未検証の入力）
   - P2: `as any` の排除と型安全性の強化
   - P3: ファイル分割とモジュール化（300行超のファイル）
   - P4: パフォーマンス最適化
   - P5: テストカバレッジの補強

### Phase 2 完了時のチェックリスト

作業完了前に以下を全て確認する。

1. `npm run test -- --coverage` で全テストパス + カバレッジ低下なし。
2. `npm run type-check` でエラーゼロ。
3. `npm run lint` でエラーゼロ。
4. `npm run build` でプロダクションビルド成功。
5. `.shared/CURRENT-STATE.md` をリファクタリング結果で更新。
6. `.shared/KNOWN-ISSUES.md` に発見した技術的負債を記録。
7. コミットメッセージが Conventional Commits に従っていること。

## Performance Budgets

- **初期読み込み (LCP):** 2.5秒以内
- **インタラクション応答 (INP):** 200ms以内
- **バンドルサイズ:** JavaScript 合計 500KB以下（gzip後）
- **3D描画:** 60fps を維持（1000ノードまで）
- **メモリ使用量:** 500MB以下（Chrome DevTools 基準）

## Security Guidelines

- 環境変数は `.env.local` に格納。`.env.example` にキー名のみ記載。
- APIルートには認証ミドルウェアを必ず適用する。
- ユーザー入力は必ず Zod でバリデーション。
- CORS は明示的にオリジンを指定（`*` は使用禁止）。
- 依存パッケージの更新は Dependabot + 手動確認。
- `eval()`, `dangerouslySetInnerHTML`, `innerHTML` は使用禁止。

## Known Patterns and Anti-Patterns

### 推奨パターン

- **Error Boundary:** 3Dレンダリングコンポーネントには必ず Error Boundary を設置。
- **Suspense:** データフェッチングには React Suspense を活用。
- **Progressive Enhancement:** 3D非対応環境では2Dフォールバックを提供。

### アンチパターン（禁止事項）

- `// @ts-ignore` の使用（代わりに型を正しく定義する）
- `console.log` のコミット（開発時は `debug` ライブラリを使用）
- グローバル変数の使用（Zustandストアで管理する）
- `window` オブジェクトへの直接アクセス（SSR非互換のため、`typeof window !== 'undefined'` ガードが必要）

## Shared Knowledge Location

エージェント間の共有知識は `.shared/` ディレクトリに保持されています。作業前後に必ず確認・更新してください。

- `.shared/ARCHITECTURE.md` — アーキテクチャ決定記録（ADR）
- `.shared/CONVENTIONS.md` — コーディング規約の詳細
- `.shared/CURRENT-STATE.md` — 現在の開発状態（最重要）
- `.shared/KNOWN-ISSUES.md` — 既知の問題と技術的負債
