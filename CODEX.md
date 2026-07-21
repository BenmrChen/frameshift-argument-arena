# OpenAI Build Week 專案記憶

最後更新：2026-07-21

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
- `src/Arena3D.tsx`：延遲載入的 Three.js Idea Archipelago／Argument Workshop、GLB loader、即時光影、3D Coach Nova、五座論證紀念物、不透明施工模型、鏡頭視差、部署成形動畫，以及 WebGL 初始化／context loss 的可操作 2D rescue。
- `src/styles.css`：model-first 遊戲構圖、玩具式 HUD／按鈕、低覆蓋模型標牌、手牌 dock、Fredoka／Nunito Sans 字體、響應式與可存取狀態。
- `src/game/types.ts`：Blueprint、Card、CardScope、CardRelation、Challenge、Board、TurnResult、BlueprintReview 等型別。
- `src/game/data.ts`：兩條 Blueprint、16 張卡、6 個 Challenge、固定手牌與來源資料。
- `src/game/engine.ts`：合法部署、Focus、tag／scope／relation 連線、Crack、Mastery、repair 的純函式引擎。
- `src/game/engine.test.ts`、`src/game/data.test.ts`：規則、repair closure、framing consequence 與內容可完成性測試。
- `src/ai/`：GPT 教練 contracts、sanitized snapshots、browser client、deterministic fallback 與測試。
- `api/coach.ts`：server-only Responses API／GPT-5.6 Structured Outputs gateway。
- `e2e/game-flow.spec.ts`、`e2e/accessibility-rescue.spec.ts`：8 條玩家瀏覽器流程與桌機、1080×1080 繁中、手機、focus／touch 及 WebGL failure 視覺證據。
- `docs/PRODUCT_SPEC.md`：現行產品行為與驗收。
- `docs/ROADMAP.md`：提交前 GPT gateway、部署、外部測試與賽後方向。
- `docs/ASSET_AND_CARD_GUIDE.md`、`docs/PLATFORM_AND_RELEASE.md`：內容、美術、可存取性與發布邊界。
- `DESIGN.md`、`CREDITS.md`、`docs/asset-manifest.csv`：視覺系統、第三方素材來源與授權紀錄。

## 當前架構與邊界

- React／TypeScript／Vite 響應式 Web App；Three.js WebGL 呈現層以 dynamic import 延遲載入；
- 規則核心不依賴 UI、模型或網路，相同輸入產生相同結果；
- GPT-5.6 gateway 已實作 `mission-brief`、`argument-xray`、`repair-coaching` 三種 explanation-only task；無 key、timeout、refusal、rate-limit 或 invalid schema 時由策展 fallback 接手；
- 模型只接收 sanitized deterministic snapshot；回應 schema 不含 card placement、connection、Crack、Mastery 或 completion 的可寫欄位；
- 合法部署、連線、Crack、Mastery 和結果只能由 deterministic engine 決定；
- 不使用 AWS 服務圖示、Card Clash 卡面或品牌素材；3D 場景由原創幾何／構圖與 Kenney CC0 GLB 零件組成，DOM 手牌與透明槽位命中區仍是互動及可存取性權威層。

## Build 與執行

- 安裝：Node.js 20.19+，`npm ci`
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

Repository 內的產品 P0 與公開 Vercel deployment 已完成。下一批工作只處理剩餘外部 gate 與兩個誠實的內部 P1：production API key／真實 GPT-5.6 response evidence、桌面／手機無痕 smoke、3–5 位首次玩家、外測前三大阻塞、公開 YouTube／Devpost submit、typed EventLog 與低階裝置效能。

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
- Repair 會用 repaired board 重新評估所有原 Challenge，列出 resolved／introduced Crack，返回 X-ray 後不回退；
- 將 Repair 重建成同一 3D Workshop 的 before／after 遊戲場景，清楚顯示 64→94、1 Crack→0 Crack、換卡與原因；
- 加入 typed deployment error、雙語 `aria-live`、Nova Scan、卡牌 statement、Crack slot／connection 錨點；
- 以 shared semantic tag、scope subset 與 relation compatibility 共同判定三條核心連線，並在藍圖標示想法／範圍／推論不合；
- Evidence 增加雙語 method／scope metadata，詳情與 X-ray 的證據透鏡顯示方法、來源範圍與限制；
- Build 手牌列加入「選牌 → 放槽 → 確認部署」三步狀態導引；WebGL 無法初始化或 context lost 時顯示明亮雙語 2D rescue，可繼續玩或重試 3D；
- Details 與回合結算 dialog 完成 focus trap／restore，手機橫向主要操作具 44 px 觸控目標；
- 讓 `side` 真正切換路線／牌組／Challenge，`criterion` 改變命題、偏好與第三回合補強卡，統一 `enforceability` tag；
- 完成 server-only GPT-5.6 Responses API gateway、Structured Outputs、sanitized snapshot、權限邊界、visible fallback 與 13 個 AI tests；
- 完成全旅程繁中、語言偏好 reload、動態 `html lang` 與英文 leakage E2E；
- 3D GLB prototype 改為 module-level promise cache，刪除 5 個未使用載入項，完整旅程不再每個畫面重 parse；
- 完成 5 個 Vitest 檔案、35 個 unit／contract tests 與 8 條 Playwright 玩家流程；
- 同步 README、PRD、Roadmap、素材／平台文件與產品總覽。
- 以 Vercel 帳號 `mingrenchen16-1310` 公開部署 `https://frameshift-argument-architect.vercel.app`；修正 TypeScript 7 serverless builder 相容性與 Node ESM contract import，production `/api/coach` 不再 crash；
- 建立 Devpost project `https://devpost.com/software/debate-arena-37oexd` 的英文 write-up、Built with、公開 repository 與 thumbnail，並記錄 Education 類別及 Codex Session ID；
- 產生含實際 Home → Calibration → Build → X-ray／Repair 旅程的 2:42.491 AI 配音節奏草稿；final 改用 HyperFrames 動態編排與使用者真人旁白，錄音稿為 `docs/DEMO_VOICEOVER_SCRIPT.md`。

## 驗證

- `npm run typecheck`：通過；
- `npm test`：5 個檔案、35 個測試全部通過；
- `npm run build`：Vite production build 成功（主程式 351.32 kB／gzip 108.65 kB、延遲載入 Arena3D 637.06 kB／gzip 163.40 kB、CSS 162.64 kB／gzip 33.33 kB）；
- `npm run test:e2e`：8 條流程全部通過；涵蓋非法部署理由、完整成功、scope／relation 語意裂痕→repair→返回 X-ray、替代 framing、完整繁中與 reload、1080×1080、desktop／phone Repair、手機橫向、三步回合導引、鍵盤部署、modal focus trap／restore、44 px 主要觸控目標、直向提示、WebGL 初始化失敗 2D rescue 與 console error 檢查；
- 視覺檢查 `artifacts/architect-calibration-zh.png`、`architect-arena-home.png`、`architect-arena-preview.png`、`architect-arena-build.png`、`architect-arena-clash.png`、`architect-arena-preview-zh.png`、`architect-arena-build-zh.png`、`architect-complete-zh.png`、`architect-repair.png`、`architect-phone-guide.png` 與 `architect-webgl-rescue.png`；
- 1080×1080 Preview／Build 截圖確認未建造施工模型為完全不透明，具正常深度遮擋、投影與接觸陰影；
- 1080×1080 Preview／Build 截圖確認任務正文、Coach 提問、模型名稱、必要模組與操作文字符合桌機字級下限且未互相遮擋；
- 三個 Evidence URL 已核對可到達 AERA／APA／NCME 與 UNESCO 官方頁面，標題、發布者與年份相符；
- `git diff --check`：通過。
- Vercel production：Home 回 `200 text/html`；有效 `/api/coach` request 在未設定 key 時回結構化 `503 NOT_CONFIGURED`，主流程可轉 deterministic fallback；deployment `dpl_5bXitjPAUg7jx77JaHXTCdwZwVrG`；
- 最新 runtime 修正後 `npm test`：35/35 通過；`npm run build`：通過；PR #3 已 merge 到 main (`40d6ae`)。

## 剩餘風險

- 已完成 CC0 模型整合、授權紀錄與 prototype cache；目前載入 26 個 GLB，仍需在低階手機驗證 GPU memory 與首次場景 ready time；
- 尚無同步 PvP；需以首次玩家測試確認 Coach Nova 的親和力、卡牌可讀性、首次部署時間與五分鐘完成率；
- 公開部署已完成；尚缺無登入 desktop／phone 完整 smoke 與真實首次玩家測試；
- GPT schemas、gateway、runtime validation、request budget 與 fallback 已實作；production 尚未設定 `OPENAI_API_KEY`，因此仍無真實 authenticated response ID；
- 最終影片尚待使用者錄音、HyperFrames 合成與公開 YouTube；Devpost 正式 submit 尚未完成；
- UI、replay 與 GPT snapshot 尚未共用版本化 typed EventLog；目前 deterministic review 仍從 turns／board state 計算；
- 16 張卡的語意與難度仍需以 3–5 位外部玩家校正；
- Evidence pack 雖有來源與限制，提交前仍應逐張做內容審閱；
- 正式 iOS／Android 送審前必須重新確認當時商店政策。

## 更新流程

有意義的實作前先更新「預定變更」；完成後立即同步「已完成變更」、「驗證」與「剩餘風險」。產品行為改變時，同一批變更必須同步對應規格。
