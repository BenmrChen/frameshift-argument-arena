# Credits and licenses

FrameShift 的遊戲規則、世界構圖、論證紀念物組合、UI、文案與程式碼為本專案原創。第三方 3D 零件來自 Kenney，依 Creative Commons Zero 1.0（CC0）使用。CC0 不強制標註，但本專案保留來源以利授權稽核與感謝作者。

## Kenney 3D assets

| Pack | Creator | Source | License | Use in FrameShift |
| --- | --- | --- | --- | --- |
| Nature Kit | Kenney | [kenney.nl/assets/nature-kit](https://kenney.nl/assets/nature-kit) | CC0 1.0 | trees, rocks, plants, bridge, signs and small scenic props |
| Fantasy Town Kit | Kenney | [kenney.nl/assets/fantasy-town-kit](https://kenney.nl/assets/fantasy-town-kit) | CC0 1.0 | windmill, watermill, wheel, gate, fountain and architectural pieces |
| Space Kit | Kenney | [kenney.nl/assets/space-kit](https://kenney.nl/assets/space-kit) | CC0 1.0 | Coach Nova base character, observatory, dish, relay, generator and crystals |
| Prototype Kit | Kenney | [kenney.nl/assets/prototype-kit](https://kenney.nl/assets/prototype-kit) | CC0 1.0 | flag, shield, pipes and interaction props |

下載日期：2026-07-17。每個素材包附帶的原始 `License.txt` 保存在 `public/assets/kenney/<pack>/`；逐包紀錄見 `docs/asset-manifest.csv`。

FrameShift 不使用 AWS 服務圖示、Card Clash 卡面、角色、關卡、商標或其他 AWS 美術素材。AWS Card Clash 僅作為「模型化世界、場景內棋盤、邊緣 HUD、卡牌部署」的產品結構參考。

## Typography

The web build requests the following Google Fonts from `fonts.googleapis.com`; each is distributed under the SIL Open Font License 1.1. The CSS includes system fallbacks so the deterministic game remains usable if the font request is unavailable.

| Font | Source | License | Use |
| --- | --- | --- | --- |
| Fredoka | [Google Fonts](https://fonts.google.com/specimen/Fredoka) | SIL OFL 1.1 | friendly display headings and game labels |
| Nunito / Nunito Sans | [Nunito](https://fonts.google.com/specimen/Nunito), [Nunito Sans](https://fonts.google.com/specimen/Nunito+Sans) | SIL OFL 1.1 | interface and body copy |
| DM Mono | [Google Fonts](https://fonts.google.com/specimen/DM+Mono) | SIL OFL 1.1 | compact mission telemetry |

This is a third-party runtime request. Self-hosting the font files remains an optional post-submission hardening task; it is not described as an offline asset.
