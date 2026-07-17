# OpenAI Build Week 專案記憶

最後更新：2026-07-17

## 專案目的

打造一款小而完整、可重玩的辯論策略卡牌遊戲，參加 OpenAI Build Week Education 類別。核心創意是：玩家改變模糊主張的 framing 後，AI 對手、戰線壓力、卡牌價值與賽後教練都必須真的改變。

## 產品快照

- 名稱：FrameShift: Argument Arena。
- 副標：Rewrite the debate. Outsmart the AI.
- 狀態：中文開發文件已同步；App 尚未開始實作。
- MVP：一個辯題、一名 The Examiner、固定 10–12 張牌、三條戰線、三回合、Argument X-ray 與一次引導重試。
- 每回合：四張手牌、3 Focus、最多出兩張；AI 先公開 Intent。
- 勝負：三戰線取二；平手才比較 deterministic Persuasion。
- 體驗時間：五分鐘內。
- 主要玩家：14–22 歲的辯論新手。

## Repository 結構

- `README.md`：專案入口、文件順序與語言策略。
- `index.html`：產品與 Roadmap 視覺化總覽，不是遊戲實作。
- `docs/PRODUCT_SPEC.md`：產品行為、遊戲規則、畫面與 MVP 驗收。
- `docs/ROADMAP.md`：交付 Phase、exit gates、停止條件與時程。
- `docs/ASSET_AND_CARD_GUIDE.md`：卡牌、內容權責、美術與授權。
- `docs/PLATFORM_AND_RELEASE.md`：Web／mobile 架構、安全、隱私與上架要求。
- `CODEX.md`：必須隨實作同步的精簡專案記憶。
- 目前沒有 App 程式碼。

## 當前架構

- React／TypeScript 響應式 Web App；
- deterministic、平台中立的 game core；
- 固定卡牌、辯題與 evidence pack；
- server-side GPT-5.6 gateway，使用版本化 Structured Outputs；
- Build Week 先部署公開 Web demo；
- Web 穩定後以 Capacitor 封裝 iOS／Android，不採 Expo 作為本次主架構。

## Build 與執行

- 產品總覽：直接開啟 `index.html`，或執行 `python3 -m http.server 4173` 後瀏覽 `http://127.0.0.1:4173`。
- App build command 尚未建立。

## 已知缺口

- 10–12 張卡的確切資料、戰線 modifiers 與平手分數權重尚未設計；
- 人工策展 evidence pack 尚未建立；
- GPT-5.6 schemas、prompt contracts、fallback 與 event log 尚未實作；
- 尚未驗證遊戲是否在教育回饋之外也具有策略張力；
- 尚未建立公開部署與英文提交材料。
- 尚未建立 GitHub remote；建立遠端前需由專案負責人指定 repository 名稱與公開／私有設定。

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

下一步依 `docs/ROADMAP.md` 開始 Phase 1：先定義版本化 schema、固定卡牌與 evidence fixtures，再建立可完整遊玩的 no-AI deterministic vertical slice。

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
- 定義 `Pivot` 為 Combo 效果而非第七種卡。
- 以 `main` 為預設分支初始化本機 Git repository，commit 作者使用已設定的 BenmrChen 帳號資料。

## 驗證

- 逐份閱讀並同步 `README.md`、`CODEX.md`、`docs/*.md` 與 `index.html`；
- 比對名稱、平台、語言、framing、回合資源、勝負、對手和 Phase 範圍；
- 使用 Python `HTMLParser` 成功解析 `index.html`；
- 確認 README 與 HTML 指向的五個本機文件目標都存在；
- 掃描舊名稱、舊平台衝突、中文優先 UI、舊勝負規則與重複 Phase 3 framing，未發現仍會影響開發的殘留；
- 初始化本機 Git repository，並在首次 commit 前檢查 staged diff 與 whitespace。

## 剩餘風險

- 卡牌遊戲若缺少可預判的壓力與資源取捨，仍可能像學習問卷；
- AI 語意輸出必須受 schema 與 fallback 約束，避免影響公平與 demo；
- 時程只允許 Phase 1 加必要 Phase 2，原生封裝與商店上架必須賽後進行；
- 商店政策具時效性，正式 iOS／Android 送審前必須重新確認。
