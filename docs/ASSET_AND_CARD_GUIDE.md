# 素材與卡牌內容指南

狀態：視覺與內容基準

最後更新：2026-07-17

## 1. 核心原則

卡框是響應式 UI 元件，不是包含文字的完整圖片。規則、文字、狀態和 accessibility 屬於 HTML／CSS；插畫只是可替換的裝飾層。

## 2. 卡面資訊

每張卡必須顯示：

1. Focus 消耗；
2. 類型與類型圖示；
3. 本地化卡名；
4. 本局語意內容；
5. 戰線傾向；
6. 精簡規則效果；
7. 相關 tags；
8. Evidence 卡的來源狀態；
9. 選配插畫或抽象符號。

長說明放在可點擊／觸控的 detail panel。關鍵資訊不能只靠 hover、顏色或插畫傳達。

## 3. 視覺語法

| 類型 | 顏色 | 符號方向 |
| --- | --- | --- |
| Claim | 藍 | 旗幟、燈塔、宣言 |
| Reason | 綠 | 支柱、齒輪、地基 |
| Evidence | 金 | 文件、放大鏡、資料集 |
| Warrant | 紫 | 橋梁、鏈條、連接節點 |
| Rebuttal | 紅 | 盾牌裂痕、反向箭頭 |
| Clarify / Qualify | 青 | 邊界、標尺、對焦框 |

顏色必須搭配標籤和圖示。MVP 不做稀有度視覺。

`Pivot` 是成功 Rebuttal 後的 Combo 效果，不是第七種卡牌類型。

## 4. 內容權責

### 人工設計的固定資料

- 卡牌 ID、類型與 Focus 消耗；
- 合法出牌條件；
- 基礎效果與計分 modifiers；
- 戰線相容性；
- Combo 規則；
- 證據來源與限制；
- fallback 顯示文字。

### GPT-5.6 可調整的資料

- 對應玩家 framing 的語意文字；
- The Examiner 的針對性反駁；
- 證據關聯性與限制說明；
- 引用 event log 的賽後教練回饋。

### 保護規則

模型不能修改 Focus、基礎效果、Combo、勝負條件、來源 metadata 或受保護 ID。生成結果必須先通過 validation，且只能寫入 allow-list 語意欄位。

## 5. MVP 素材清單

必要：

- 六個卡牌類型圖示；
- 三個戰線圖示；
- The Examiner 頭像或剪影；
- 一張抽象資訊戰背景；
- CSS 卡框；
- 出牌、反駁、Combo、戰線衝擊和結果效果；
- App icon、Devpost thumbnail 與影片 thumbnail。

選配：

- 3–5 個 UI 音效。

不需要：

- 每張牌的獨立插畫；
- 角色動畫；
- 卡包或稀有度素材；
- 多套 skin；
- 大型音樂庫；
- 複雜戰場地圖。

## 6. 建議素材來源

### Kenney

- 適合 UI、音效和簡單背景；
- 個別 asset page 標示的遊戲素材通常為 CC0，下載時仍須再次確認；
- 即使 attribution 非必要，也保留來源紀錄。

### Game-icons.net

- 適合卡牌和戰線語意圖示；
- CC BY 3.0；
- 必須標註原作者與來源連結。

### OpenGameArt

- 每個素材頁個別確認授權；
- MVP 優先使用 CC0；
- 除非明確接受義務，避免 GPL 或 ShareAlike；
- 預覽圖不等於可下載素材的授權。

### itch.io 與商業素材包

- Free、name your own price、royalty free 或商店 tag 都不等於完整授權；
- 保存商品頁、授權文字、作者、下載日期與附帶 license；
- 不任意重新散布素材來源檔。

## 7. 素材紀錄

依來源保存：

```text
public/assets/
  kenney/
  game-icons/
  licensed/
  original/
docs/
  asset-manifest.csv
CREDITS.md
```

Manifest 欄位：

```csv
file,title,author,source_url,license,downloaded_at,modified
```

正式版本提供 Legal & Credits 畫面，包含隱私、條款、開源聲明、美術與音效來源。

## 8. 美術方向

採用深色科幻資訊戰，而不是中世紀奇幻：

- 深海軍藍底色；
- 電光藍、青、珊瑚紅、金、綠、紫作為卡牌 accents；
- 論證圖、掃描框、證據章、資料流與連接節點；
- The Examiner 冷靜、精準、略具壓迫感，但不恐怖；
- 英文與繁中都必須高可讀；
- 動畫用來表現因果、Combo 與戰線轉移，不做純裝飾堆疊；
- 避免具象武器，若使用攻防隱喻則保持抽象。

若使用 AI 生成插畫，只生成無文字圖像。卡名、規則與本局語意永遠由 HTML 疊加，以支援本地化與 framing 變化。
