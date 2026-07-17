# FrameShift: Argument Arena

FrameShift 是為 OpenAI Build Week 教育類別打造的辯論策略卡牌遊戲。玩家先把模糊意見改寫成可辯護的命題，再透過三回合攻防理解：每一個 framing 選擇都會改變 AI 對手、戰線壓力、卡牌價值與賽後教練回饋。

副標：**Rewrite the debate. Outsmart the AI.**

## 文件優先順序

開發時依序以這些文件為準：

1. [`docs/PRODUCT_SPEC.md`](docs/PRODUCT_SPEC.md)：產品行為、遊戲規則與 MVP 驗收標準。
2. [`docs/ROADMAP.md`](docs/ROADMAP.md)：交付階段、關卡與停止條件。
3. [`docs/ASSET_AND_CARD_GUIDE.md`](docs/ASSET_AND_CARD_GUIDE.md)：卡面結構、內容權責、美術方向與授權。
4. [`docs/PLATFORM_AND_RELEASE.md`](docs/PLATFORM_AND_RELEASE.md)：Web、iOS、Android、隱私、AI 安全與上架要求。
5. [`CODEX.md`](CODEX.md)：必須和實作同步的精簡專案記憶。

可直接開啟 [`index.html`](index.html) 查看視覺化企劃總覽。

## 語言策略

- 開發期文件以繁體中文為唯一主版本。
- 遊戲介面預設英文，並可切換繁體中文。
- 程式識別字、資料 schema、卡牌類型與 API 欄位使用英文。
- 比賽截止前再從中文定稿產出英文 README、Devpost 文案與影片腳本，不同步維護兩套規格。

## 目前狀態

- 文件基準：已同步，可進入實作。
- App 實作：尚未開始。
- 當前目標：Phase 1 完整垂直切片。
- Build Week 截止：2026-07-22 09:00 JST。

## 工作規則

前一階段未通過 exit gate 前，不開始選配功能。任何改變產品行為的實作，都必須在同一批變更中同步相關文件與 `CODEX.md`。
