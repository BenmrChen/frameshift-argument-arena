# 藍圖、卡牌與素材指南

狀態：Argument Architect 視覺與內容基準

最後更新：2026-07-21

## 1. 核心原則

中央藍圖才是主角，卡牌是可部署的論證元件。介面必須讓玩家一眼看懂：還缺什麼、哪張牌能放哪裡、兩張牌為什麼連得起來，以及 Challenge 正在檢驗什麼。

卡框、槽位、連線、Crack、規則文字和 accessibility 是 HTML／CSS UI，不是寫死文字的圖片。插畫只是可替換的裝飾層。

## 2. 藍圖視覺語法

藍圖由五種槽位與四種連線狀態組成。

| 槽位 | 色彩 | 圖形方向 | 白話提示 |
| --- | --- | --- | --- |
| Claim | 藍 | 旗幟、燈塔 | 你主張什麼？ |
| Reason | 綠 | 支柱、齒輪 | 為什麼？ |
| Evidence | 金 | 文件、放大鏡 | 什麼資訊支持它？ |
| Warrant | 紫 | 橋梁、鏈條 | 證據如何連回理由？ |
| Boundary | 青 | 邊界、對焦框 | 哪裡是例外？ |

連線狀態：

- `empty`：還沒有相鄰卡，使用虛線；
- `candidate`：預覽中、放下後可能建立，使用緩慢脈衝虛線；
- `valid`：type、tag、scope 與 relation 通過，使用實線與連線名稱；
- `cracked`：連線無效或未回應 Challenge，使用中斷線、警告圖示與原因。

顏色必須搭配文字、圖示、線型與狀態名稱。

## 3. 卡面資訊

每張卡必須顯示：

1. Focus 消耗；
2. 類型與圖示；
3. 本地化卡名；
4. 一句可直接放進論證的具體內容；
5. 允許槽位；
6. 主題 `tags`；
7. `scope`：actor、behavior、context、criterion；
8. `relation`：causal、normative、analogy、definition 或 rebuttal target；
9. 精簡規則效果；
10. Evidence 卡的來源狀態與限制；
11. 選配的無文字插畫或抽象符號。

卡面只放玩家決策需要的最小資訊。來源、方法、scope 對照和連線失敗原因放在可點擊／觸控的 detail panel，不依賴 hover；X-ray 另提供精簡的 Evidence Lens，讓結算時仍看得到來源範圍與限制。

## 4. 卡牌類型

| 類型 | 主要功能 | 佔用藍圖槽位 |
| --- | --- | --- |
| Claim | 確定可防守的主張 | Claim |
| Reason | 說明接受主張的理由 | Reason |
| Evidence | 提供可驗證、有邊界的資訊 | Evidence |
| Warrant | 建立 Evidence 與 Reason 的推論連線 | Warrant |
| Clarify / Qualify | 定義、縮小範圍或保留正當例外 | Boundary |
| Rebuttal | 回應當回合 Challenge | 否，放入 Tactic 區 |

MVP 不做稀有度、卡包或純數值攻擊卡。

## 5. 內容權責

### 人工設計的固定資料

- blueprint ID、任務、必要槽位與建議連線；
- card ID、類型、Focus、允許槽位與受保護內容；
- tags、scope、relation 與連線相容表；
- Challenge ID、target ID、回應條件與匹配 Rebuttal；
- Crack、Blueprint complete 與 Mastery 計算；
- Evidence 來源、方法與限制；
- 所有 fallback 顯示文字。

### GPT-5.6 可調整的資料

- 對應玩家 framing 的任務與藍圖白話說明；
- The Examiner 根據已選 Challenge 生成的針對性台詞；
- 有效／無效連線的解釋；
- Evidence 與當前任務的關聯性與限制說明；
- 引用已驗證 deterministic snapshot 的 X-ray 與 repair 回饋；未來 typed EventLog 完成後改讀同一版本化事件資料。

### 保護規則

模型不能修改 Focus、槽位類型、必要性、tags、scope、relation、Challenge target、Crack、Mastery、來源 metadata 或受保護 ID。生成結果必須先通過 validation，且只能寫入 allow-list 語意欄位。

## 6. MVP 素材清單

必要：

- Three.js WebGL 競技場場景、透視鏡頭、燈光與陰影；
- 授權清楚、風格一致的 GLB 環境／建築零件，以及逐檔載入與失敗降級；
- 原創組合的 Idea Archipelago、Argument Workshop、3D Coach Nova 與五座論證紀念物；
- 空槽的霧面不透明 3D 施工模型、部署成形動畫與有效連線光路；
- 五個藍圖槽位圖示；
- 六個卡牌類型圖示；
- valid、candidate、empty 與 cracked 連線樣式；
- Challenge target、Crack、repair 和 complete 狀態圖示；
- The Examiner 頭像或剪影；
- CSS 卡框、槽位與連線；
- App icon、Devpost thumbnail 與影片 thumbnail。

已實作的加強項目：

- 3–5 個 UI 音效；
- 非純裝飾的部署、連線成立、Crack 與 repair 動畫。

不需要：

- Unity／原生 3D 專案或寫實 PBR 素材包；
- 每張牌的獨立插畫；
- 骨架式／動作捕捉角色動畫；
- 卡包、稀有度、skin 或大型音樂庫；
- 任何 AWS 服務圖示、卡面或 Card Clash 視覺素材。

## 7. 建議素材來源

### Kenney

- 適合低面數 3D 建築、角色、機械、自然景觀、UI 與音效；
- 個別 asset page 標示的遊戲素材通常為 CC0，下載時仍須再次確認；
- 即使 attribution 非必要，也保留來源紀錄。

### Game-icons.net

- 適合槽位、卡牌與狀態語意圖示；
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

## 8. 素材紀錄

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

## 9. 美術方向

採用「playable miniature academy」而不是中世紀戰鬥、暗色賽博科技或 AWS 品牌風格：

- 白天天空、群島、草地、雲朵、學院廣場與玩具材質；
- 天空藍、草綠、陽光黃、珊瑚橘與葡萄紫作為槽位 accents，錯誤紅只做短暫提醒；
- The Examiner 在玩家介面化身 3D Coach Nova：有明確場內位置、漂浮呼吸與提問反應，像可靠的學習夥伴；
- 卡片與 HUD 使用玩具式厚框、位移陰影和大字，避免大面積白色文件面板、黑色玻璃與細密科技儀表；
- 動畫以輕量彈跳、漂浮和連線回饋表現部署、提問與修復的因果；
- 英文與繁中都必須在卡面與槽位上高可讀。

目前 WebGL 場景由 `src/Arena3D.tsx` 的原創構圖、幾何、材質和 Kenney CC0 GLB 零件共同生成。Nature Kit、Fantasy Town Kit、Space Kit 與 Prototype Kit 的選定模型存於 `public/assets/kenney/`，原始授權檔隨包保存並記錄在 `docs/asset-manifest.csv`。五座論證紀念物是 FrameShift 的原創模型組合，不是素材包中的單一成品。DOM 槽位仍是互動與可存取性的唯一權威層。

若使用 AI 生成插畫，只生成無文字圖像。卡名、規則、任務語意、槽位和連線狀態永遠由 HTML 疊加。
