# FrameShift Build Week Submission Runbook

狀態：`In progress — production deployed`
最後更新：2026-07-21

本文件只處理 repository 之外的最後交付。任何項目沒有 URL、response ID、測試紀錄或公開連結，就不能標成完成。

## 1. Public deployment gate

1. 由乾淨 checkout 執行 `npm ci && npm run typecheck && npm test && npm run build`。
2. 以 `vercel.json` 部署；在 Vercel Project → Settings → Environment Variables 新增 server-only `OPENAI_API_KEY`，套用到 Production 後重新部署。不得建立 `VITE_OPENAI_API_KEY`，也不得把 key 貼進 client code、截圖或 log。
3. 保存 production URL、deployment SHA、部署時間與執行者。
4. 在無痕桌面完成英文成功旅程，確認 Coach badge 為 `GPT-5.6 COACHING`。在 DevTools → Network 開啟成功的 `/api/coach` response，保存 JSON 的 `meta.responseId`（格式通常為 `resp_...`）、畫面截圖與 deployment SHA；只保存 ID，不保存 API key 或完整敏感 request。
5. 在無 key 或受控 offline 環境完成繁中旅程，確認 badge 為「離線教練」，主流程不中斷。
6. 在真實手機橫向完成至少一回合與 Repair；記錄首次場景 ready time、overflow、觸控阻塞與 console error。

部署紀錄：

| URL | Commit SHA | GPT response ID | Desktop smoke | Phone smoke | Fallback smoke |
| --- | --- | --- | --- | --- | --- |
| https://frameshift-argument-architect.vercel.app | source `7801b2b`；merged main `40d6ae`；Vercel `dpl_5bXitjPAUg7jx77JaHXTCdwZwVrG` | 待設定 key 後保存 | Home 200、API structured response；完整旅程待跑 | 待跑 | 2026-07-21：有效 request 回 `503 NOT_CONFIGURED`，fallback contract 正常 |

## 2. First-player protocol

測試 3–5 位從未看過 FrameShift 的玩家。測試者不能口頭說明卡牌規則，只能在產品完全卡住時記錄卡點。

要量測：

- 從 Home 到第一次合法部署的時間；
- 是否能在沒有提示下完成三回合；
- 能否用自己的話解釋一條有效連線；
- 是否理解 Crack 落在哪裡；
- Repair 後能否說明「為什麼 64 變 94」；
- 最大阻塞與原話。

結果填入 `BUILD_WEEK_FINAL_REVIEW.md`。只修出現頻率最高或會阻斷 demo 的前三項；新增功能不在這輪範圍。

### 如何決定「前三項」

外測前不先猜答案。每次卡住都記成一筆 observation，再把相同根因合併：

| 問題／根因 | 受影響玩家數 | 嚴重度 | 是否阻斷完成 | 是否影響 demo／a11y | 玩家原話或重現步驟 |
| --- | ---: | ---: | --- | --- | --- |
| 待填 | 0/5 | 1–3 | 是／否 | 是／否 | 待填 |

排序分數：`受影響玩家數 × 嚴重度 + 阻斷完成 2 分 + demo／a11y 風險 1 分`。嚴重度 3＝無法繼續或誤解核心規則，2＝能繼續但需要猜測／反覆試錯，1＝文案或視覺摩擦。依分數取三個不同根因；同分時依「阻斷完成 → 影響首次部署 → 影響連線／Repair 理解」排序。

目前已用 automation 預先關閉的高風險假設是：不知道本回合順序、WebGL 失敗無法繼續、modal 焦點遺失、手機主要按鈕太小，以及看不到 Evidence 適用邊界。真人測試仍要重新觀察，不能把這些已修項目直接當成玩家的前三大問題。

## 3. 2:40 voiceover demo storyboard

| 時間 | 畫面 | 旁白重點 |
| --- | --- | --- |
| 0:00–0:15 | 3D Idea Archipelago Home | 「多數論證工具像表單。FrameShift 把思考變成一個能親手建造、看見裂痕的世界。」 |
| 0:15–0:38 | 四步提問風暴 | 模糊的 AI cheating 主張如何被行為、場景、判準與立場校準；選擇會改變路線與手牌。 |
| 0:38–1:08 | Preview＋Build | 展示 3 Focus、兩次建造、卡牌完整語意、3D 建築與有效連線；規則由 deterministic engine 判定。 |
| 1:08–1:30 | 故意部署錯誤 Evidence | 白話非法槽位提示、Crack 錨點與「還需加固」，不是抽象扣血。 |
| 1:30–1:58 | X-ray＋3D Repair | 顯示 64／1 Crack，替換 Evidence 後變 94／0 Crack，返回 X-ray 仍保留修復結果。 |
| 1:58–2:20 | GPT-5.6 Coach＋fallback | GPT 只解釋 deterministic snapshot；Structured Outputs 不能改牌、連線、Crack 或分數；離線仍能玩完。 |
| 2:20–2:40 | 架構圖／結尾 | React＋Three.js presentation、pure TypeScript engine、server gateway；教育價值是讓玩家能說明一條推論，而不是讓 AI 代答。 |

錄影現況：`artifacts/build-week-demo/frameshift-build-week-demo.mp4` 是 2:42.491 的 AI 配音節奏草稿，不作為 final。最終版改用 HyperFrames 編排實際 gameplay、重點字幕與轉場，搭配使用者真人旁白；錄音稿在 `docs/DEMO_VOICEOVER_SCRIPT.md`。錄影 gate 仍為：公開 YouTube、總長不超過 3:00、voiceover 清楚可聽、不要在影片中暴露 API key 或未公開個資。

## 4. Devpost narrative checklist

- Category：Education，且只選一個類別。
- Problem：新手會表達立場，卻看不見 Claim／Evidence／Warrant 之間的推論缺口。
- Solution：framing → 3D blueprint → visible challenge → deterministic crack → guided repair。
- GPT-5.6：個人化解釋層，不是裁判；列出 Structured Outputs、protected fields 與 fallback。
- Codex：說明從舊三戰線 prototype 轉成 Argument Architect、規則測試、3D UX、審查與文件同步的關鍵決策。
- Evidence：35 tests、8 browser journeys、3–5 位首次玩家結果、production URL 與 response ID。
- Attribution：Kenney CC0、Google Fonts OFL、原創 UI／構圖；明確說明未使用 AWS 素材。
- Repository：公開或依官方規則提供存取，`LICENSE`、README、setup、test、`.env.example` 皆可見。
- Codex：在主要開發 task 執行 `/feedback`，保存 Session ID。

目前 Devpost draft：`https://devpost.com/software/debate-arena-37oexd`。英文名稱、tagline、完整 write-up、Built with、production URL、公開 repository 與 thumbnail 已完成；待加入公開 YouTube URL 並正式送出。主要 Codex Session ID：`019f6f66-54cf-7580-8265-644eca7940f2`。

## 5. Final hour checklist

- [ ] URL 在無痕視窗可開啟，Home、中文切換、成功、Repair、GPT success、fallback 都可完成；
- [ ] Git working tree clean，submission SHA 與部署 SHA 相同；
- [ ] README、PRD、Roadmap、Final Review、Credits 與實作一致；
- [ ] YouTube 公開、可播放、有 voiceover、≤3:00；
- [ ] Devpost 所有連結用另一個未登入瀏覽器確認；
- [ ] repository access、LICENSE、第三方 attribution 完整；
- [ ] `/feedback` Session ID 已貼入提交表；
- [ ] 在官方截止前提交並保存 confirmation screenshot。
