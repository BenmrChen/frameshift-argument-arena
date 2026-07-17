# OpenAI Build Week 專案記憶

最後更新：2026-07-17

## 專案目的

打造一款小而完整、可重玩的辯論策略卡牌遊戲，參加 OpenAI Build Week Education 類別。核心創意是：玩家改變模糊主張的 framing 後，AI 對手、戰線壓力、卡牌價值與賽後教練都必須真的改變。

## 產品快照

- 名稱：FrameShift: Argument Arena。
- 副標：Rewrite the debate. Outsmart the AI.
- 狀態：中文文件已同步；no-AI App 垂直切片可完整遊玩。
- MVP：一個辯題、一名 The Examiner、固定 10–12 張牌、三條戰線、三回合、Argument X-ray 與一次引導重試。
- 每回合：四張手牌、3 Focus、最多出兩張；AI 先公開 Intent。
- 勝負：三戰線取二；平手才比較 deterministic Persuasion。
- 體驗時間：五分鐘內。
- 主要玩家：14–22 歲的辯論新手。

## Repository 結構

- `README.md`：專案入口、文件順序與語言策略。
- `index.html`：Vite App 入口。
- `src/App.tsx`：六個主要畫面與前端遊戲流程。
- `src/game/data.ts`：固定卡牌、framing、手牌和 fallback 內容。
- `src/game/engine.ts`：deterministic 遊戲規則。
- `src/styles.css`：資訊戰 UI 與響應式版面。
- `src/game/engine.test.ts`：規則引擎單元測試。
- `e2e/game-flow.spec.ts`：完整瀏覽器流程與手機橫向測試。
- `docs/PRODUCT_PLAN.html`：產品與 Roadmap 視覺化總覽。
- `docs/PRODUCT_SPEC.md`：產品行為、遊戲規則、畫面與 MVP 驗收。
- `docs/ROADMAP.md`：交付 Phase、exit gates、停止條件與時程。
- `docs/ASSET_AND_CARD_GUIDE.md`：卡牌、內容權責、美術與授權。
- `docs/PLATFORM_AND_RELEASE.md`：Web／mobile 架構、安全、隱私與上架要求。
- `CODEX.md`：必須隨實作同步的精簡專案記憶。

## 當前架構

- React／TypeScript 響應式 Web App；
- deterministic、平台中立的 game core；
- 固定卡牌、辯題與 evidence pack；
- 目前使用固定 fallback 模擬 AI 語意；下一階段加入 server-side GPT-5.6 gateway 與版本化 Structured Outputs；
- Build Week 先部署公開 Web demo；
- Web 穩定後以 Capacitor 封裝 iOS／Android，不採 Expo 作為本次主架構。

## Build 與執行

- 安裝：`npm install`；
- 開發：`npm run dev`；
- 型別：`npm run typecheck`；
- 單元測試：`npm test`；
- Production build：`npm run build`；
- 瀏覽器流程：`npm run test:e2e`；
- 產品總覽：`docs/PRODUCT_PLAN.html`。

## 已知缺口

- 12 張固定卡已有 demo 數值，但仍需玩家測試後平衡；
- Evidence 卡目前仍是明確標示的 fixture，提交前必須換成可驗證來源；
- GPT-5.6 schemas、prompt contracts、server gateway 與 runtime validation 尚未實作；
- event log 目前只存在前端記憶體，尚未加入匯出或安全 log；
- 尚未驗證遊戲是否在教育回饋之外也具有策略張力；
- 尚未建立公開部署、英文提交材料與實際 3–5 人首次玩家測試。

## 限制與假設

- 官方截止：2026-07-21 17:00 PDT，即 2026-07-22 09:00 JST；
- 類別：Education；
- 評分等權：Technological Implementation、Design、Potential Impact、Quality of the Idea；技術實作是第一個 tie-breaker；
- 提交需要可運作專案、三分鐘內公開 YouTube demo、repository／README，以及主要開發 task 的 `/feedback` Session ID；
- 專案負責人單人開發，主要由 Codex 協作，已有活動資格／credits、GitHub repository 與 3–5 位測試者；
- 開發文件以繁中為唯一主版本；遊戲預設英文、可切換繁中；英文提交文件在中文定稿後產生。

## 優先方向

1. 先建立固定 fixture、schema 與完全不依賴 AI 的完整 battle；
2. 讓兩種 framing 肉眼可見地改變 AI、戰線和至少一張卡；
3. 用 Intent、Focus、兩張上限、Combo 與三戰線取二建立策略張力；
4. 讓一次重試明確改善玩家指出的論證缺口；
5. 及早保留部署、測試、英文 README、影片與 Devpost 時間。

## 更新流程

有意義的實作前，先更新「預定變更」。完成後立即更新「已完成變更」、「驗證」和「剩餘風險」。產品行為改變時，同一批變更必須同步對應規格。

## 預定變更

進行一次 3–5 人的首次玩家測試，確認新手能在 10 秒內說出「這回合要做什麼」，並記錄卡牌理解與策略選擇；通過後再繼續 GPT-5.6 gateway 與公開部署。

## 已完成變更

- 建立並審查完整產品文件集；
- 將開發文件統一為繁體中文主版本；
- 統一名稱為 FrameShift: Argument Arena；
- 鎖定 React Web → Capacitor 平台策略；
- 鎖定英文預設／繁中切換及手機橫向；
- 補齊四張手牌、3 Focus、每回合兩張、AI Intent、Combo、三戰線取二與平手規則；
- 補上 The Examiner 的人格與行為邊界；
- 將玩家 framing 收斂為三個畫面選擇；
- 移除 Roadmap 中重複的 Phase 3 framing divergence；
- 定義 `Pivot` 為 Combo 效果而非第七種卡；
- 以 `main` 為預設分支初始化本機 Git repository，commit 作者使用已設定的 BenmrChen 帳號資料；
- 建立公開 GitHub repository `BenmrChen/frameshift-argument-arena` 並設定 `origin`；
- 建立 React／TypeScript／Vite App 和 MIT License；
- 實作 Home、Framing Workshop、Battle Preview、三回合 Battle、Argument X-ray 與 Retry Comparison；
- 實作 12 張固定卡、四張手牌、3 Focus、兩張上限、三種論證 Combo、Rebuttal → Pivot、AI Intent 與三戰線取二；
- 兩種 framing 路線會改變命題、初始壓力、Intent 與強化卡；
- 實作英文預設、繁中切換、桌面和平板版面及手機橫向版面；
- 加入 Vitest 規則測試與 Playwright 完整流程測試。
- 加入 FrameShift SVG favicon，消除瀏覽器資源 404。
- 將 12 張繁中卡牌改成可直接念出口的白話論點，並把抽象效果改成「選這張牌是為了什麼」；
- Battle 每回合直接顯示對手的完整問題、三步操作與「不用打字」，並標出適合回答當回合問題的卡牌；
- 將卡牌主文提高到 15px、用途提高到 14px、卡名提高到 20px、回合問題提高到 17px，戰線和操作提示同步放大。

## 驗證

- 逐份閱讀並同步 `README.md`、`CODEX.md`、`docs/*.md` 與 `index.html`；
- 比對名稱、平台、語言、framing、回合資源、勝負、對手和 Phase 範圍；
- 使用 Python `HTMLParser` 成功解析 `index.html`；
- 確認 README 與 HTML 指向的五個本機文件目標都存在；
- 掃描舊名稱、舊平台衝突、中文優先 UI、舊勝負規則與重複 Phase 3 framing，未發現仍會影響開發的殘留；
- 初始化本機 Git repository，並在首次 commit 前檢查 staged diff 與 whitespace；
- `npm run typecheck` 通過；
- `npm test`：5 個規則引擎測試通過；
- `npm run build`：Vite production build 成功；
- `npm run test:e2e`：2 個 Playwright 測試通過，涵蓋語言切換、framing、三回合、X-ray、retry、手機橫向 overflow 與零 console／page errors；
- 目視檢查 1280×800 battle／retry 和 844×390 手機橫向截圖；retry demo 的 Persuasion 由 32 提升到 38。
- 首次真人試玩 UX 修正後再次通過 5 個 Vitest、production build 與 2 個 Playwright 完整流程測試；
- 以 1034×736 繁中 Battle 畫面實測：頁面無水平溢出，主要卡牌文字為 14–20px，回合指示為 14–17px；驗證截圖為 `artifacts/battle-readable-zh.png`。

## 剩餘風險

- 卡牌數值與難度尚未經外部玩家驗證；
- 白話提示與放大字級已修正，但仍需讓未看過規則的新玩家實測，避免開發者視角誤判；
- AI 語意輸出必須受 schema 與 fallback 約束，避免影響公平與 demo；
- 時程只允許 Phase 1 加必要 Phase 2，原生封裝與商店上架必須賽後進行；
- 商店政策具時效性，正式 iOS／Android 送審前必須重新確認。
