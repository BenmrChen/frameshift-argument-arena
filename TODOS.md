# FrameShift TODOs

最後更新：2026-07-18
原則：P0 全部關閉前不開始 P2；完成項目必須附 commit、測試或外部證據。

## P0 — OpenAI Build Week submission blockers

- [x] **P0-01 Repair deterministic closure** — `523ac18`、`855ed3f`；原 Challenge／actions 會依 repaired board 重算，64／1 Crack 修成 94／0 Crack，返回 X-ray 保留結果；unit＋E2E 通過。
- [x] **P0-02 Repair 3D comparison** — `855ed3f`；Repair 延續完整 Argument Workshop，顯示前後卡片、連線、Crack、Mastery delta、修復目標與 Nova 教練；desktop screenshot 已驗證。
- [x] **P0-03 Explain every move** — `855ed3f`；Nova 掃描、卡牌 statement、雙語非法部署 `aria-live`、slot／connection Crack 與文字標記已完成；locale＋keyboard E2E 通過。
- [x] **P0-04 Full-journey localization** — `855ed3f`；英文與繁中成功旅程、中文偏好 reload、`html lang`、1080×1080 與手機橫向 E2E 通過。
- [x] **P0-05a GPT-5.6 integration implementation** — `9f305b0`；server-only Responses API＋GPT-5.6 Structured Outputs、sanitized snapshot、protected fields、timeout／refusal／rate-limit／schema／無 key fallback，13 個 AI contract/client/gateway tests 通過。
- [ ] **P0-05b Authenticated production evidence** — 在最終公開環境設定 `OPENAI_API_KEY`，保存一次真實 GPT-5.6 成功 response ID、一次離線 fallback 截圖與無痕 smoke test；完成前不可聲稱 production live AI 已驗證。
- [ ] **P0-06 Public deployment** — 建立 production env、公開 HTTPS URL、無痕視窗與手機 smoke test。完成證據：URL、日期、測試紀錄。
- [ ] **P0-07 First-player evidence** — 3–5 位首次玩家；記錄首次部署、完整局時間、連線說明、repair 是否改善與三大阻塞。完成證據：`docs/BUILD_WEEK_FINAL_REVIEW.md` 測試表。
- [ ] **P0-08 Submission package** — 英文 README／Devpost 文案、公開有聲 YouTube demo ≤3:00、thumbnail、Education 類別、repository access／LICENSE、Codex `/feedback` Session ID。完成證據：公開連結與最終 checklist。

## P1 — High-value credibility and UX

- [ ] **P1-01 Semantic contract** — 實作真正的 `scope`／`relation` schema、curated compatibility 與測試；若截止前不做，將所有文件降級為 tag-only 現況並列為賽後項目。
- [ ] **P1-02 Typed EventLog** — UI、replay 與 GPT 解釋共享版本化事件資料，不從畫面 state 逆推。
- [ ] **P1-03 Rescue states** — 已完成雙語 3D loading、offline 與 GPT timeout／rate-limit fallback；仍缺 WebGL 初始化失敗的可操作 2D rescue 與測試。
- [ ] **P1-04 Evidence quality** — 每張 Evidence 增加 method／scope metadata，X-ray 顯示來源適用限制。
- [ ] **P1-05 Accessibility** — safe-area、Crack 非顏色提示、screen-reader status 已完成；仍缺 modal focus trap／關閉後焦點 restore 與全旅程 44px touch-target audit。
- [ ] **P1-06 Performance budget** — GLB prototype 已改為 module-level cache、未使用素材從載入清單移除，完整旅程由每畫面 31 次降為整頁 26 次；仍需低階手機量測 scene ready、GPU memory 與 635.8 kB raw／162.8 kB gzip 3D chunk。
- [x] **P1-07 Framing consequence depth** — `523ac18`；`side` 會切換可玩路線／手牌／Challenge，`criterion` 會改變 proposition、偏好標籤與第三回合補強卡，並有內容測試。

## P2 — After Build Week

- [ ] 第二個完整議題與第二名 Examiner；
- [ ] 可分享 Blueprint Card；
- [ ] 匿名本機進度、帳號與跨裝置同步；
- [ ] 教師／班級、rubric 與學習報告；
- [ ] Capacitor 與商店發布；
- [ ] moderation 完成後再評估 UGC、互審與多人。
