# FrameShift: Argument Arena

FrameShift 是為 OpenAI Build Week 教育類別打造的辯論策略卡牌遊戲。玩家先把模糊意見改寫成可辯護的命題，再透過三回合攻防理解：每一個 framing 選擇都會改變 AI 對手、戰線壓力、卡牌價值與賽後教練回饋。

副標：**Rewrite the debate. Outsmart the AI.**

## 文件優先順序

開發時依序以這些文件為準：

1. [`docs/PRODUCT_SPEC.md`](docs/PRODUCT_SPEC.md)：產品行為、遊戲規則與 MVP 驗收標準。
2. [`docs/ROADMAP.md`](docs/ROADMAP.md)：交付階段、關卡與停止條件。
3. [`docs/ASSET_AND_CARD_GUIDE.md`](docs/ASSET_AND_CARD_GUIDE.md)：卡面結構、內容權責、美術方向與授權。
4. [`docs/PLATFORM_AND_RELEASE.md`](docs/PLATFORM_AND_RELEASE.md)：Web、iOS、Android、隱私、AI 安全與上架要求。
5. [`CODEX.md`](CODEX.md)：必須和實作同步的精簡專案記憶。

可開啟 [`docs/PRODUCT_PLAN.html`](docs/PRODUCT_PLAN.html) 查看視覺化企劃總覽。

## 本機執行

```bash
npm install
npm run dev
```

Production build 與測試：

```bash
npm run typecheck
npm test
npm run build
npm run test:e2e
```

## 實作結構

- `src/App.tsx`：Home、Framing、Preview、Battle、X-ray 與 Retry 完整流程。
- `src/game/data.ts`：12 張固定卡、三回合手牌、兩種 framing 路線與 fallback 文字。
- `src/game/engine.ts`：Focus、合法出牌、Combo、戰線、勝負、X-ray 重試所需的 deterministic 規則。
- `src/styles.css`：深色資訊戰設計、桌面與手機橫向版面。
- `src/game/engine.test.ts`：遊戲核心單元測試。
- `e2e/game-flow.spec.ts`：瀏覽器完整流程與手機橫向測試。

## 語言策略

- 開發期文件以繁體中文為唯一主版本。
- 遊戲介面預設英文，並可切換繁體中文。
- 程式識別字、資料 schema、卡牌類型與 API 欄位使用英文。
- 比賽截止前再從中文定稿產出英文 README、Devpost 文案與影片腳本，不同步維護兩套規格。

## 目前狀態

- 文件基準：已同步。
- App 實作：no-AI 垂直切片可完整遊玩。
- 當前目標：加入 GPT-5.6 Structured Outputs、可信 evidence pack、公開部署與首次玩家測試。
- Build Week 截止：2026-07-22 09:00 JST。

## 工作規則

前一階段未通過 exit gate 前，不開始選配功能。任何改變產品行為的實作，都必須在同一批變更中同步相關文件與 `CODEX.md`。
