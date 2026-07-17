# OpenAI Build Week 專案記憶

最後更新：2026-07-17

## 專案目的

打造一款五分鐘、可重玩的論證建構卡牌遊戲，參加 OpenAI Build Week Education 類別。玩家將具體論證卡部署到藍圖槽位，建立語意連線，承受公開 Challenge，並修復審查後的結構缺口。

## 產品快照

- 名稱：FrameShift: Argument Architect。
- 副標：Build the argument. Grow every idea.
- 方向：參考 AWS Card Clash 的方案填槽學習循環與明亮寓教於樂感，但使用自有 framing、論證藍圖、Challenge、Crack 與 repair。
- 成品範圍：一個教育／AI 主題、兩條 framing 路線、Coach Nova／The Examiner、16 張固定卡、三回合、Argument X-ray 與 Guided Repair。
- 藍圖：Claim、Reason、Evidence、Warrant 為固定必要槽；Boundary 依 framing 決定是否必要。
- 每回合：四張手牌、3 Focus、最多部署兩張；替換已占槽位另加 1 Focus。
- 結果：必要槽位、三條語意連線與 Crack 由 deterministic engine 計算；Mastery 只表達結構表現。
- 主要玩家：14–22 歲的論證新手。
- 實作狀態：可從競技場 Home 完成 framing、任務簡報、三回合對戰、X-ray 與 Repair；英文／繁中、桌機／手機橫向均有測試。

## Repository 結構

- `src/App.tsx`：完整六段玩家流程、雙語、音效、點擊／拖放、Evidence 詳情與狀態管理。
- `src/Arena3D.tsx`：延遲載入的明亮 Three.js 浮島場景、透視鏡頭、即時光影、3D Coach Nova、彩色槽位、雲、彩虹、樹、粒子與部署脈衝。
- `src/styles.css`：sunny learning playground、奶油白圓角面板、彩色積木槽、扇形卡牌、柔和動效、響應式與可存取狀態。
- `src/game/types.ts`：Blueprint、Card、Challenge、Board、TurnResult、BlueprintReview 等型別。
- `src/game/data.ts`：兩條 Blueprint、16 張卡、6 個 Challenge、固定手牌與來源資料。
- `src/game/engine.ts`：合法部署、Focus、連線、Crack、Mastery、repair 的純函式引擎。
- `src/game/engine.test.ts`：10 個規則測試。
- `e2e/game-flow.spec.ts`：6 條玩家瀏覽器流程與桌機、1080×1080 繁中及手機視覺證據。
- `docs/PRODUCT_SPEC.md`：現行產品行為與驗收。
- `docs/ROADMAP.md`：提交前 GPT gateway、部署、外部測試與賽後方向。
- `docs/ASSET_AND_CARD_GUIDE.md`、`docs/PLATFORM_AND_RELEASE.md`：內容、美術、可存取性與發布邊界。

## 當前架構與邊界

- React／TypeScript／Vite 響應式 Web App；Three.js WebGL 呈現層以 dynamic import 延遲載入；
- 規則核心不依賴 UI、模型或網路，相同輸入產生相同結果；
- AI-like 文案目前由策展 fixtures 提供，確保 demo 可離線完成；
- 未來 AI 只負責 frame analysis、blueprint brief、Challenge 台詞、X-ray 與 repair 解釋；
- 合法部署、連線、Crack、Mastery 和結果只能由 deterministic engine 決定；
- 不使用 AWS 服務圖示、Card Clash 卡面或品牌素材；3D 場景為原創 primitive mesh，DOM 手牌與槽位仍是互動及可存取性權威層。

## Build 與執行

- 安裝：`npm install`
- 開發：`npm run dev`
- 型別：`npm run typecheck`
- 單元測試：`npm test`
- Production build：`npm run build`
- 瀏覽器流程：`npm run test:e2e`
- 產品總覽：`docs/PRODUCT_PLAN.html`

## 限制與假設

- 官方截止：2026-07-21 17:00 PDT，即 2026-07-22 09:00 JST；
- 類別：Education；
- 提交需要可運作專案、三分鐘內公開 YouTube demo、repository／README，以及主要開發 task 的 `/feedback` Session ID；
- 開發文件以繁中為主；遊戲預設英文、可切換繁中；
- Build Week 先部署公開 Web demo；Web 穩定後才評估 Capacitor。

## 預定變更

明亮可愛的 Three.js 浮島學習樂園已依第三輪實機回饋完成。下一步優先公開部署與 3–5 位首次玩家測試，確認 Coach Nova 的親和力、卡牌可讀性、首次部署時間與五分鐘完成率；外部免費素材是選配，不改動已驗證的原創場景與 deterministic 規則邊界。

## 已完成變更

- 以 Blueprint／Slot／Connection／Challenge／Crack／Mastery 完整取代舊三戰線 Lane／Combo／Persuasion 引擎；
- 實作 Assessment Integrity 與 Fair-use Guardrails 兩條會改變必要槽位、tags、手牌與 Challenge 的 framing 路線；
- 建立 16 張雙語策展卡、6 個 Challenge、來源與限制可檢查的 Evidence；
- 實作三回合、4 手牌、3 Focus、兩次行動、替換成本與 Rebuttal 戰術；
- 完成 Home、Framing、Blueprint Preview、Build Table、回合結算、Argument X-ray 與 Guided Repair；
- 將原本偏文件工具的畫面重建為原創論證競技場：遊戲主選單、關卡路徑、The Examiner、全息戰場、扇形手牌、Focus HUD、部署特效與 HIT／BLOCK 結算；
- 將 X-ray 重建為具 1–3 星、Mastery、Architect Rank 與獎勵的關卡結果，並讓 Repair 延續同一競技場體驗；
- 加入延遲載入的 Three.js WebGL 呈現層：透視鏡頭、即時光影與陰影、3D The Examiner、立體戰場／卡槽、環境塔、粒子、鏡頭視差和部署能量脈衝；
- 將暗色賽博競技場改為明亮浮島學習樂園：白天天空、草地、雲、彩虹、樹木、圓滾滾 Coach Nova、彩色積木槽、奶油白面板、Nunito 圓潤字體與鼓勵式語言；
- 保留 DOM 手牌與槽位作為可操作層，WebGL 不得修改合法部署、Focus、Crack、Mastery 或勝負；WebGL 初始化失敗時顯示明確降級狀態；
- 加入點擊選槽、drag-and-drop、鍵盤焦點、reduced motion、Web Audio、靜音、繁中與手機橫向版；
- 補上 Rebuttal 戰術測試、framing 判準對任務的可見影響、Evidence modal 的 Escape／焦點行為與藍圖槽位語音標籤；
- 將手機橫向 Build Table 改為可垂直捲動的可讀版面，不再用 5–8px 字級硬塞單一 viewport；
- 修正成功結果仍導向 repair 的 UX 矛盾，並讓 repair 完成狀態清楚可辨；
- 完成 10 個 Vitest 規則測試與 6 條 Playwright 玩家流程；
- 同步 README、PRD、Roadmap、素材／平台文件與產品總覽。

## 驗證

- `npm run typecheck`：通過；
- `npm test`：1 個檔案、10 個測試全部通過；
- `npm run build`：Vite production build 成功（主程式 gzip 約 78.0 kB、延遲載入 Arena3D gzip 約 136.6 kB、CSS gzip 約 18.0 kB）；
- `npm run test:e2e`：6 條流程全部通過，並直接驗證 WebGL context 與 canvas 尺寸；涵蓋完整藍圖、語意裂痕與 repair、替代 framing、1080×1080 繁中競技場、手機橫向、鍵盤部署、modal Escape、直向提示與 console error 檢查；
- 視覺檢查 `artifacts/architect-arena-home.png`、`architect-arena-preview.png`、`architect-arena-build.png`、`architect-arena-clash.png`、`architect-arena-preview-zh.png`、`architect-arena-build-zh.png`、`architect-complete.png`、`architect-repair.png` 與 `architect-phone-build.png`；
- 三個 Evidence URL 已核對可到達 AERA／APA／NCME 與 UNESCO 官方頁面，標題、發布者與年份相符；
- `git diff --check` 必須在交付前再次通過。

## 剩餘風險

- 目前以原創 low-poly primitive mesh 建立完整明亮場景；外部免費模型是選配，若採用仍需做模型整合、效能與授權紀錄；
- 尚無同步 PvP；需以首次玩家測試確認 Coach Nova 的親和力、卡牌可讀性、首次部署時間與五分鐘完成率；
- 尚無公開部署網址與真實首次玩家測試；
- GPT schemas、server gateway、runtime validation 與 request budget 尚未實作，目前使用明確的策展 fallback；
- 16 張卡的語意與難度仍需以 3–5 位外部玩家校正；
- Evidence pack 雖有來源與限制，提交前仍應逐張做內容審閱；
- 正式 iOS／Android 送審前必須重新確認當時商店政策。

## 更新流程

有意義的實作前先更新「預定變更」；完成後立即同步「已完成變更」、「驗證」與「剩餘風險」。產品行為改變時，同一批變更必須同步對應規格。
