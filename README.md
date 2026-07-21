# FrameShift: Argument Architect

> Build Week status: the bilingual 3D product, deterministic learning loop, guarded GPT-5.6 gateway, WebGL rescue, automated journeys, and public Vercel deployment are complete. The authenticated production GPT call, first-player evidence, public YouTube upload, and final Devpost submission are the remaining external gates.

**Build the argument. Grow every idea.**

## Build Week summary (English)

FrameShift is a short, replayable argument-building game for the OpenAI Build Week Education category. Players first turn a vague opinion into a precise mission, then construct a Claim → Reason → Evidence → Warrant blueprint, survive visible challenges, inspect structural cracks, and repair the weakest part of their argument.

Public demo: [frameshift-argument-architect.vercel.app](https://frameshift-argument-architect.vercel.app)

The game combines a bright, original Three.js learning world with a deterministic TypeScript rules engine. GPT-5.6 is implemented as a server-side Coach Nova explanation layer: it can personalize mission briefs, X-ray feedback, and repair coaching, but it can never change card legality, connections, cracks, mastery, or completion. The complete game remains playable through curated fallback content when the model, network, or API key is unavailable.

Current evidence:

- Playable Home → Calibration → Blueprint Preview → three-round Build → Argument X-ray → Repair journey;
- two position-aware framing routes, 16 curated bilingual cards, six challenges, deterministic tag/scope/relation scoring, 35 unit/contract tests, and eight Playwright journeys;
- original model-first 3D academy using locally hosted CC0 assets with recorded provenance;
- responsive desktop and phone-landscape interaction, click, drag-and-drop, trapped/restored dialog focus, 44 px primary touch targets, reduced-motion support, and a playable 2D rescue when WebGL fails;
- production Vercel deployment with a healthy homepage and a structured server-side fallback when `OPENAI_API_KEY` is absent;
- remaining submission blockers and their evidence gates are tracked in [`docs/BUILD_WEEK_FINAL_REVIEW.md`](docs/BUILD_WEEK_FINAL_REVIEW.md) and [`TODOS.md`](TODOS.md).

## 中文簡介

FrameShift 是一款為 OpenAI Build Week Education 類別設計、以五分鐘為目標的論證建構遊戲。玩家先闖過四場「提問風暴」，用具體例子、選擇後果與 Nova 即時回饋把模糊意見校準成任務，再將 Claim、Reason、Evidence、Warrant 與 Boundary 卡放進藍圖，透過三回合友善提問學會檢查並修復論證裂痕。

## 已完成的可玩內容

- Home → Framing → Blueprint Preview → 三回合 Build Table → Argument X-ray → Guided Repair 完整流程；
- 四關式 Framing 校準站：一次只解一個問題，依序鎖定行為、場景、勝利條件與立場，清晰度達到 4/4 才能生成藍圖；
- 每個 framing 選項都顯示具體例子、規則後果與 Nova 回饋，任務句會隨答案逐步成形；完整成功旅程已通過英文與繁中 E2E，中文偏好會在重新整理後保留；
- 模型驅動的 Three.js Idea Archipelago 與 Argument Workshop：透視鏡頭、即時光影、3D Coach Nova、五座可建造論證紀念物、不透明施工模型與邊緣 HUD；
- 任務星級、Architect Rank、Coach 提問、Focus 能量與關卡獎勵構成低壓力遊戲 HUD；
- 兩條會依行為、場景與立場改變必要槽位、手牌與 Challenge 順序的 framing 路線，判準也會改變偏好標籤與後期補強卡；
- 16 張雙語策展卡牌、6 種 Challenge、固定四張手牌、3 Focus 與每回合兩次行動；
- deterministic 合法部署、替換成本、tag／scope／relation 語意連線、Crack、完成條件與 Mastery；
- 選牌 → 放入發光槽位 → 確認部署的三步回合導引，以及顯示 Evidence 方法、來源範圍與限制的結果頁；
- 點擊選槽與 drag-and-drop、鍵盤焦點、reduced motion、Web Audio 回饋與靜音；
- 英文／繁體中文切換、語言偏好保存、桌機與手機橫向響應式介面；
- 有來源、方法、適用範圍與限制說明的 Evidence 卡，以及完全離線可玩的策展 fallback；WebGL 無法初始化時也能繼續使用 2D 學習棋盤並重試場景。

產品只參考 AWS Card Clash「選擇方案、將正確卡牌放入缺口、完成結構」的互動學習循環，不複製 AWS 的服務、卡牌、關卡、美術或數值。FrameShift 的自有機制是 framing、論證藍圖、語意連線、公開 Challenge、Crack 與引導式 repair。

## Setup and local development / 本機執行

需要 Node.js 20.19+ 與 npm。依賴版本已固定，請使用 lockfile 安裝：

```bash
npm ci
npm run dev
```

Vite 會在終端列出本機網址。正式建置與全部驗證：

```bash
npm run typecheck
npm test
npm run build
npm run test:e2e
```

The deterministic fixture path needs no account, network request, or sample-data import. `npm run dev` is enough to exercise that fallback. A live GPT request requires a server-side `OPENAI_API_KEY`; never expose that key through a `VITE_` environment variable or browser code. Copy `.env.example` to the server environment, set the key, and run through the configured Vercel function (`api/coach.ts`) or deploy with `vercel.json`.

## 架構

- `src/App.tsx`：六段玩家流程、四關校準狀態、雙語 UI、音效、拖放／點擊互動與狀態管理。
- `src/Arena3D.tsx`：延遲載入的 Three.js 場景、GLB loader、Idea Archipelago、Argument Workshop、3D Coach Nova、五座論證紀念物、不透明施工模型、即時光影與部署成形動畫；不參與規則計算。
- `src/game/data.ts`：兩張 Blueprint、16 張固定卡、Challenge、三回合手牌與來源資料。
- `src/game/engine.ts`：純函式 deterministic 規則；UI 或未來 AI 都不能覆寫合法性與結果。
- `src/game/engine.test.ts`：Focus、部署、framing、連線、Crack、determinism 與 repair 單元測試。
- `src/ai/`：版本化 request/response schema、sanitized snapshot、browser client、deterministic fallback 與 contract tests。
- `api/coach.ts`：server-only OpenAI Responses API gateway、GPT-5.6 Structured Outputs、timeout／refusal／rate-limit／schema rescue。
- `e2e/game-flow.spec.ts`、`e2e/accessibility-rescue.spec.ts`：完整成功、裂痕修復、四關 framing、繁中本地化、鍵盤／focus、WebGL failure rescue、44 px 主要觸控目標，以及 1080×1080 與手機橫向流程。
- `docs/PRODUCT_SPEC.md`：產品規格與 MVP 驗收。
- `docs/PRODUCT_PLAN.html`：可直接開啟的視覺化產品總覽。

## GPT-5.6, Codex, and deterministic boundaries

FrameShift separates adjudication from explanation:

- the deterministic engine is authoritative for Focus, card placement, connections, challenges, cracks, mastery, completion, and replay;
- GPT-5.6 receives a sanitized snapshot and may only return versioned, runtime-validated coaching text;
- the OpenAI API is called from a server-side gateway; the API key is never shipped to the browser;
- timeout, refusal, invalid schema, rate limit, offline, and missing-key states fall back to curated copy without interrupting the game.

The gateway, schemas, protected-field boundary, visible Coach Nova states, and fallback paths are implemented and contract-tested. This repository still lacks evidence of an authenticated call from the final public deployment, so it must not yet be described as a verified production live-AI deployment.

Implementation references: [GPT-5.6 model](https://developers.openai.com/api/docs/models/gpt-5.6) and [Structured Outputs](https://developers.openai.com/api/docs/guides/structured-outputs).

Codex was used for product and engineering review, the argument-game pivot, deterministic rules and tests, the original 3D interaction layer, localization and responsive QA, asset/license tracing, deployment debugging, and this final Build Week readiness audit. The primary Codex task Session ID is recorded for the `/feedback` submission field: `019f6f66-54cf-7580-8265-644eca7940f2`.

Evidence 卡只顯示已策展來源、方法、適用範圍與限制。Mastery 衡量論證結構，不宣告玩家的現實立場為真。

## Build Week change scope

The repository history documents the Build Week work: the initial no-AI vertical slice, the pivot from a three-lane score game to Argument Architect, the bright 3D academy, the four-step calibration game, and the final competition-readiness fixes. Important decisions and verification evidence are kept in [`CODEX.md`](CODEX.md); remaining work is never presented as shipped.

## 文件

1. [`docs/PRODUCT_SPEC.md`](docs/PRODUCT_SPEC.md)：現行產品行為與驗收標準。
2. [`docs/ROADMAP.md`](docs/ROADMAP.md)：提交前與賽後開發順序。
3. [`docs/BUILD_WEEK_FINAL_REVIEW.md`](docs/BUILD_WEEK_FINAL_REVIEW.md)：競賽完成度、官方 gate、風險與首次玩家證據。
4. [`docs/SPEC_AUTHORING_GUIDE.md`](docs/SPEC_AUTHORING_GUIDE.md)：如何撰寫、審查、驗收與維護 spec。
5. [`docs/SUBMISSION_RUNBOOK.md`](docs/SUBMISSION_RUNBOOK.md)：部署、外測、2:40 有聲 demo、Devpost 與 final-hour checklist。
6. [`TODOS.md`](TODOS.md)：依 P0／P1／P2 排序的可執行工作。
7. [`docs/ASSET_AND_CARD_GUIDE.md`](docs/ASSET_AND_CARD_GUIDE.md)：卡牌、藍圖、內容權責與素材規範。
8. [`docs/PLATFORM_AND_RELEASE.md`](docs/PLATFORM_AND_RELEASE.md)：平台、可存取性、隱私與發布要求。
9. [`DESIGN.md`](DESIGN.md)：模型、構圖、色彩、字體、動態與視覺驗收規格。
10. [`CREDITS.md`](CREDITS.md)：第三方 3D 與字體來源／授權。
11. [`CODEX.md`](CODEX.md)：與程式同步的工程記憶。

Third-party asset provenance and licenses are documented in [`CREDITS.md`](CREDITS.md), [`docs/asset-manifest.csv`](docs/asset-manifest.csv), and the checked-in license files. Repository code is covered by [`LICENSE`](LICENSE).

開發文件以繁體中文為主；遊戲預設英文並可切換繁中。
