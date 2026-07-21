# 交付 Roadmap

狀態：Phase 1 可玩垂直切片完成；exit gate 未通過，Phase 2 competition-ready 收尾進行中

最後更新：2026-07-21

## 執行原則

每個 Phase 必須通過 exit gate，才能開始選配工作。進度落後時，先減少卡牌與藍圖數量，不犧牲規則可理解性、determinism 與證據可信度。

## Phase 0：方向重置與文件鎖定（完成）

**成果：** 團隊不再把舊版三戰線玩法當成現行規格。

交付內容：

- Argument Architect 中文 PRD；
- 藍圖、槽位、連線、Challenge、Crack 與 Mastery 規則；
- 卡牌／內容權責與 evidence policy；
- 舊程式轉換邊界；
- 同步的 README、HTML 產品總覽與 `CODEX.md`。

Exit gate：

- 所有文件對名稱、玩家流程、藍圖槽位、回合資源、完成條件、AI 權限與 non-goals 描述一致；
- README、PRD 與 `CODEX.md` 對已實作功能與剩餘風險描述一致。

## Phase 1：無 AI 的藍圖核心（partial）

**成果：** 已有一個不依賴模型、可完整玩完並通過英文／繁中瀏覽器旅程的論證建構垂直切片；Repair comparison、Challenge 重算、非法部署回饋與 tag／scope／relation 連線已完成。公開部署、typed EventLog 與外部測試尚未通過，因此 Phase 1 不標記 complete。

### 必做

- 定義 `Blueprint`、`Slot`、`Connection`、`Challenge`、`Crack`、`Card` 與 `EventLog` schema；
- 一個教育／AI 主題與兩條 framing 藍圖；
- 12–16 張固定內容卡；
- 五種槽位、空間相容性與 tag／scope／relation 連線；
- 三回合、每回合四張手牌、3 Focus、最多兩張；
- 固定 Challenge 與 Rebuttal 匹配；
- Blueprint complete／Needs repair、Crack 與 Mastery；
- Argument X-ray；
- 引導式 Repair 與修復前後比較；
- 英文預設與繁中切換；
- 公開部署。

### 工程順序

1. 為舊 `Lane`／`Persuasion` 實作寫下移除清單，不邊改邊混用兩套規則；
2. 建立新版 schemas、兩張藍圖、固定卡與 evidence fixtures；
3. 實作純函式 deterministic 部署、連線、Challenge、Crack 與 Mastery；
4. 以單元測試鎖定合法／非法部署、scope 衝突和連線失敗；
5. 建立 Home → Frame → Blueprint → Build → X-ray → Repair 畫面；
6. 使用固定 fallback 文字串起全流程；
7. 測試兩條 framing 路線與手機橫向畫面；
8. 部署公開 Web demo。

### Exit gate

- `PRODUCT_SPEC.md` 的 Phase 1 驗收標準中，除明確移到 Phase 2 的 AI Structured Output 外，其餘項目全數有程式與證據；
- 連續完成五局，沒有阻塞錯誤；
- 同一 event log 產生完全一致的槽位、連線、Crack 與 Mastery；
- 第一次看到 Build Table 的玩家，能在 30 秒內完成一次合法部署。

### 停止條件

藍圖垂直切片未完成時，不加入 GPT、第二議題、第二對手、牌組編輯、獨立卡牌插畫、帳號或 Capacitor 封裝。核心完成後已依實機回饋加入獨立的 Three.js 呈現層，但規則仍不依賴 WebGL。

## Phase 2：GPT-5.6 與 competition-ready 打磨

**成果：** AI 讓同一套 deterministic 藍圖對玩家的 framing 產生語意反應，而不接管規則。

### AI 整合（implementation complete；production evidence pending）

- `mission-brief`、`argument-xray` 與 `repair-coaching` 三種 explanation-only Structured Outputs 已完成；
- server-side gateway、runtime validation、timeout、retry、refusal／rate-limit rescue 與策展 fallback 已完成；
- AI Challenge 必須對應已存在的 challenge ID 和 target ID，不能創造新規則；
- 可信 evidence pack 與來源限制顯示；
- 不含多餘個資的 sanitized logs 與 request budget。

公開 Vercel deployment 已完成，無 key 的 production request 會正確回傳 `503 NOT_CONFIGURED` 並交由 deterministic fallback 接手。尚缺：設定 server-only key，保存一次真實 GPT-5.6 成功 response ID。`frame_analysis` 與 `adaptive_challenge` 已移到賽後評估，不阻擋本次提交。

### 產品打磨

- 槽位高亮、卡牌部署、連線建立、Challenge 與 Crack 動畫；
- 延遲載入的 Three.js WebGL 競技場、3D 對手、即時光影、戰場 mesh 與部署能量脈衝；
- 點擊選槽與 drag-and-drop 的等價操作；
- 完整 loading、empty、offline 與 error state；
- 對比、鍵盤焦點、reduced motion 與觸控尺寸；
- 穩定可錄影的 fixture mode。

已完成項目包括 3D Repair Workshop、卡牌 statement／Nova Scan、三步回合導引、Crack 錨點、Evidence method／scope／limitation、雙語錯誤、語言偏好保存、safe-area、可讀字級、WebGL hard-failure 2D rescue、modal focus trap／restore、44 px 主要觸控目標與 GLB prototype cache。仍缺低階實機效能證據。

### 影響證據

- 邀請 3–5 位首次玩家完成測試；
- 記錄首次部署時間、完成率、能否說明一條連線，以及 repair 後是否改善；
- 修正最常見的三個理解阻塞；
- 如實呈現小樣本結果，不誇大學習效果。

### 提交包

- 公開 demo URL；
- 公開或開放評審存取的 repository；
- 英文 README，包含 setup、architecture、sample data、fallback mode 與舊版轉向說明；
- 三分鐘內、含 voiceover 的公開 YouTube demo；字幕可輔助理解，但不能取代旁白；
- Codex 與 GPT-5.6 使用說明；
- `/feedback` Codex Session ID；
- Devpost Education 類別及完整英文提交文案。

### Exit gate

- AI 全部改走 fallback 時仍可完整遊玩；
- 首次玩家在五分鐘內完成；
- demo 故事在 2:40 內講完；
- repository setup 不需口頭說明；
- 沒有已知 P0／P1 問題。

目前 exit gate：**未通過**。Repository 內部 P0 與 public deploy 已關閉；剩餘阻塞為 authenticated GPT evidence、首次玩家、public smoke、公開 YouTube 與 Devpost 正式提交。詳細缺口、競賽規則與完成證據見 `BUILD_WEEK_FINAL_REVIEW.md`；可執行清單見根目錄 `TODOS.md`。

## Phase 3：只選一個額外亮點

**成果：** 不影響提交穩定性的前提下，增加一項能在 demo 裡看見的差異。

優先順序：

1. **第二張任務藍圖**：相同主題、不同判準，證明內容架構可擴展；
2. **可分享的 Blueprint Card**：輸出最終藍圖、最強連線與 repair 學習；
3. **第二名審查者**：Evidence Maximalist，專門挑戰證據 scope 與來源。

立即停止條件：尚無部署網址、尚未完成外部測試、AI output 不穩定、README／影片未完成，或 demo 超過三分鐘。

## Phase 4：賽後 Beta

- 5–10 個策展主題與多張藍圖；
- 進階藍圖：多理由、衝突證據、替代解釋；
- 藍圖難度、對手 persona 與逐步解鎖；
- 選配帳號、本機進度與跨裝置同步；
- 技能歷史、缺口類型與下一張推薦藍圖；
- evidence pack 維護流程與內部編輯器；
- Capacitor iOS／Android 封裝；
- 隱私、刪除、AI 回報與商店 metadata。

## Phase 5：教育產品化

- 教師與班級帳號；
- 作業建立與指定藍圖；
- 班級常見 Crack 與連線錯誤報告；
- 教師自訂 rubric；
- 前後測比較；
- 校園隱私與資料保留設定；
- 組織計費與名單整合。

## Phase 6：多人與社群

只有 moderation 能力成熟後才評估：

- 非同步互審藍圖；
- 公開任務與藍圖分享；
- 協作建立論證；
- 検舉、封鎖、moderation queue、申訴與年齡控制；
- 規則和安全驗證完成後再考慮同步 PvP。

## 重置後時程

| 順序 | 目標 |
| --- | --- |
| Day 1 | 鎖定 schemas、兩張藍圖、卡牌 tags 與舊規則移除清單。 |
| Day 2 | 完成 deterministic 部署、連線、Challenge、Crack 與 Mastery。 |
| Day 3 | 重建完整 Web 流程、X-ray 與 Repair。 |
| Day 4 | GPT-5.6 gateway、Structured Outputs、fallback 與可信 evidence pack。 |
| Day 5 | 首次玩家測試、可讀性與可存取性修正。 |
| Day 6 | 公開部署、英文提交材料、影片與最終驗證。 |
