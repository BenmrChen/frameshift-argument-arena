# FrameShift: Argument Architect

FrameShift 是一款為 OpenAI Build Week Education 類別設計、可完整遊玩的五分鐘論證建構卡牌遊戲。玩家先闖過四場「提問風暴」，用具體例子、選擇後果與 Nova 即時回饋把模糊意見校準成任務，再將 Claim、Reason、Evidence、Warrant 與 Boundary 卡放進藍圖，透過三回合友善提問學會檢查並修復論證裂痕。

**Build the argument. Grow every idea.**

## 已完成的可玩內容

- Home → Framing → Blueprint Preview → 三回合 Build Table → Argument X-ray → Guided Repair 完整流程；
- 四關式 Framing 校準站：一次只解一個問題，依序鎖定行為、場景、勝利條件與立場，清晰度達到 4/4 才能生成藍圖；
- 每個 framing 選項都顯示具體例子、規則後果與 Nova 回饋，任務句會隨答案逐步成形，英文與繁中內容完全分流；
- 模型驅動的 Three.js Idea Archipelago 與 Argument Workshop：透視鏡頭、即時光影、3D Coach Nova、五座可建造論證紀念物、不透明施工模型與邊緣 HUD；
- 任務星級、Architect Rank、Coach 提問、Focus 能量與關卡獎勵構成低壓力遊戲 HUD；
- 兩條會改變必要槽位、手牌與 Challenge 順序的 framing 路線；
- 16 張雙語策展卡牌、6 種 Challenge、固定四張手牌、3 Focus 與每回合兩次行動；
- deterministic 合法部署、替換成本、語意連線、Crack、完成條件與 Mastery；
- 點擊選槽與 drag-and-drop、鍵盤焦點、reduced motion、Web Audio 回饋與靜音；
- 英文預設、繁體中文切換、桌機與手機橫向響應式介面；
- 有來源與限制說明的 Evidence 卡，以及完全離線可玩的策展 fallback。

產品只參考 AWS Card Clash「選擇方案、將正確卡牌放入缺口、完成結構」的互動學習循環，不複製 AWS 的服務、卡牌、關卡、美術或數值。FrameShift 的自有機制是 framing、論證藍圖、語意連線、公開 Challenge、Crack 與引導式 repair。

## 本機執行

需要近期 Node.js 與 npm。

```bash
npm install
npm run dev
```

Vite 會在終端列出本機網址。正式建置與全部驗證：

```bash
npm run typecheck
npm test
npm run build
npm run test:e2e
```

## 架構

- `src/App.tsx`：六段玩家流程、四關校準狀態、雙語 UI、音效、拖放／點擊互動與狀態管理。
- `src/Arena3D.tsx`：延遲載入的 Three.js 場景、GLB loader、Idea Archipelago、Argument Workshop、3D Coach Nova、五座論證紀念物、不透明施工模型、即時光影與部署成形動畫；不參與規則計算。
- `src/game/data.ts`：兩張 Blueprint、16 張固定卡、Challenge、三回合手牌與來源資料。
- `src/game/engine.ts`：純函式 deterministic 規則；UI 或未來 AI 都不能覆寫合法性與結果。
- `src/game/engine.test.ts`：Focus、部署、framing、連線、Crack、determinism 與 repair 單元測試。
- `e2e/game-flow.spec.ts`：完整成功、裂痕修復、四關 framing、繁中本地化、鍵盤操作，以及 1080×1080 與手機橫向流程。
- `docs/PRODUCT_SPEC.md`：產品規格與 MVP 驗收。
- `docs/PRODUCT_PLAN.html`：可直接開啟的視覺化產品總覽。

## AI 與證據邊界

目前成品刻意使用 deterministic engine 與策展文字，因此即使沒有模型、網路或 API key，也能穩定完成整局。下一階段可加入 GPT server gateway，負責 framing、Challenge 和 X-ray 的語意表達；模型不得修改 Focus、卡牌欄位、連線、Crack、Mastery 或勝負。

Evidence 卡只顯示已策展來源與適用限制。Mastery 衡量論證結構，不宣告玩家的現實立場為真。

## 文件

1. [`docs/PRODUCT_SPEC.md`](docs/PRODUCT_SPEC.md)：現行產品行為與驗收標準。
2. [`docs/ROADMAP.md`](docs/ROADMAP.md)：提交前與賽後開發順序。
3. [`docs/ASSET_AND_CARD_GUIDE.md`](docs/ASSET_AND_CARD_GUIDE.md)：卡牌、藍圖、內容權責與素材規範。
4. [`docs/PLATFORM_AND_RELEASE.md`](docs/PLATFORM_AND_RELEASE.md)：平台、可存取性、隱私與發布要求。
5. [`DESIGN.md`](DESIGN.md)：模型、構圖、色彩、字體、動態與視覺驗收規格。
6. [`CREDITS.md`](CREDITS.md)：第三方 3D 素材來源與授權。
7. [`CODEX.md`](CODEX.md)：與程式同步的工程記憶。

開發文件以繁體中文為主；遊戲預設英文並可切換繁中。
