# FrameShift TODOs

最後更新：2026-07-17  
原則：P0 全部關閉前不開始 P2；完成項目必須附 commit、測試或外部證據。

## P0 — OpenAI Build Week submission blockers

- [ ] **P0-01 Repair deterministic closure** — 修復後按原 Challenge／actions 重算 Crack 與 Mastery，回 X-ray 不得回退；更新 unit＋E2E。範圍：`src/game/engine.ts`、`src/App.tsx`、tests。完成證據：正確 Evidence 使對應 Crack 消失，reload／返回仍顯示 repaired result。
- [ ] **P0-02 Repair 3D comparison** — 將舊 2D module menu 改成同一 Argument Workshop 的 Repair Duel，並排顯示 before／after、連線、Crack、Mastery delta 與一句原因。完成證據：desktop／square／phone screenshot。
- [ ] **P0-03 Explain every move** — 選卡顯示 Nova 掃描；非法部署提供雙語具體原因與 `aria-live`；Crack 錨定 slot／connection 且不只靠顏色。完成證據：locale＋keyboard E2E。
- [ ] **P0-04 Full-journey localization** — Preview、Build、X-ray、Repair 與 aria labels 移除 hard-coded English；英文與繁中各走完一局。完成證據：兩條 E2E 與 screenshot。
- [ ] **P0-05 GPT-5.6 product integration** — server-only Responses API＋Structured Outputs，產生任務簡報／X-ray／repair coaching；模型不可改規則欄位；timeout、refusal、schema invalid、無 key 均 fallback。完成證據：contract tests、README、demo 中可見成功與 fallback。
- [ ] **P0-06 Public deployment** — 建立 production env、公開 HTTPS URL、無痕視窗與手機 smoke test。完成證據：URL、日期、測試紀錄。
- [ ] **P0-07 First-player evidence** — 3–5 位首次玩家；記錄首次部署、完整局時間、連線說明、repair 是否改善與三大阻塞。完成證據：`docs/BUILD_WEEK_FINAL_REVIEW.md` 測試表。
- [ ] **P0-08 Submission package** — 英文 README／Devpost 文案、公開有聲 YouTube demo ≤3:00、thumbnail、Education 類別、repository access／LICENSE、Codex `/feedback` Session ID。完成證據：公開連結與最終 checklist。

## P1 — High-value credibility and UX

- [ ] **P1-01 Semantic contract** — 實作真正的 `scope`／`relation` schema、curated compatibility 與測試；若截止前不做，將所有文件降級為 tag-only 現況並列為賽後項目。
- [ ] **P1-02 Typed EventLog** — UI、replay 與 GPT 解釋共享版本化事件資料，不從畫面 state 逆推。
- [ ] **P1-03 Rescue states** — 雙語 3D loading、WebGL failure、offline、GPT timeout／rate limit；可重試或繼續離線。
- [ ] **P1-04 Evidence quality** — 每張 Evidence 增加 method／scope metadata，X-ray 顯示來源適用限制。
- [ ] **P1-05 Accessibility** — modal focus trap／restore、safe-area、44px 主要 touch target、Crack 非顏色提示、screen-reader status。
- [ ] **P1-06 Performance budget** — 低階手機量測 scene ready time、31 GLB request、bundle、GPU memory；必要時合併或延遲次要 props。
- [ ] **P1-07 Framing consequence depth** — 讓 `side` 與 `criterion` 明確改變 proposition、challenge order、card preference 或 scoring explanation；避免 24 種輸入只像兩條換皮路線。

## P2 — After Build Week

- [ ] 第二個完整議題與第二名 Examiner；
- [ ] 可分享 Blueprint Card；
- [ ] 匿名本機進度、帳號與跨裝置同步；
- [ ] 教師／班級、rubric 與學習報告；
- [ ] Capacitor 與商店發布；
- [ ] moderation 完成後再評估 UGC、互審與多人。

