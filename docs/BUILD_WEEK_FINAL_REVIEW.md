# FrameShift Build Week 最終審查

狀態：`In progress`  
審查日期：2026-07-21
Source of truth：本文件記錄競賽就緒度；產品行為以 `PRODUCT_SPEC.md` 為準，執行順序以 `ROADMAP.md` 與根目錄 `TODOS.md` 為準。

## 結論

FrameShift 的 repository 內部產品閉環已從「可玩垂直切片」提升為一個完整、明亮、雙語的 3D 教育遊戲：Repair 會重新評估原 Challenge 並保存結果、選牌與非法部署有白話回饋、tag／scope／relation 共同決定連線、Evidence 顯示方法與適用邊界、WebGL 失敗仍可玩、Crack 錨定具體模組／連線、GPT-5.6 教練 gateway 有嚴格權限邊界，英文與繁中旅程都有瀏覽器證據。

專案已公開部署，但仍**尚未 competition-ready**，因為最後的 submission blockers 是不能由本機程式碼假裝完成的外部 gate；另有 typed EventLog 與低階實機效能兩項誠實 P1，但目前沒有證據顯示它們會阻斷主流程：

1. gateway 已完成，但尚未在最終公開環境以真實 `OPENAI_API_KEY` 保存一次成功 response ID；
2. 公開 HTTPS URL 已上線，但尚缺無登入完整 smoke 與 3–5 位首次玩家的真實結果；
3. Devpost 英文 draft、thumbnail、Codex Session ID、實際 gameplay 素材與真人旁白稿已完成；尚缺使用者錄音、HyperFrames final、公開 YouTube 與正式提交。

本輪的策略是保住已完成且有辨識度的核心，先修學習閉環、可理解性與競賽證據，不在截止前擴張成第二議題、帳號、多人或原生 App。

## 官方競賽約束

以下項目已用官方頁面重新核對：

- 截止時間是 **2026-07-21 17:00 PDT**，即 **2026-07-22 09:00 JST／08:00 台北時間**；若其他頁面有差異，以 [Official Rules](https://openai.devpost.com/rules) 為準。
- 本專案應投 **Education**，且只能選一個類別。
- 評分為 Technical Implementation、Design & User Experience、Potential Impact、Quality of the Idea 四項等權；同分時技術實作優先。[OpenAI Build Week](https://openai.com/build-week/)
- 官方 FAQ 要求 Codex 與 GPT-5.6 都是有意義的作品組成，而不是裝飾性提及；README、demo 與程式碼都應能指出它們在做什麼。[FAQ](https://openai.devpost.com/details/faqs)
- Demo 必須是公開 YouTube 影片、三分鐘內、有 voiceover，且展示可運作的產品；只有背景音樂或字幕不足以取代旁白。[FAQ](https://openai.devpost.com/details/faqs)
- README 應包含 setup／test、必要 sample data、Codex 貢獻與關鍵決策、GPT-5.6 整合；提交時還要提供主要 Codex 開發 task 的 `/feedback` Session ID。[FAQ](https://openai.devpost.com/details/faqs)
- Repository 必須公開並包含適當授權，或明確開放給官方指定評審帳號；第三方素材與授權必須揭露。[Official Rules](https://openai.devpost.com/rules)

「透過 Codex 使用 GPT-5.6」與「產品 runtime 呼叫 GPT-5.6」在官方文字中不是完全相同的要求；本專案仍選擇加入 server-side 產品整合，因為它能讓評審直接看見 GPT 對 framing、X-ray 與 repair 的價值，也比只在開發過程提到模型更有競爭力。規則引擎仍是唯一權威來源。

## 競賽評分預估

這不是官方分數，而是依目前 repository 證據做的內部 gate。

| 評分面向 | 現況 | 優勢 | 主要失分點 | 提交目標 |
| --- | --- | --- | --- | --- |
| Technical Implementation | 8.5/10 | deterministic repair 重算、tag／scope／relation、35 tests、8 E2E、server-only GPT-5.6 Structured Outputs、WebGL rescue、3D asset cache | production authenticated call 與低階實機量測未驗證 | 8.5/10 |
| Design & UX | 9/10 | 明亮 3D 學院、完整 3D Repair、三步回合導引、證據透鏡、雙語全旅程、focus／touch regression | 低階手機實測與首次玩家證據仍缺 | 9/10 |
| Potential Impact | 6/10 | 明確教育問題、可視化論證結構與可比較 repair | 尚無首次玩家或學習結果證據 | 7.5/10 |
| Quality of Idea | 8.5/10 | framing → blueprint → challenge → repair 有辨識度，立場／判準真實改變內容 | 仍只有一個策展主題 | 8.5/10 |

## 完成度矩陣

狀態只使用 `complete`、`partial`、`missing`、`blocked`。`complete` 表示有程式、測試或可操作證據，不只是文件存在。

| 能力 | 狀態 | 現有證據 | 尚缺 |
| --- | --- | --- | --- |
| 一個教育／AI 任務 | complete | `src/game/data.ts` | 提交前內容複核 |
| Home → Framing → Preview → Build → X-ray → Repair | complete | `src/App.tsx`、8 E2E | 外部首次玩家理解證據 |
| 四步 framing 校準 | complete | UI、E2E、雙語內容 | 外部玩家理解證據 |
| framing 改變玩法 | complete | `side` 切換路線／牌組；`criterion` 改變命題、偏好與補強卡；content tests | 更多路線是賽後擴充 |
| 16 張卡、6 個 Challenge、3 回合規則 | complete | data、engine、unit tests | 內容難度校正 |
| tag／scope／relation 語意規則 | complete | `Card.scope`／`Card.relation`、curated compatibility、scope/relation mismatch tests、玩家可見失敗原因 | 外部內容難度校正 |
| Challenge 與 Rebuttal | complete | engine、tests | UI 需更清楚預告反制方式 |
| Crack 錨定到受攻擊位置 | complete | slot／connection marker、圖示、文字、E2E | — |
| 非法部署即時原因 | complete | typed reason code、雙語 `aria-live`、E2E | — |
| X-ray 與 deterministic Mastery | complete | engine、UI、Evidence method／scope／limitation lens | 真實玩家是否理解 |
| Repair 正確重算與前後比較 | complete | `reevaluateChallenges`、before/after comparison、返回 X-ray E2E | — |
| 明亮 3D 主選單／Preview／Build／X-ray | complete | Three.js、GLB、雙語 loading、WebGL 2D rescue、視覺與 E2E 證據 | 低階裝置量測 |
| 3D Repair Duel | complete | 同一 Argument Workshop、比較面板、repair cards、desktop／phone screenshot | — |
| 全旅程繁中／英文切換 | complete | 中文成功全旅程、reload persistence、英文 E2E | — |
| 桌面、手機橫向、鍵盤、reduced motion | partial | E2E、safe-area、可讀字級、非顏色狀態、modal focus trap／restore、44 px 主要觸控 audit | 低階實機 |
| GPT-5.6 server gateway | partial | Responses API、GPT-5.6 Structured Outputs、13 tests、可見 fallback UI | 公開環境真實成功 call 與 response ID |
| 公開 demo URL | partial | `https://frameshift-argument-architect.vercel.app`；Home 200；API fallback JSON 正常 | 無登入完整 desktop／phone smoke |
| 3–5 位首次玩家測試 | missing | 無外部資料 | 首次部署時間、完成率、連線理解、repair 改善 |
| 英文 README／Devpost／有聲影片／Session ID | partial | README、Devpost 英文 draft、thumbnail、Session ID、gameplay capture、真人逐字稿 | 真人錄音、HyperFrames final、公開 YouTube URL與正式 Devpost submission |
| 素材來源與授權 | complete | `CREDITS.md`、manifest、licenses | 提交文案引用 |

## P0：截止前必須完成

### P0-1 — 關閉 Repair 學習閉環（完成）

- 每次替換後，按原 Challenge 與原戰術行動重新計算 answered／Crack；
- X-ray 必須顯示 repaired board，不能返回舊的 `turns` review；
- 顯示 before／after 卡片、有效連線、Crack、Mastery 與一句原因；
- 補單元與 E2E：修正 Evidence 後，對應 Crack 必須消失且返回 X-ray 不回退。

完成證據：`523ac18`、`855ed3f`；35/35 unit／contract tests、Repair E2E、desktop／phone 修復前後截圖。錯誤 Evidence 會由 64 分、1 Crack 修復為 94 分、0 Crack，返回 X-ray 不回退。

### P0-2 — 讓核心規則能被玩家理解（完成）

- 卡牌 statement／effect 不可在主要桌面 viewport 完全消失；
- 選中卡牌時顯示「Nova 掃描」：內容、用途、可放位置、預計建立的連線；
- 非法槽位顯示雙語白話原因並以 `role=status`／`aria-live` 宣告；
- 每個 Crack 錨定到具體 slot 或 connection，圖示與文字不能只靠紅色；
- 將繁中流程殘留的英文 HUD 與結果文字全部移入 locale dictionary。

完成證據：`855ed3f`；桌面／1080×1080／手機橫向截圖，非法 Claim → Evidence E2E，完整繁中成功旅程與語言 reload E2E。

### P0-3 — 做出可展示的 GPT-5.6 wow moment（程式完成；production 證據待補）

- server-side gateway，API key 不進 browser；
- 使用 Responses API 與 Structured Outputs；
- GPT 只接收 sanitized deterministic snapshot，只回傳教練解釋；
- protected fields：card IDs、slot legality、connections、Cracks、Mastery、完成狀態不可被模型改寫；
- timeout、refusal、invalid output、無 key、offline 全部回到策展 fallback，主流程不可中斷；
- demo 至少清楚展示一次「同一份規則結果，GPT 依玩家 framing 解釋最強連線與最小修復」。

完成證據：`9f305b0`；13 個 API contract／client／gateway tests、fallback E2E、README 架構與可見 Coach Nova UI。尚缺：在公開環境保存一次真實 GPT-5.6 response ID，並在 demo 同時展示成功與 fallback。

### P0-4 — 公開與驗證（deployment 完成；外測待完成）

- ~~部署公開 HTTPS URL；~~ 2026-07-21 完成：`https://frameshift-argument-architect.vercel.app`；
- 無登入完成完整流程，桌面與手機至少各一次 smoke test；
- 3–5 位首次玩家在沒有開發者提示下測試；
- 記錄首次合法部署時間、是否在五分鐘內完成、能否說明一條連線、repair 是否改善；
- 將真實結果填回本文件，不得用設計目標冒充成效。

完成證據：URL、日期化測試表、問題與修正 commit。

### P0-5 — 提交包（本機內容完成；公開與 submit 待完成）

- README 增加英文摘要、setup、architecture、GPT-5.6、Codex、fallback、license 與 Build Week change log；
- 實際 gameplay 與 AI 配音節奏草稿已完成；final 改用 HyperFrames＋使用者真人旁白，總長仍須不超過 3:00；
- ~~準備 Education 類別英文 Devpost 文案與 thumbnail；~~ draft 與 thumbnail 已完成；待 production／YouTube URL 與正式 submit；
- repo 公開且含 LICENSE，或完成官方評審存取；
- 從主要 Codex task 執行 `/feedback` 並保存 Session ID；
- 截止前至少預留一小時做無痕視窗最終驗證與提交。

### 剩餘關鍵路徑

| 順序 | 下一步 | 完成證據 | 是否可平行 |
| --- | --- | --- | --- |
| 1 | 設定 production server-only key | 真實 GPT response ID | 否；authenticated evidence 依賴它 |
| 2 | 無痕桌面＋手機 smoke test | 成功與 fallback 各一局、console／network 紀錄 | 可和上傳影片平行 |
| 3 | 3–5 位首次玩家測試 | 下方表格、三大阻塞、必要修正 commit | 可由多人平行 |
| 4 | 只修外測前三大阻塞 | regression tests、before/after screenshot | 否；修完再提交 |
| 5 | 合成 HyperFrames 真人旁白 demo 並補 Devpost URLs | 公開 YouTube、完整 submission draft | 可部分平行 |
| 6 | 最終規則／授權／repo access／Session ID audit 與 submit | checklist 全綠、Devpost confirmation | 最後執行 |

## P1：明顯提高可信度

1. ~~真正實作 `scope` 與 `relation` schema／連線測試。~~ 完成：`e44123f`；shared tag、scope subset、relation compatibility 與失敗原因均有規則與測試。
2. 建立 typed `EventLog`，讓 UI、replay、GPT 解釋讀取同一份事件資料。
3. ~~完成雙語 loading、WebGL failure、API timeout、offline rescue，提供重試或繼續離線按鈕。~~ 完成：`e44123f`；WebGL 初始化失敗顯示可操作 2D rescue，規則與 Home → Framing 仍可使用。
4. ~~Evidence 加上 method／scope，且 X-ray 能看到來源適用限制。~~ 完成：`e44123f`。
5. ~~`safe-area`、非顏色狀態、modal focus trap／restore 與 44px 主要觸控目標 audit。~~ 完成：`e44123f`；低階實機仍列在效能項目。
6. GLB prototype cache 與未使用 asset pruning 已把完整旅程降為每頁 26 個模型載入；仍需量測低階手機場景 ready time、637.1 kB raw／163.4 kB gzip 3D chunk 與 WebGL memory。

## P2：賽後再做

- 第二議題、更多卡池與第二名 Examiner；
- 本機進度／帳號／跨裝置同步；
- 可分享 Blueprint Card；
- 教師後台、班級報告與前後測；
- Capacitor、App Store／Play Store；
- UGC、互審或同步 PvP。

## Failure／Rescue Registry

| 情境 | 玩家看見什麼 | 可執行動作 | 規則資料是否安全 | 驗證 |
| --- | --- | --- | --- | --- |
| 3D 載入中 | 雙語「Nova 正在搭建想法世界」與可見載入狀態 | 繼續等待；規則不依賴模型 | 是 | Suspense UI＋E2E |
| WebGL 初始化失敗 | 雙語、明亮的 2D 想法世界與 Nova 說明 | 繼續遊戲／重試 3D | 是 | mock context failure E2E＋`architect-webgl-rescue.png` |
| 無 `OPENAI_API_KEY` | 「離線教練」與固定教案 | 繼續完整流程 | 是 | gateway contract＋E2E |
| GPT timeout／offline | deterministic mission／X-ray／repair 教練 | 重試 Nova 或繼續離線 | 是 | client／gateway tests＋E2E |
| GPT refusal／schema invalid | 不顯示原始模型文字 | 自動 fallback | 是 | 13 個 AI tests |
| 非法部署 | 具體槽位原因與可放位置 | 選另一槽或卡片 | 是 | unit + E2E |
| Repair 無改善 | 明確顯示哪些 Crack 未消失及原因 | 換另一張 module | 是 | unit + E2E |
| 手機直向 | 友善旋轉提示 | 旋轉或使用簡化說明 | 是 | viewport E2E |
| 重整頁面 | 任務從頭開始，但所選語言會保存 | 重新開始 | 是 | locale reload E2E |

## First-player 測試表

在完成公開部署後填寫；未填前，「五分鐘完成」只能寫成設計目標。

| 玩家 | 裝置 | 首次合法部署 | 完整局時間 | 能說明一條連線 | Repair 有改善 | 最大阻塞 |
| --- | --- | ---: | ---: | --- | --- | --- |
| P1 | 待測 | — | — | — | — | — |
| P2 | 待測 | — | — | — | — | — |
| P3 | 待測 | — | — | — | — | — |
| P4 | 待測 | — | — | — | — | — |
| P5 | 待測 | — | — | — | — | — |

## 決策紀錄

| 決策 | 理由 | 放棄的選項 |
| --- | --- | --- |
| 規則引擎永遠 authoritative | 可重播、可測試、避免 AI 改寫分數或「判真理」 | 讓 GPT 直接裁判勝負 |
| GPT 優先用於 X-ray／repair 教練 | 玩家能直接比較 deterministic 結果與個人化解釋 | 在每個按鈕旁加入無意義 AI 文案 |
| 截止前只保留一個主題 | 內容可信度與學習閉環比卡量重要 | 快速堆第二主題 |
| 先 Web 公開 demo | 最符合評審測試與錄影穩定性 | 截止前封裝原生 App |
| Repair 必須延續 3D 世界 | 它是學習 payoff，不應退回設定 dashboard | 保留舊 2D replacement menu |
| 沒有外部證據就標記 `partial`／`missing` | 避免文件把設計目標當成果 | 用「大致完成」掩蓋 exit gate |

## Definition of Competition-ready

只有以下全部成立才可把本文件狀態改為 `Shipped`：

- 所有 P0 有程式、測試或外部證據；
- 沒有已知會阻斷主流程的 P0／P1 bug；
- 公開 URL 在無痕視窗、桌面與手機可完成；
- GPT 成功與 fallback 兩條路都可完成；
- README、PRD、Roadmap、CODEX、影片與實作一致；
- 公開有聲 demo ≤ 3:00；
- Devpost、repository access、授權與 `/feedback` Session ID 已完成；
- 至少 3 位首次玩家的結果已如實記錄。
