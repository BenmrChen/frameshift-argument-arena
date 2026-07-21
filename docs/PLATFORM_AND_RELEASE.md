# 平台與發佈要求

狀態：Argument Architect 架構與合規基準

最後更新：2026-07-21

本文件是產品／工程指南，不構成法律意見。正式提交商店前必須重新確認當時政策與適用法律。

## 1. 平台策略

### 確定路線

1. 先建立響應式 React／TypeScript Web App；
2. 遊戲規則、schema 和內容保持平台中立；
3. OpenAI call 和 API secret 全部放在 server；
4. Build Week 提供免安裝的公開 Web demo；
5. Web 垂直切片穩定後，以 Capacitor 封裝 iOS 與 Android；
6. 正式上架前補足原生價值，不能只是簡單 WebView wrapper。

不採用 Expo／React Native 作為 Build Week 主架構。剩餘時間內，Web-first 更容易完成評審可直接開啟、視覺完整且可靠的 demo。

### 建議邊界

```text
apps/web                 瀏覽器 client
apps/mobile              Capacitor shell 與原生設定（賽後）
packages/game-core       藍圖、槽位、連線、Challenge 與計分
packages/content         任務、藍圖、卡牌、evidence pack、本地化
packages/ui              共用元件與 design tokens
server                   AI gateway、rate limit；typed event log 為後續 target
```

MVP 不需要一開始就建立完整 monorepo，但程式不可把規則、OpenAI call 與 UI 緊密混在一起。

## 2. Phase 1 的跨平台要求

- 桌面／平板橫向是評審 demo 的主要版面；
- 手機以橫向操作為主；
- 直向手機顯示旋轉提示，或提供不阻塞流程的簡化版面；
- 不能有 hover-only action；
- 點擊卡牌後選擇槽位是必備操作；drag-and-drop 只是快捷方式，不得成為唯一路徑；
- 統一 pointer、touch 和 keyboard input；
- 手機橫向的主要操作至少 44 × 44 px；較小的視覺 info control 必須以 invisible hit area 擴大實際命中範圍；
- 支援 safe area；
- 不使用固定 desktop viewport；
- 手機寬度仍能閱讀卡牌重點、槽位狀態與 Challenge target；
- 鍵盤操作可以在手牌、合法槽位、卡牌詳情與確認按鈕之間完成整個回合；
- modal／resolution dialog 必須 trap focus，Escape 關閉適用的 modal，關閉後焦點回到原觸發 control；
- 連線有效性、Crack 與必要槽位不可只靠顏色傳達；
- orientation change 不得清除遊戲狀態；
- storage 必須經過抽象介面，不散落直接呼叫 `localStorage`；
- server URL 與平台設定不可 hard-code；
- 所有素材必須保留授權紀錄。

## 3. 語言策略

- 開發文件以繁體中文為唯一主版本；
- 遊戲 UI 預設英文，可切換繁體中文；
- 所有使用者文字從第一天進入 localization layer；
- 程式識別字、schema、API 欄位和卡牌類型維持英文；
- 比賽提交前，從中文定稿輸出英文 README、Devpost 文案、字幕與影片腳本；
- 不在規格仍變動時同步維護中英文兩套文件。

## 4. 正式 App 的原生價值

App Store／Google Play 送審前加入多項原生能力：

- 離線教學與一個 cached topic；
- 原生 share sheet；
- haptic feedback；
- 平台返回導覽；
- 原生 splash、icon 與 lifecycle；
- topic 或保存場次的 deep link；
- 網路恢復與 offline state；
- 選配的學習提醒通知。

帳號或付費功能出現後，再加入 purchase restoration 與 subscription management。

## 5. AI gateway 與安全

- OpenAI API key 永遠不能放在 Web 或 mobile client；
- 使用版本化 Structured Outputs 並驗證；
- 設定 request budget、timeout、retry 上限與人工策展 fallback；
- 自由輸入與生成內容必須符合內容政策；
- 對生成內容提供 in-app report；
- 只保存調查錯誤所需的最少資料；
- 模型不得發明證據，也不得修改 blueprint、slot compatibility、connection、Challenge target、Crack、Mastery 或其他 deterministic 規則；
- 清楚告知玩家哪些文字會送往 OpenAI 或其他 AI provider。

## 6. 目標年齡與未成年使用者

第一版定位：

- 為 14 歲以上青少年與成人設計，不以 13 歲以下兒童為目標；
- 第一版不申請 Apple Kids Category；
- 不使用「for kids」行銷文字；
- 不加入廣告或非必要第三方 analytics；
- 除非未來功能確實需要，不收集學校、完整生日、位置、聯絡人或真實姓名；
- 玩家自由輸入預設為私人資料，不公開分享。

課堂或兒童導向版本需要另外處理家長／學校同意、資料保留、校園控制與隱私審查。

## 7. 帳號與刪除

MVP：

- 不強制登入；
- 匿名本機進度；
- 核心遊戲在沒有帳號時也能完成。

加入帳號後：

- iOS／Android 提供 App 內刪除帳號；
- Google Play 提供 Web 刪除請求 URL；
- 依公開政策刪除或匿名化進度、prompt history 和識別碼；
- 支援撤銷 social login；
- iOS 使用第三方 social login 時，依政策提供等價的隱私保護登入方式，除非符合明確例外。

## 8. User-generated content

私人 prompt 不等於公開社群功能。未來若加入公開辯題、留言、牌組、PvP 訊息或 profile，必須先加入：

- 使用條款與社群規範；
- 輸入和發佈過濾；
- 檢舉內容與檢舉使用者；
- block controls；
- moderation queue 與處理流程；
- 公開 support contact；
- 年齡控制與 escalation procedure。

沒有可運作的 moderation 前，不推出公開 UGC 或聊天。

## 9. 隱私與商店揭露

正式發佈前維護 data inventory：

- 玩家文字與 AI 回應；
- 帳號識別碼；
- 進度與 event logs；
- crash reports 與 analytics；
- purchases 與 entitlements；
- moderation reports；
- 所有第三方 SDK。

公開頁面至少包含：

- Privacy Policy；
- Terms of Service；
- AI disclosure 與 content policy；
- support／contact；
- 有帳號後的 account deletion；
- 美術、音效與 open-source credits。

Apple App Privacy 與 Google Play Data Safety 必須依實際程式和第三方 SDK 行為填寫。

## 10. 付款與 entitlement

Mobile App 內銷售數位功能、subscription、topic pack、AI quota 或 cosmetic item 時，必須遵守 Apple In-App Purchase 與 Google Play Billing。

```text
store transaction → server verification → account entitlement → client access
```

Entitlement service 需要支援 restore、refund／revocation 更新，以及政策允許時的跨平台存取。

## 11. 商店準備清單

### 產品

- 具備原生價值；
- 流程完整穩定；
- 沒有 placeholder screen；
- 需要登入時提供 reviewer demo account 或核准的 demo mode；
- 截圖與 age rating 正確；
- 可聯絡的 support。

### 安全與隱私

- AI disclosure 與 report control；
- App 內可存取 Privacy Policy；
- 正確 data declarations；
- 適用時提供 account deletion；
- 不要求無關 permissions；
- 任何公開分享功能都有 moderation。

### 工程

- server-side secrets；
- production error handling；
- 適用時提供 purchase restoration；
- offline／network states；
- 多種裝置尺寸測試；
- accessibility 與 localization 檢查；
- 素材授權 audit。

## 12. 正式政策參考

- Apple App Review Guidelines: https://developer.apple.com/app-store/review/guidelines/
- Apple App Privacy: https://developer.apple.com/app-store/app-privacy-details/
- Google Play AI-Generated Content: https://support.google.com/googleplay/android-developer/answer/13985936
- Google Play User-Generated Content: https://support.google.com/googleplay/android-developer/answer/9876937
- Google Play Families: https://support.google.com/googleplay/android-developer/answer/9893335
- Google Play Account Deletion: https://support.google.com/googleplay/android-developer/answer/13327111
- Google Play Payments: https://support.google.com/googleplay/android-developer/answer/9858738
- Google Play Data Safety: https://support.google.com/googleplay/android-developer/answer/10787469
