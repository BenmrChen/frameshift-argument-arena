# 交付 Roadmap

狀態：開發順序的唯一基準

最後更新：2026-07-17

## 執行原則

每個 Phase 必須通過 exit gate，才能開始選配工作。進度落後時，先刪內容量，不犧牲可靠性、可理解性與提交品質。

## Phase 0：文件與範圍鎖定

**成果：** 開發不必每天重新決定產品方向。

交付內容：

- 中文產品規格；
- Phase 關卡與停止條件；
- 卡牌／內容權責；
- Web 與未來行動平台限制；
- HTML 視覺化總覽；
- 同步完成的 `CODEX.md`。

Exit gate：

- 所有文件對名稱、辯題、玩家流程、戰鬥規則、語言、平台與 non-goals 的描述一致。

## Phase 1：Hackathon MVP 垂直切片

**成果：** 一個完整、五分鐘內結束的學習循環。

### 必做

- 響應式 React／TypeScript Web shell；
- 一個辯題與兩種有意義的 framing 配置；
- 三個玩家 framing 選擇與 Structured Output 分析；
- 固定 10–12 張牌；
- 三條戰線、三回合與三戰線取二勝負；
- 每回合四張手牌、3 Focus、最多兩張牌；
- 可預告 Intent 的 The Examiner；
- deterministic 規則、Combo 與平手分數；
- Argument X-ray；
- 引導式重試與修改前後比較；
- 公開部署；
- 僅匿名本機進度。

### 工程順序

1. 定義版本化 schema、固定卡牌和 evidence fixtures；
2. 建立完全不依賴 AI 也能玩完的 deterministic battle；
3. 用 fixture data 串起全部畫面；
4. 串接 server-side GPT-5.6；
5. 加入 validation、timeout、retry、fallback 與 event log；
6. 完整測試兩條 framing 路徑；
7. 部署公開 Web demo。

### Exit gate

- `PRODUCT_SPEC.md` 的 Phase 1 驗收標準全數通過；
- 連續完成五局，沒有阻塞錯誤；
- 所有 AI call 都改走 fallback 時，仍可完整遊玩。

### 停止條件

垂直切片未完成時，不加入第二辯題、第二對手、牌組編輯、獨立卡牌插畫、帳號或 Capacitor 封裝。

## Phase 2：Competition-ready 打磨

**成果：** 評審在三分鐘內理解問題、產品價值與 OpenAI 實作。

### 產品打磨

- 新手引導與卡牌情境說明；
- 出牌、反駁、Combo、戰線衝擊動畫；
- 完整 loading、empty、offline 與 error state；
- 對比、鍵盤焦點、reduced motion 與觸控尺寸；
- 桌面／平板橫向優化及可用的手機橫向畫面；
- 英文預設與繁中切換；
- 簡明 AI disclosure 與內容回報入口。

### 可靠性

- Structured Output schema tests；
- deterministic scoring tests；
- 完整流程測試；
- 可穩定錄影的 demo fixture mode；
- 基本 rate limit 與 request budget；
- 不含多餘個資的 sanitized logs。

### 影響證據

- 邀請 3–5 位首次玩家完成測試；
- 記錄完成率、花費時間、能否指出弱點與 retry 後改善；
- 修正最常見的三個阻塞點；
- 如實呈現小樣本結果，不誇大。

### 提交包

- 公開 demo URL；
- 公開或開放評審存取的 repository；
- 英文 README，包含 setup、architecture、sample data 與 fallback mode；
- 三分鐘內、含英文旁白或字幕的公開 YouTube demo；
- Codex 與 GPT-5.6 使用說明；
- `/feedback` Codex Session ID；
- Devpost Education 類別及完整英文提交文案。

### Exit gate

- 首次玩家在五分鐘內完成；
- demo 故事在 2:40 內講完；
- repository setup 不需口頭說明；
- 沒有已知 P0／P1 問題。

## Phase 3：只選一個額外亮點

**成果：** 不影響提交穩定性的前提下，再增加一項評審能看見的差異。

Phase 1 已經要求兩種 framing 改變戰局，所以這裡不重複列 framing divergence。

優先順序：

1. **第二名 AI 對手**：Evidence Maximalist 或 Freedom Advocate，讓相同 framing 需要不同打法；
2. **分享結果卡**：輸出改寫後命題、最強招式、學到的技巧與改善前後；
3. **受限自訂主張**：只允許教育／科技題目，含 safety screening 與 fallback。

Exit gate：

- 選中的功能能出現在 demo，或明確提高一項評分；
- 核心流程穩定性與提交工作不受影響。

立即停止條件：

- 核心流程出現阻塞 bug；
- 尚無部署網址；
- README 或影片未完成；
- AI output 不穩定；
- 尚未完成外部測試；
- demo 超過三分鐘。

## Phase 4：賽後 Beta

**成果：** 驗證玩家是否願意在單一策展 demo 之外持續使用。

- 5–10 個策展辯題；
- 內容 schema 與內部編輯器；
- 多種難度和對手人格；
- 選配帳號與跨裝置進度；
- 個人技巧歷史和弱點推薦；
- evidence pack 維護流程；
- 以 Capacitor 封裝 iOS／Android；
- 隱私、刪除、AI 回報與商店 metadata。

## Phase 5：教育產品化

**成果：** 學習效果得到初步證明後，支援正式課堂使用。

- 教師與班級帳號；
- 作業建立；
- 班級常見錯誤和技巧報告；
- 教師自訂 rubric；
- 前後測比較；
- 校園隱私與資料保留設定；
- 組織計費與名單整合。

## Phase 6：社群與多人模式

**成果：** moderation 能力成熟後才加入網路效應。

- 非同步 PvP；
- 公開辯題分享；
- 排名或賽季；
- 協作建立論證；
- 檢舉、封鎖、moderation queue、申訴與年齡控制；
- 安全與延遲通過驗證後才考慮語音。

## Build Week 日程

| 日期（JST） | 目標 |
| --- | --- |
| 7/17 | 鎖定範圍、schema、fixture 與靜態流程。 |
| 7/18 | 完成 deterministic end-to-end battle 與 GPT 整合。 |
| 7/19 | 可靠性、fallback、視覺層級與響應式版面。 |
| 7/20 | 使用者測試、修正並錄製可用 demo 片段。 |
| 7/21 | 英文提交材料、README、最終部署與影片。 |
| 7/22 09:00 | 硬截止；不做最後一刻的新功能。 |
