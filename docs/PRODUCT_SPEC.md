# FrameShift 產品規格

狀態：`In progress` — Phase 1 可玩垂直切片已實作，competition-ready 驗收尚未完成

最後更新：2026-07-21

## 1. 產品定義

**名稱：** FrameShift: Argument Architect

**副標：** Build the argument. Grow every idea.

**參賽類別：** Education

**平台：** 先完成響應式 Web 垂直切片，穩定後以 Capacitor 封裝 iOS 與 Android

**形式：** 單人 PvE、回合制卡牌建構、論證思考訓練

### 一句話介紹

先把模糊主張改寫成明確任務，再將正確的論證卡部署到藍圖槽位，組成一個能承受 AI 質疑的完整論證。

### 核心承諾

玩家不是背定義或追逐抽象數值，而是透過「看見缺口 → 放入元件 → 驗證連線 → 承受反例」的可視化循環，理解一個主張為什麼站得住或倒下。

### 現行實作聲明

- 已實作：完整六段 3D 流程、兩條立場相符的藍圖、16 張卡、tag／scope／relation deterministic engine、Challenge 重新評估、Repair 前後比較、Evidence 方法／範圍／限制、Crack 錨點、三步回合導引、WebGL hard-failure rescue、modal focus trap／restore、44 px 主要觸控目標、英文／繁中完整成功旅程、server-only GPT-5.6 教練 gateway 與 fallback；
- 部分實作：responsive／accessibility（尚缺低階實機效能證據）、typed EventLog／replay contract、GPT production evidence；
- 尚未通過：公開部署、真實 authenticated GPT response、首次玩家與五分鐘成效；
- 本文件後續段落描述的是 Approved target。只有在第 11 節對應 acceptance 有程式與證據時，才算 Shipped。

### 設計參考與邊界

本產品參考 AWS Card Clash 把複雜知識轉成「選擇方案、部署正確卡牌、填滿架構缺口」的互動學習形式。FrameShift 不複製 AWS 的服務、美術、卡面、數值或關卡；自有核心是 framing、論證藍圖、語意連線、AI 質疑與引導式重試。

## 2. 目標玩家與學習成果

### 主要玩家

- 14–22 歲的青少年與年輕成人；
- 沒有或只有少量正式辯論訓練；
- 能表達立場，但不熟悉 Claim、Evidence 與 Warrant 之間的功能差異；
- 願意嘗試短局、目標在五分鐘內完成的可視化建構挑戰。

### MVP 學習成果

完成一局後，玩家能：

1. 指出 Claim、Reason、Evidence、Warrant 和 Boundary 在論證中的不同功能；
2. 找到自己藍圖中一個空缺或不連貫的環節；
3. 在引導式重試中替換一張卡，使論證更完整或更能回應反例。

### 主要驗證指標

- 首次玩家不需開發者說明便能把卡放到槽位；
- 玩家能用自己的話說明一條「Reason → Evidence → Warrant」連線；
- 重試後的 deterministic 完整度或抗壓性高於原版；
- AI 教練不直接替玩家完成整個論證。

## 3. MVP 任務與 framing

### 初始模糊主張

英文顯示：

> When does student AI use become misconduct?

繁中顯示：

> 學生使用 AI，究竟在什麼情況下才算違規？

### 四個玩家校準挑戰

1. **找出行為**：任何 AI 使用／提交整份 AI 生成答案；
2. **鎖定場景**：所有學習活動／只限正式評量；
3. **選擇勝利條件**：真實學習／公平條件／可執行規則；
4. **決定立場**：建立清楚護欄／拒絕全面禁止。

立場在繼續前單獨選擇。系統從上述選擇產生明確任務卡和一張對應的論證藍圖。

成功判準會直接寫入任務命題、藍圖偏好 tags 與第三回合補強卡；立場會切換可玩路線、主要 Claim、手牌與 Challenge。這些後果有內容測試，framing 不只是按鈕狀態變化。

### 藍圖路線

MVP 至少實作兩條可以對照的藍圖：

| 路線 | 範圍 | 必要槽位 | 主要壓力 |
| --- | --- | --- | --- |
| Assessment Integrity | 正式評量中的完整生成答案 | Claim、Reason、Evidence、Warrant | 證據是否真能支持評量效度 |
| Fair-use Guardrails | 所有學習活動中的 AI 使用 | Claim、Reason、Evidence、Warrant、Boundary | 是否過度廣泛、忽略無障礙與學習輔助 |

framing 必須改變真正可玩狀態：藍圖必要槽位、相容 tags、起始手牌、The Examiner 的挑戰順序，以及賽後教練重點。

### 內容邊界

MVP 只支援一個人工策展的教育／AI 主題。自由政治議題、敏感議題及無限制自訂任務，延後到內容安全、證據來源和年齡控制完成後。

## 4. 五分鐘目標玩家流程

1. **Mission**：看到模糊主張與本局任務。
2. **Frame**：AI 指出模糊處、隱藏假設、利害關係人與可用判準。
3. **Choose**：玩家調整三個 framing 控制項並選擇立場。
4. **Blueprint**：系統產生論證藍圖，顯示必要槽位、連線與首個危險缺口。
5. **Build**：三回合內從手牌部署論證元件，盡量完成必要槽位與有效連線。
6. **Challenge**：The Examiner 每回合公開要檢驗的槽位或連線，未回應時留下 Crack。
7. **Inspect**：Argument X-ray 顯示完整藍圖、有效連線、Crack 和一個具體改善目標。
8. **Repair**：重打最弱回合，替換一張卡或改變部署順序。
9. **Compare**：比較修復前後的槽位、連線、Crack 與原因。

## 5. 論證藍圖

### 五種槽位

| 槽位 | 玩家問題 | 完成條件 |
| --- | --- | --- |
| Claim | 你究竟主張什麼？ | 一張符合立場與任務範圍的 Claim |
| Reason | 為什麼應該接受這個主張？ | 一張和 Claim 共用主題 tag 的 Reason |
| Evidence | 什麼可驗證資訊支持這個理由？ | 一張有來源，且 scope 不超出 Reason 的 Evidence |
| Warrant | 這份證據為什麼能支持理由？ | 一張和 Reason／Evidence 的 relation tag 相容的 Warrant |
| Boundary | 這個主張在哪裡不成立？ | 一張 Clarify／Qualify，能回應當前反例 |

Claim、Reason、Evidence 與 Warrant 是所有藍圖的四個必要槽位。Boundary 可依 framing 成為必要槽位；非必要時仍能提高抗壓性。

### 連線而非單純配對

放對卡牌類型只完成槽位，不代表論證有效。藍圖還要檢查：

- **Claim ↔ Reason**：是否回應同一個任務與判準；
- **Reason ↔ Evidence**：證據的對象、情境和限制是否適用；
- **Evidence ↔ Warrant**：是否清楚說明證據如何支持理由；
- **Boundary ↔ Blueprint**：是否真正處理 The Examiner 提出的反例。

連線由 deterministic tags、scope、relation 和策展內容共同決定。相鄰卡必須有 shared semantic tag、適用範圍不可向外推得過廣，且推論方式必須相容；失敗時 UI 會指出是想法、範圍或推論不合。GPT 可以解釋連線，不能宣告一條原本無效的連線為有效。

實作證據：`src/game/types.ts`、`src/game/engine.ts`、`src/game/engine.test.ts`；scope mismatch 與 relation mismatch 都有獨立回歸測試。

## 6. 回合與對手

### 每回合規則

- 共三回合；
- 每回合顯示四張手牌與 3 Focus，Focus 不跨回合保留；
- 每回合最多部署兩張卡；
- 元件卡只能放進相容槽位；已占用槽位可花 1 Focus 替換；
- Rebuttal 是回應 Challenge 的戰術卡，不佔用藍圖槽位；
- 玩家確認後，規則引擎先結算槽位、連線與 Crack，AI 再根據由 authoritative state 產生的 sanitized deterministic snapshot 回饋；版本化 typed EventLog 仍是尚未完成的 P1。

### Coach Nova／The Examiner

The Examiner 是規則層的藍圖審查角色；玩家介面以圓潤友善的 **Coach Nova** 呈現，不是抽象數值敵人。

- 每回合前公開 Challenge，例如「你的 Evidence 能推論到所有學習活動嗎？」；
- Challenge 必須指向一個藍圖槽位、連線或 framing 選擇；
- 玩家用正確元件、有效替換或匹配 Rebuttal 回應；
- 未回應的 Challenge 在對應位置留下一個 Crack；
- AI 不得決定合法部署、連線、Crack 或勝負。

### 完成與結果

三回合後進入審查：

1. 所有必要槽位都已填入；
2. 至少完成三條必要連線；
3. Crack 少於兩個；
4. 上述條件全部成立時為 `Blueprint complete`，否則為 `Needs repair`；
5. 額外顯示 deterministic `Mastery` 0–100，僅用於解釋槽位完整度、連線、Challenge 回應和證據品質，不代表現實立場為真。

## 7. MVP 卡牌系統

固定卡池共 12–16 張，每張都是「有具體內容的論證元件」，不是只寫著類型的空白模板。

| 類型 | 用途 | 部署位置 |
| --- | --- | --- |
| Claim | 建立可防守的主張 | Claim 槽 |
| Reason | 提供支持主張的理由 | Reason 槽 |
| Evidence | 提供有來源、有適用邊界的資訊 | Evidence 槽 |
| Warrant | 說明證據為何支持理由 | Warrant 槽 |
| Clarify / Qualify | 定義名詞、縮小範圍或保留例外 | Boundary 槽 |
| Rebuttal | 回應 The Examiner 當回合的 Challenge | 戰術區，不佔槽 |

卡牌的 Focus、類型、tags、允許槽位、來源與基礎效果固定。GPT 可以重述語意與解釋關聯，不能修改受保護欄位。

## 8. AI 與規則引擎責任

### GPT-5.6

現行 gateway 只開放三種 explanation-only task：

1. `mission-brief`：將已驗證的 framing／Blueprint 快照轉成玩家看得懂的任務簡報；
2. `argument-xray`：解釋 deterministic review 的最強連線、Crack 與下一步；
3. `repair-coaching`：只比較 engine 提供的 before／after 狀態，說明替換為何有效或無效。

所有回應使用版本化 Structured Outputs，通過 runtime validation 後才能顯示。`frame_analysis` 與 `adaptive_challenge` 是後續可評估能力，不屬於目前 shipped contract，避免模型創造規則或替玩家完成校準。

> 現況差異：server gateway、玩家 UI、contract tests 與 deterministic fallback 已完成；尚未在最終公開環境保存 authenticated GPT-5.6 response ID。完成該證據前，只能聲稱「整合已實作並通過模擬／fallback 驗證」，不能聲稱 production live AI 已驗證。

### Deterministic rules engine

- Focus、手牌、部署上限與替換成本；
- 槽位類型相容性與必要性；
- tag／scope／relation 連線；
- Challenge 與 Rebuttal 匹配；
- Crack、Blueprint complete 與 Mastery；
- retry、timeout 與 fallback 狀態。

### 證據政策

- 數字與來源只來自人工策展 evidence pack；
- AI 可以摘要關聯性與限制；
- AI 不得發明研究、機構、引用或統計；
- 每張 Evidence 卡保存標題、發布者、年份、URL、適用範圍、方法與限制。

## 9. 必要畫面

### Home

- 以遊戲主選單呈現目前章節、Architect Rank、星級、選定任務與後續關卡路徑；
- 顯示 Coach Nova 學習夥伴、任務目標、獎勵與五分鐘承諾；
- 可從主要行動直接開始任務；
- 清楚揭露 AI 使用；
- 預設英文，可切換繁中。

### Framing Workshop

- 改為四步「提問風暴校準站」，不得再以四組同時出現的設定按鈕呈現；
- 第一步找出要處理的行為，第二步鎖定發生場景，第三步選擇規則優先保護的勝利條件，第四步決定支持護欄或反對全面限制；
- 每次只出現一個問題，選項必須包含名稱、具體例子與會造成的規則後果；
- 每次鎖定後由 Nova 提供即時回饋，並累積 1/4 至 4/4 的「清晰度」；玩家可回到已完成節點修正答案；
- 底部任務句必須隨答案逐步成形，完成四步後才解鎖 Blueprint Preview；
- 原始主張、選項、例子、Nova 回饋、進度與操作文案皆必須完整雙語，不得在繁中介面顯示硬編碼英文；
- 背景延續 3D Idea Archipelago，主要 UI 為單一玩具式挑戰面板與邊緣 HUD，不使用左右兩張大型文件面板。

### Blueprint Preview

- 以全幅 Three.js Argument Workshop、透視鏡頭、學院景觀與 3D Coach Nova 呈現任務、立場與路線名稱；
- 五座論證紀念物先以較小、霧面且完全不透明的 3D 施工模型預覽，任務規則與 Focus HUD 只占畫面邊緣；
- 空白論證藍圖、任務規則、Focus 配置與完成獎勵；
- 必要槽位、建議連線和危險缺口；
- The Examiner 的首個 Challenge；
- 固定卡池預覽。

### Build Table

- WebGL 3D 建造廣場是主要遊戲表面；Claim／Reason／Evidence／Warrant／Boundary 分別對應 Beacon Hall、Logic Workshop、Evidence Observatory、Inference Bridge 與 Guardrail Garden；
- 空槽保留不透明施工模型，出牌時以向上組裝動畫換成完整材質建築，已部署卡不再以直立矩形代替模型；
- 疊加在模型上的 DOM 只保留短問句、名稱牌與可點擊／拖放範圍，作為互動及 accessibility 權威層；
- Coach 提問、回合、3 Focus、連線分數、兩格建造佇列與四張手牌固定在畫面邊緣；
- 部署前預覽合法槽位與將產生的連線；
- The Examiner 的明確 Challenge 與目標；
- 部署回合後以合作式「成功連接／還需加固」、連線與 Crack 變化呈現結算，不把 Nova 包裝成敵人；
- Crack 必須出現在被攻擊的具體槽位或連線上；
- 卡牌詳情可點擊或觸控，不依賴 hover。

### Argument X-ray

- 以 Mission Clear／System Breach、1–3 星、Mastery 分數與 Architect Rank 呈現關卡結果；
- 不把完成藍圖描述為現實真理；
- 完整槽位、有效／無效連線與 Crack；
- 一個有效連線解釋和一個最小修復目標；
- 證據來源與限制警告；
- 重試關鍵回合按鈕。

### Repair Comparison

- 延續競技場視覺，以 Repair Duel 明確標示正在重打最弱回合；
- 修復前後的卡牌、槽位和連線；
- 修復或新增的連線、消除或新增的 Crack；
- Mastery 變化與一句原因；
- 再玩一次或結束。

## 10. 體驗與語言要求

- 第一次遊玩的設計目標為五分鐘內完成；完成公開首次玩家測試前不宣稱已達成；
- MVP 不強制登入；
- 評審 demo 優先桌面／平板橫向版；
- 手機版以橫向操作為主，直向顯示旋轉提示或簡化藍圖；
- 藍圖放置同時支援點擊選槽與 drag-and-drop，且後者不是唯一方式；
- 每個 AI call 都有 timeout、retry 與人工策展 fallback；
- 槽位類型、連線狀態和 Crack 不能只靠顏色表達；
- 遊戲預設英文，設定中可切換繁體中文；
- 程式識別字、schema、卡牌類型與 API 欄位維持英文。

## 11. Phase 1 驗收標準

只有全部成立才算完成；目前 Phase 1 狀態為 `partial`。逐項證據與缺口見 `BUILD_WEEK_FINAL_REVIEW.md`：

- 可從 Home 一路完成 Repair Comparison；
- 兩種 framing 產生不同的必要槽位、tags 或 Challenge 順序；
- 卡牌只能放入合法槽位，不相容時有白話原因；
- 放對類型但語意不相容的卡，不會被計為有效連線；
- 每回合固定四張手牌、3 Focus、最多兩張牌；
- Challenge 在玩家決策前可見，且指向具體槽位或連線；
- 相同 Blueprint／turn／board 輸入必須產生相同 Blueprint complete、Crack 與 Mastery；typed EventLog／replay contract 尚待完成；
- AI output 無法修改受保護規則欄位；
- Evidence 卡不顯示無來源數字；
- AI 失敗時使用 fallback 且不中斷遊戲；
- WebGL 初始化失敗時顯示雙語 2D rescue，玩家能繼續進行或重試 3D；
- 對話框會鎖定焦點並在關閉後回到觸發按鈕；手機橫向主要操作目標至少 44 px；
- 新玩家不需開發者說明即可完成第一次部署。（尚缺外部證據）
- 有公開可測試網址。（missing）

## 12. 舊版實作轉換結果

舊版「三戰線取二、累加數值、Persuasion 平手」垂直切片已完成轉換：

- 已移除 Effect／Cost／Fairness 三戰線與戰線控制勝負；
- 保留並重建 framing、雙語、Focus、固定手牌、策展 fallback、X-ray 與 repair 概念；
- 已以 `Blueprint`、`Slot`、`Connection`、`Challenge`、`Crack` 和 `Mastery` 取代舊 `Lane`、`Intent`、`Combo` 與 `Persuasion`；
- unit 與 e2e tests 已依新規則重寫。

## 13. 明確不做

- 即時或同步 PvP；
- 卡牌收藏、抽卡、稀有度經濟或自由組牌；
- Unity／原生 3D 客戶端，或對 AWS Card Clash 品牌與素材的仿製；
- 大型劇情模式；
- 教師後台；
- 語音辯論；
- 公開 UGC 或聊天；
- 無限制自訂議題；
- 自動判定現實真理；
- Web 垂直切片穩定前的原生封裝與商店提交。
