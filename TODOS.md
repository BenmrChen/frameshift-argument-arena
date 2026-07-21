# FrameShift TODOs

最後更新：2026-07-21
原則：P0 全部關閉前不開始 P2；完成項目必須附 commit、測試或外部證據。

## P0 — OpenAI Build Week submission blockers

- [x] **P0-01 Repair deterministic closure** — `523ac18`、`855ed3f`；原 Challenge／actions 會依 repaired board 重算，64／1 Crack 修成 94／0 Crack，返回 X-ray 保留結果；unit＋E2E 通過。
- [x] **P0-02 Repair 3D comparison** — `855ed3f`；Repair 延續完整 Argument Workshop，顯示前後卡片、連線、Crack、Mastery delta、修復目標與 Nova 教練；desktop screenshot 已驗證。
- [x] **P0-03 Explain every move** — `855ed3f`；Nova 掃描、卡牌 statement、雙語非法部署 `aria-live`、slot／connection Crack 與文字標記已完成；locale＋keyboard E2E 通過。
- [x] **P0-04 Full-journey localization** — `855ed3f`；英文與繁中成功旅程、中文偏好 reload、`html lang`、1080×1080 與手機橫向 E2E 通過。
- [x] **P0-05a GPT-5.6 integration implementation** — `9f305b0`；server-only Responses API＋GPT-5.6 Structured Outputs、sanitized snapshot、protected fields、timeout／refusal／rate-limit／schema／無 key fallback，13 個 AI contract/client/gateway tests 通過。
- [ ] **P0-05b Authenticated production evidence** — 在最終公開環境設定 `OPENAI_API_KEY`，保存一次真實 GPT-5.6 成功 response ID、一次離線 fallback 截圖與無痕 smoke test；完成前不可聲稱 production live AI 已驗證。
- [x] **P0-06a Public deployment** — 2026-07-21 已部署 `https://frameshift-argument-architect.vercel.app`；source `7801b2b`、merged main `40d6ae`、Vercel deployment `dpl_5bXitjPAUg7jx77JaHXTCdwZwVrG`。Home 200，`/api/coach` 已修正 ESM runtime crash，缺 key 時正確回 `503 NOT_CONFIGURED` JSON。
- [ ] **P0-06b Public smoke evidence** — 以無登入桌面完成完整旅程，並以手機橫向完成至少一回合與 Repair；記錄 console／network 與日期。
- [ ] **P0-07 First-player evidence** — 3–5 位首次玩家；記錄首次部署、完整局時間、連線說明、repair 是否改善與三大阻塞。完成證據：`docs/BUILD_WEEK_FINAL_REVIEW.md` 測試表。
- [ ] **P0-08 Submission package** — README、Devpost 英文 draft、thumbnail、公開 repo／LICENSE、Education 類別與 Codex Session ID 已完成；HyperFrames 最終影片架構與真人逐字稿已定。剩餘：使用者錄音、合成／公開 YouTube、把 production URL／影片填回 Devpost、正式 submit 與 confirmation。

## P1 — High-value credibility and UX

- [x] **P1-01 Semantic contract** — `e44123f`；`Card.scope`／`Card.relation`、shared tag＋scope subset＋relation compatibility 與 mismatch tests 已完成，UI 會區分想法、範圍與推論不合。
- [ ] **P1-02 Typed EventLog** — UI、replay 與 GPT 解釋共享版本化事件資料，不從畫面 state 逆推。
- [x] **P1-03 Rescue states** — `e44123f`；雙語 3D loading、WebGL 初始化失敗的明亮 2D rescue／重試、offline 與 GPT timeout／rate-limit fallback 均有可操作路徑；mock WebGL failure E2E 通過。
- [x] **P1-04 Evidence quality** — `e44123f`；每張 Evidence 具 method／scope metadata，詳情與 X-ray 直接顯示來源適用限制。
- [x] **P1-05 Accessibility** — `e44123f`；safe-area、Crack 非顏色提示、screen-reader status、modal focus trap／restore 與手機橫向主要操作 44px audit 已完成；鍵盤／viewport E2E 通過。
- [ ] **P1-06 Performance budget** — GLB prototype 已改為 module-level cache、未使用素材從載入清單移除，完整旅程由每畫面 31 次降為整頁 26 次；仍需低階手機量測 scene ready、GPU memory 與 637.1 kB raw／163.4 kB gzip 3D chunk。
- [x] **P1-07 Framing consequence depth** — `523ac18`；`side` 會切換可玩路線／手牌／Challenge，`criterion` 會改變 proposition、偏好標籤與第三回合補強卡，並有內容測試。

## P2 — After Build Week

- [ ] 第二個完整議題與第二名 Examiner；
- [ ] 可分享 Blueprint Card；
- [ ] 匿名本機進度、帳號與跨裝置同步；
- [ ] 教師／班級、rubric 與學習報告；
- [ ] Capacitor 與商店發布；
- [ ] moderation 完成後再評估 UGC、互審與多人。
