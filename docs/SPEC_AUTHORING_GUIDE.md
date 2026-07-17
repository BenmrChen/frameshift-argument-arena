# FrameShift Spec 撰寫與維護指南

狀態：`Approved`  
適用範圍：產品功能、內容系統、AI 整合、平台與發布規格  
最後更新：2026-07-17

## 1. 為什麼需要這份指南

Spec 的目的不是保存想法，而是讓產品、設計、工程、測試與提交材料對「要解決什麼、哪些已完成、如何證明」有同一個答案。沒有程式、測試或可操作證據的項目，不得因為寫進文件就被標成完成。

## 2. 狀態詞彙

Spec 只使用以下狀態：

- `Draft`：問題與方案仍在形成；
- `In review`：可被跨職能審查，尚未核准；
- `Approved`：範圍與驗收已鎖定，可以實作；
- `In progress`：已有實作進行中，但尚未通過全部驗收；
- `Shipped`：程式、測試、文件與可操作證據全部成立；
- `Deprecated`：已不再是現行規格，並指出替代文件。

Roadmap 項目另用 `not started`、`partial`、`complete`、`blocked`。禁止使用「差不多完成」「基本完成」等無法驗證的狀態。

## 3. 每份 Spec 必填結構

### 3.1 Metadata

```md
# 功能名稱
Status: Draft | In review | Approved | In progress | Shipped | Deprecated
Owner:
Reviewers:
Target release:
Last updated:
Source of truth:
Related decisions / issues / commits:
```

### 3.2 問題與使用者

- 誰在什麼情境遇到什麼問題；
- 現在如何處理，為什麼不足；
- Job to be Done；
- 已有的使用者證據，以及尚未驗證的假設。

不要把解法寫成問題。例如「需要 AI 教練」不是問題；「玩家看見 Crack 卻不知道哪一段推論失效」才是。

### 3.3 Goals、Non-goals 與成功指標

- Goals 必須描述玩家或系統的可觀察改變；
- Non-goals 要阻止截止前的範圍蔓延；
- 每個 metric 要有 baseline、target、量測方式與樣本限制；
- 未完成量測時寫「設計目標」，不能寫成已達成結果。

### 3.4 現況與可重用能力

列出現有程式、資料、設計元件、API、測試與技術限制。先說明哪些要保留、修改、移除，避免平行存在兩套規則。

### 3.5 編號需求

依領域使用唯一 ID：

- `FR-###`：功能與規則；
- `UX-###`：流程、狀態與文案；
- `AI-###`：模型任務、schema、fallback；
- `A11Y-###`：鍵盤、screen reader、動態、對比；
- `PERF-###`：載入與 runtime budget；
- `SEC-###`：秘密、資料、權限與濫用防護。

每條需求只描述一個可驗收行為，並連到至少一條 acceptance criterion。

### 3.6 玩家流程與狀態機

必須寫出：

- 每個狀態的 entry condition；
- 玩家可採取的 action；
- authoritative state 由誰修改；
- success、partial success、failure 與 exit condition；
- back／retry／reload 會發生什麼。

複雜流程應附 state diagram，但圖不能取代文字驗收。

### 3.7 規則、資料與持久化

- schema 與版本；
- stable IDs；
- protected／authoritative fields；
- deterministic 計算與 state transition；
- event log／replay；
- 本機、server 或完全不保存；
- migration、rollback 與舊資料行為。

### 3.8 AI 邊界

每個 AI task 必須寫：

1. model task 與玩家價值；
2. 最小必要輸入與資料清理；
3. Structured Output schema 與版本；
4. 模型可生成的欄位；
5. 永遠不可改寫的 protected fields；
6. timeout、retry、refusal、invalid schema、rate limit 與無 key fallback；
7. prompt／output logging 與隱私；
8. latency／token／cost budget；
9. eval dataset、成功門檻與人工審查；
10. UI 如何明確區分 AI 解釋與規則結果。

FrameShift 的原則：GPT 可解釋 framing、Challenge、X-ray 與 repair，但 slot legality、connections、Cracks、Mastery、完成狀態永遠由 deterministic engine 決定。

### 3.9 Failure／Rescue Registry

每個功能至少列出：loading、empty、invalid input、offline、timeout、partial success、permission／secret 缺失、第三方失敗。每列回答：玩家看到什麼、能做什麼、資料是否安全、如何驗證。

### 3.10 Localization、Responsive 與 Accessibility

- source locale 與支援 locale；
- 禁止散落的 hard-coded user-facing strings；
- 長字串、複數、數字、日期與 RTL 是否適用；
- desktop、square、phone landscape、phone portrait 行為；
- 鍵盤順序、focus trap／restore、screen reader 名稱、`aria-live`；
- reduced motion、非顏色狀態、觸控尺寸與 safe area。

### 3.11 效能、安全與授權

- 初次可操作時間、chunk／asset budget、低階裝置門檻；
- API key、server-only boundaries、input limits、rate limiting；
- 個資與保留期限；
- 第三方素材、字體、音樂、模型、資料的來源與 license。

### 3.12 Release、Demo 與 Rollback

- environments、env vars 與 fixture mode；
- migration／rollback；
- public smoke test；
- demo script 必須展示的 happy path 與 rescue path；
- analytics／canary 或最小健康檢查；
- 對外文件與提交材料同步清單。

## 4. Acceptance Criterion 格式

每一條都必須可觀察：

```md
AC-001 — 首次合法部署
Related requirements: UX-003, FR-012
Given 一位未看過 FrameShift 的首次玩家進入 Build Table
When 不接受開發者口頭提示
Then 30 秒內完成一次合法部署
Evidence 3–5 位玩家測試，至少 4 位通過
Automation E2E 證明流程可完成；真人測試驗證理解時間
Status partial — automation passed, human evidence pending
```

驗收不得只寫「清楚」「好玩」「直覺」「快速」。要改成可量測行為，例如完成時間、錯誤率、能否用自己的話說明、畫面是否 overflow、fallback 是否中斷。

至少涵蓋：

- happy path 與非法操作；
- AI 成功、timeout、refusal、schema invalid、無 key；
- WebGL failure 與慢速 loading；
- 英文與繁中；
- 桌面、方形、手機橫向、手機直向；
- 點擊、拖放、鍵盤與 screen reader；
- reduced motion；
- repair 前後與 deterministic replay。

## 5. Traceability Matrix

每份 Approved spec 都要維護最小 traceability：

| Requirement | Acceptance | Implementation | Automated test | Manual evidence | Status |
| --- | --- | --- | --- | --- | --- |
| FR-001 | AC-001 | `src/...` | `...test.ts` | screenshot／study | partial |

`Shipped` 的每一條需求都必須能從表格找到實作與證據。沒有 automation 的 UX／內容判斷要標明人工證據，而不是留白。

## 6. Definition of Ready

進入實作前：

- 問題、使用者、目標與 non-goals 已核准；
- 現況與移除／沿用邊界已寫清楚；
- 每個需求有唯一 ID 與 acceptance；
- planned 與 implemented 清楚分開；
- authoritative state 與 AI protected fields 已定義；
- failure／rescue、雙語、responsive、a11y 已納入；
- 關鍵 UX taste decisions 已做出，不把視覺方向留給實作者猜；
- 有負責人、時程、風險與減範圍順序。

## 7. Definition of Done

標記 `Shipped` 前：

- 所有 acceptance 有 automation 或人工證據；
- happy path、failure、fallback 與 reload 已驗證；
- spec、roadmap、README、CODEX 與對外文案同步；
- 沒有未標記的 hard-coded locale；
- loading、empty、offline、invalid、timeout 有可操作 rescue；
- security、privacy、license 與 public URL 已複核；
- 效能在目標裝置量測，而不是只在開發機感覺順暢；
- 未完成項目列入 `TODOS.md`，沒有把 `partial` 寫成 `complete`；
- 重要產品行為有日期化 screenshot／video 或 user-test evidence。

## 8. Review 與變更流程

1. Author 建立 Draft，先寫問題、non-goals 與 acceptance，再寫方案；
2. Product／Design／Engineering 分別檢查價值、理解性與可測性；
3. Approved 後，以 requirement ID 連接實作與測試；
4. 任一 authoritative 行為改變時，同一批修改同步 spec、roadmap、README 與 `CODEX.md`；
5. 每次 release 前獨立 reviewer 依 traceability matrix 對程式與操作證據；
6. 未通過 exit gate 時維持 `In progress`，並把缺口移到 `TODOS.md`；
7. 被取代的文件標記 `Deprecated` 並指向新 source of truth，不直接刪除決策脈絡。

## 9. Spec Review Checklist

- [ ] 問題沒有偷渡解法；
- [ ] 目標與 non-goals 能阻止範圍蔓延；
- [ ] 所有成功敘述都有 baseline／evidence；
- [ ] 規則與 UI 使用同一份 authoritative state；
- [ ] AI 不持有規則權限，且有可操作 fallback；
- [ ] 每個 failure state 有 rescue；
- [ ] 英文／繁中與四種 viewport 已定義；
- [ ] keyboard、screen reader、motion、color、touch、safe area 已定義；
- [ ] schema、version、event log、persistence 與 rollback 已寫；
- [ ] license、security、privacy 與效能 budget 已寫；
- [ ] 每個 requirement 可追到 acceptance、程式與測試；
- [ ] `Shipped` 沒有依賴「之後再補」的關鍵證據。

