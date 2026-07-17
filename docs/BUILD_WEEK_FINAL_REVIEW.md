# FrameShift Build Week 最終審查

狀態：`In progress`  
審查日期：2026-07-17  
Source of truth：本文件記錄競賽就緒度；產品行為以 `PRODUCT_SPEC.md` 為準，執行順序以 `ROADMAP.md` 與根目錄 `TODOS.md` 為準。

## 結論

FrameShift 已經是一個能從 Home 玩到 Repair 的明亮 3D 教育遊戲垂直切片，但**尚未 competition-ready**。目前最有價值的基礎是原創 3D 世界、deterministic 論證規則、四步 framing 與可離線完成的完整流程。最可能拉低評分的不是素材量，而是以下四個閉環尚未被完整證明：

1. GPT-5.6 尚未成為玩家看得見、可在 demo 中解釋的產品能力；
2. Repair 沒有可靠地重算 Challenge，回到 X-ray 還會顯示修復前結果；
3. 規格宣稱 `tag + scope + relation`，實作目前只有 shared tags；
4. 公開部署、首次玩家測試、英文提交材料與三分鐘有聲影片仍沒有外部證據。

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
| Technical Implementation | 6/10 | deterministic engine、單元與 E2E、Three.js 延遲載入 | GPT runtime 缺席、repair 回退、語意 schema 與 spec 不一致 | 8/10 |
| Design & UX | 7/10 | 明亮 3D 學院、完整六段流程、雙語 framing | 小字、卡牌語意被隱藏、Crack 未錨定、Repair 像 dashboard | 8.5/10 |
| Potential Impact | 6/10 | 明確教育問題、可視化論證結構 | 尚無首次玩家或學習結果證據 | 7.5/10 |
| Quality of Idea | 8/10 | framing → blueprint → challenge → repair 有辨識度 | 四個 framing 選擇實際只收斂為兩套玩法 | 8.5/10 |

## 完成度矩陣

狀態只使用 `complete`、`partial`、`missing`、`blocked`。`complete` 表示有程式、測試或可操作證據，不只是文件存在。

| 能力 | 狀態 | 現有證據 | 尚缺 |
| --- | --- | --- | --- |
| 一個教育／AI 任務 | complete | `src/game/data.ts` | 提交前內容複核 |
| Home → Framing → Preview → Build → X-ray → Repair | complete | `src/App.tsx`、E2E | Repair 前後比較仍需修正 |
| 四步 framing 校準 | complete | UI、E2E、雙語內容 | 外部玩家理解證據 |
| framing 改變玩法 | partial | 兩條 Blueprint 路線 | `side`／`criterion` 對手牌、Challenge、評分的影響不足 |
| 16 張卡、6 個 Challenge、3 回合規則 | complete | data、engine、unit tests | 內容難度校正 |
| tag／scope／relation 語意規則 | partial | shared-tag connection | `scope` 不存在；`relation` 未參與 engine |
| Challenge 與 Rebuttal | complete | engine、tests | UI 需更清楚預告反制方式 |
| Crack 錨定到受攻擊位置 | missing | 只有回合 overlay | 槽位／連線的持久裂痕與非顏色標示 |
| 非法部署即時原因 | missing | engine 有英文錯誤字串 | UI 目前靜默 return；需雙語、可存取回饋 |
| X-ray 與 deterministic Mastery | complete | engine、UI | GPT 解釋與 evidence 方法欄位 |
| Repair 正確重算與前後比較 | partial | 可替換一張卡 | Challenge 重算、X-ray 保存 repaired board、前後原因 |
| 明亮 3D 主選單／Preview／Build／X-ray | complete | Three.js、GLB、視覺證據 | loading rescue、低階裝置量測 |
| 3D Repair Duel | missing | Repair 為 2D 選單 | 延續同一模型世界與修復動畫 |
| 全旅程繁中／英文切換 | partial | framing 完整 | Preview、Build、X-ray、Repair 尚有硬編碼英文 |
| 桌面、手機橫向、鍵盤、reduced motion | partial | E2E 有覆蓋 | safe-area、焦點 trap／restore、較大輔助文字 |
| GPT-5.6 server gateway | missing | 只有策展 fallback | Structured Output、timeout、runtime validation、可見 UI |
| 公開 demo URL | missing | 本機可運作 | 部署與 smoke test |
| 3–5 位首次玩家測試 | missing | 無外部資料 | 首次部署時間、完成率、連線理解、repair 改善 |
| 英文 README／Devpost／有聲影片／Session ID | missing | 中文文件與 repository 存在 | 完整提交包 |
| 素材來源與授權 | complete | `CREDITS.md`、manifest、licenses | 提交文案引用 |

## P0：截止前必須完成

### P0-1 — 關閉 Repair 學習閉環

- 每次替換後，按原 Challenge 與原戰術行動重新計算 answered／Crack；
- X-ray 必須顯示 repaired board，不能返回舊的 `turns` review；
- 顯示 before／after 卡片、有效連線、Crack、Mastery 與一句原因；
- 補單元與 E2E：修正 Evidence 後，對應 Crack 必須消失且返回 X-ray 不回退。

完成證據：unit、E2E、修復前後截圖。

### P0-2 — 讓核心規則能被玩家理解

- 卡牌 statement／effect 不可在主要桌面 viewport 完全消失；
- 選中卡牌時顯示「Nova 掃描」：內容、用途、可放位置、預計建立的連線；
- 非法槽位顯示雙語白話原因並以 `role=status`／`aria-live` 宣告；
- 每個 Crack 錨定到具體 slot 或 connection，圖示與文字不能只靠紅色；
- 將繁中流程殘留的英文 HUD 與結果文字全部移入 locale dictionary。

完成證據：桌面／1080×1080／手機橫向截圖與 locale E2E。

### P0-3 — 做出可展示的 GPT-5.6 wow moment

- server-side gateway，API key 不進 browser；
- 使用 Responses API 與 Structured Outputs；
- GPT 只接收 sanitized deterministic snapshot，只回傳教練解釋；
- protected fields：card IDs、slot legality、connections、Cracks、Mastery、完成狀態不可被模型改寫；
- timeout、refusal、invalid output、無 key、offline 全部回到策展 fallback，主流程不可中斷；
- demo 至少清楚展示一次「同一份規則結果，GPT 依玩家 framing 解釋最強連線與最小修復」。

完成證據：API contract tests、fallback E2E、README 架構與實際 demo。

### P0-4 — 公開與驗證

- 部署公開 HTTPS URL；
- 無登入完成完整流程，桌面與手機至少各一次 smoke test；
- 3–5 位首次玩家在沒有開發者提示下測試；
- 記錄首次合法部署時間、是否在五分鐘內完成、能否說明一條連線、repair 是否改善；
- 將真實結果填回本文件，不得用設計目標冒充成效。

完成證據：URL、日期化測試表、問題與修正 commit。

### P0-5 — 提交包

- README 增加英文摘要、setup、architecture、GPT-5.6、Codex、fallback、license 與 Build Week change log；
- 錄製不超過 3:00 的公開 YouTube voiceover demo；
- 準備 Education 類別英文 Devpost 文案與 thumbnail；
- repo 公開且含 LICENSE，或完成官方評審存取；
- 從主要 Codex task 執行 `/feedback` 並保存 Session ID；
- 截止前至少預留一小時做無痕視窗最終驗證與提交。

## P1：明顯提高可信度

1. 真正實作 `scope` 與 `relation` schema／連線測試；若時間不足，從現行規格刪除這項「已實作」敘述並列為 after Build Week。
2. 建立 typed `EventLog`，讓 UI、replay、GPT 解釋讀取同一份事件資料。
3. 完成雙語 loading、WebGL failure、API timeout、offline rescue，提供重試或繼續離線按鈕。
4. Evidence 加上 method／scope，且 X-ray 能看到來源適用限制。
5. 加上 `env(safe-area-inset-*)`、modal focus trap／restore、44px 主要觸控目標。
6. 量測低階手機場景 ready time、GLB 請求數、bundle 與 WebGL memory；必要時合併或延遲次要模型。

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
| 3D 載入中 | Nova 正在搭建學院＋進度／簡短提示 | 繼續等待；DOM 規則仍可讀 | 是 | E2E 延遲載入 |
| WebGL 初始化失敗 | 雙語 2D fallback，不是空白畫布 | 繼續遊戲／重試 3D | 是 | mock context failure |
| 無 `OPENAI_API_KEY` | 「Nova 使用離線教案」 | 繼續完整流程 | 是 | server contract test |
| GPT timeout／offline | 已策展的 mission／X-ray／repair 文案 | 重試 AI 或繼續離線 | 是 | API + E2E |
| GPT refusal／schema invalid | 不顯示原始模型文字 | 自動 fallback | 是 | schema tests |
| 非法部署 | 具體槽位原因與可放位置 | 選另一槽或卡片 | 是 | unit + E2E |
| Repair 無改善 | 明確顯示哪些 Crack 未消失及原因 | 換另一張 module | 是 | unit + E2E |
| 手機直向 | 友善旋轉提示 | 旋轉或使用簡化說明 | 是 | viewport E2E |
| 重整頁面 | MVP 可從頭開始；不可宣稱已保存 | 重新開始 | 是 | 文件一致性 |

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

