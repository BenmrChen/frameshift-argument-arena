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
- 實作狀態：可從競技場 Home 完成四關提問風暴校準、任務簡報、三回合對戰、X-ray 與 Repair；英文／繁中、桌機／手機橫向均有測試。

## Repository 結構

- `src/App.tsx`：完整六段玩家流程、四關校準與清晰度、雙語、音效、點擊／拖放、Evidence 詳情與狀態管理。
- `src/Arena3D.tsx`：延遲載入的 Three.js Idea Archipelago／Argument Workshop、GLB loader、即時光影、3D Coach Nova、五座論證紀念物、不透明施工模型、鏡頭視差與部署成形動畫。
- `src/styles.css`：model-first 遊戲構圖、玩具式 HUD／按鈕、低覆蓋模型標牌、手牌 dock、Fredoka／Nunito Sans 字體、響應式與可存取狀態。
- `src/game/types.ts`：Blueprint、Card、Challenge、Board、TurnResult、BlueprintReview 等型別。
- `src/game/data.ts`：兩條 Blueprint、16 張卡、6 個 Challenge、固定手牌與來源資料。
- `src/game/engine.ts`：合法部署、Focus、連線、Crack、Mastery、repair 的純函式引擎。
- `src/game/engine.test.ts`：10 個規則測試。
- `e2e/game-flow.spec.ts`：6 條玩家瀏覽器流程與桌機、1080×1080 繁中及手機視覺證據。
- `docs/PRODUCT_SPEC.md`：現行產品行為與驗收。
- `docs/ROADMAP.md`：提交前 GPT gateway、部署、外部測試與賽後方向。
- `docs/ASSET_AND_CARD_GUIDE.md`、`docs/PLATFORM_AND_RELEASE.md`：內容、美術、可存取性與發布邊界。
- `DESIGN.md`、`CREDITS.md`、`docs/asset-manifest.csv`：視覺系統、第三方素材來源與授權紀錄。

## 當前架構與邊界

- React／TypeScript／Vite 響應式 Web App；Three.js WebGL 呈現層以 dynamic import 延遲載入；
- 規則核心不依賴 UI、模型或網路，相同輸入產生相同結果；
- AI-like 文案目前由策展 fixtures 提供，確保 demo 可離線完成；
- 未來 AI 只負責 frame analysis、blueprint brief、Challenge 台詞、X-ray 與 repair 解釋；
- 合法部署、連線、Crack、Mastery 和結果只能由 deterministic engine 決定；
- 不使用 AWS 服務圖示、Card Clash 卡面或品牌素材；3D 場景由原創幾何／構圖與 Kenney CC0 GLB 零件組成，DOM 手牌與透明槽位命中區仍是互動及可存取性權威層。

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

進行 Build Week 最終 competition-readiness review。這一輪先把文件中的「已規劃、已實作、已驗證」拆開，新增可重用的 spec 撰寫流程與提交清單；實作面優先修正 Repair 後結果回退、Challenge／Crack 未重算、非法部署無說明、繁中流程殘留英文、卡牌語意在小畫面被隱藏，以及 Repair 缺乏 3D 遊戲感等 P0 UX。另加入 server-side GPT-5.6 Structured Outputs gateway 與 deterministic fallback，模型只解釋已由規則引擎確定的結果，不得修改卡牌、連線、Crack、分數或勝負。公開部署、外部首次玩家測試、三分鐘影片與 Devpost 提交仍需真實外部證據，完成前不得標記為 competition-ready。

## 已完成變更

- 以 Blueprint／Slot／Connection／Challenge／Crack／Mastery 完整取代舊三戰線 Lane／Combo／Persuasion 引擎；
- 實作 Assessment Integrity 與 Fair-use Guardrails 兩條會改變必要槽位、tags、手牌與 Challenge 的 framing 路線；
- 建立 16 張雙語策展卡、6 個 Challenge、來源與限制可檢查的 Evidence；
- 實作三回合、4 手牌、3 Focus、兩次行動、替換成本與 Rebuttal 戰術；
- 完成 Home、Framing、Blueprint Preview、Build Table、回合結算、Argument X-ray 與 Guided Repair；
- 將 Framing Workshop 重建為四步「提問風暴校準站」：每次只顯示一個決策，依序鎖定行為、場景、勝利條件與立場，透過四節點路線與 0/4–4/4 清晰度呈現進度；
- 每個 framing 選項加入具體例子、規則後果與 Nova 即時回饋，底部任務句隨答案逐步成形，四步完成前 Blueprint 保持鎖定；
- 移除繁中流程的硬編碼英文主張，Framing 的主張、選項、例子、回饋、進度與操作文字皆依 active locale 顯示；
- 將主選單重建為全幅 3D Idea Archipelago，使用多座浮島、可辨識地標、路徑節點、3D Coach Nova、任務 ticket 與場景標籤；
- 將 Blueprint Preview／Build Table 重建為模型優先的 Argument Workshop，規則、提問、回合、Focus、佇列與手牌只占畫面邊緣；
- 將 Claim／Reason／Evidence／Warrant／Boundary 分別建成 Beacon Hall、Logic Workshop、Evidence Observatory、Inference Bridge 與 Guardrail Garden；空槽先顯示較小、霧面且完全不透明的施工模型，出牌後以成形動畫換成具完整材質的實體建築；
- 匯入 Kenney Nature Kit、Fantasy Town Kit、Space Kit 與 Prototype Kit 的 31 個選定 GLB 與 2 張外部材質，保存四份原始 CC0 授權並建立 manifest／Credits；
- 將 X-ray 重建為具 1–3 星、Mastery、Architect Rank 與獎勵的關卡結果；完成的五座 3D 紀念物保持為結算主體，僅以底部小型 legend 標示卡名，Repair 則延續同一競技場體驗；
- 加入延遲載入的 Three.js WebGL 呈現層：GLTFLoader、ACES tone mapping、即時光影與陰影、天空 shader、海面、雲、群島、模型 props、鏡頭視差與 reduced-motion 降級；
- 採用明亮 miniature academy 美術：天空藍、草綠、暖沙、珊瑚、金色、海軍藍 HUD、Fredoka／Nunito Sans 字體與玩具式厚邊／位移陰影；
- 建立桌機／方形畫面的可讀字級下限：正文至少 14 px、互動標籤至少 12 px、輔助資料至少 10 px；只有高度受限的手機橫向 HUD 可使用更小的壓縮字級；
- 保留 DOM 手牌與槽位作為可操作層，WebGL 不得修改合法部署、Focus、Crack、Mastery 或勝負；WebGL 初始化失敗時顯示明確降級狀態；
- 加入點擊選槽、drag-and-drop、鍵盤焦點、reduced motion、Web Audio、靜音、繁中與手機橫向版；
- 補上 Rebuttal 戰術測試、framing 判準對任務的可見影響、Evidence modal 的 Escape／焦點行為與藍圖槽位語音標籤；
- 將手機橫向 Build Table 改為精簡 HUD、縮小模型標牌與 122px 手牌 dock，維持單一 viewport 且不產生水平 overflow；
- 修正成功結果仍導向 repair 的 UX 矛盾，並讓 repair 完成狀態清楚可辨；
- 完成 10 個 Vitest 規則測試與 6 條 Playwright 玩家流程；
- 同步 README、PRD、Roadmap、素材／平台文件與產品總覽。

## 驗證

- `npm run typecheck`：通過；
- `npm test`：1 個檔案、10 個測試全部通過；
- `npm run build`：Vite production build 成功（主程式 gzip 81.62 kB、延遲載入 Arena3D gzip 162.88 kB、CSS gzip 28.42 kB）；
- `npm run test:e2e`：6 條流程全部通過，並直接驗證 WebGL context 與 canvas 尺寸；涵蓋四關逐步解鎖、完整繁中內容、替代 framing 路線、完整藍圖、語意裂痕與 repair、1080×1080、手機橫向、鍵盤部署、modal Escape、直向提示與 console error 檢查；
- 視覺檢查 `artifacts/architect-calibration-zh.png`、`architect-arena-home.png`、`architect-arena-preview.png`、`architect-arena-build.png`、`architect-arena-clash.png`、`architect-arena-preview-zh.png`、`architect-arena-build-zh.png`、`architect-complete.png`、`architect-repair.png` 與 `architect-phone-build.png`；
- 1080×1080 Preview／Build 截圖確認未建造施工模型為完全不透明，具正常深度遮擋、投影與接觸陰影；
- 1080×1080 Preview／Build 截圖確認任務正文、Coach 提問、模型名稱、必要模組與操作文字符合桌機字級下限且未互相遮擋；
- 三個 Evidence URL 已核對可到達 AERA／APA／NCME 與 UNESCO 官方頁面，標題、發布者與年份相符；
- `git diff --check`：通過。

## 剩餘風險

- 已完成 CC0 模型整合與授權紀錄；仍需在低階手機驗證 31 個小型 GLB 平行載入、GPU memory 與首次場景 ready time；
- 尚無同步 PvP；需以首次玩家測試確認 Coach Nova 的親和力、卡牌可讀性、首次部署時間與五分鐘完成率；
- 尚無公開部署網址與真實首次玩家測試；
- GPT schemas、server gateway、runtime validation 與 request budget 尚未實作，目前使用明確的策展 fallback；
- 16 張卡的語意與難度仍需以 3–5 位外部玩家校正；
- Evidence pack 雖有來源與限制，提交前仍應逐張做內容審閱；
- 正式 iOS／Android 送審前必須重新確認當時商店政策。

## 更新流程

有意義的實作前先更新「預定變更」；完成後立即同步「已完成變更」、「驗證」與「剩餘風險」。產品行為改變時，同一批變更必須同步對應規格。
