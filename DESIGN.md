# FrameShift Visual System

Status: implementation source of truth
Last updated: 2026-07-21

## 1. Product feeling

FrameShift is a playable 3D learning adventure, not a dashboard with game decoration. It should feel like opening a premium animated board game: bright sky, a hand-built miniature world, chunky readable objects, friendly motion, and a clear sense that every decision changes the scene.

The target feeling is:

- curious, warm, adventurous, and tactile;
- approachable for first-time argument learners without looking childish;
- dense enough to reward looking around, but calm enough that the next action is obvious;
- game-first in composition, with instructional UI supporting the world rather than covering it.

## 2. Reference translation

AWS Card Clash is a structural reference, not a branding or asset reference. FrameShift translates these patterns into its own world:

| Reference pattern | FrameShift translation |
| --- | --- |
| Full-screen modeled path-selection world | The Idea Archipelago, a floating academy map with distinct argument districts |
| Architecture puzzle embedded in a 3D environment | A physical argument workbench set inside an animated academy plaza |
| Cards as deployable services | Cards as build commands that construct argument monuments |
| NPCs and environmental hazards | Coach Nova, question storms, cracks, and repair effects |
| Peripheral HUD | Scores, Focus, round, hand, and End Turn stay at viewport edges |

Never copy AWS logos, service icons, card fronts, characters, named levels, or architecture puzzles.

## 3. Composition rules

### Home

- The 3D world occupies the full viewport below the 64 px top rail.
- The camera looks across an archipelago with at least three modeled districts and a visible route.
- The logo and primary action float over open sky; no large white mission panel may cover the world.
- A compact mission ticket may use at most 28% of the viewport width.

### Framing calibration

- Framing is a four-beat playable calibration sequence, not a settings form or simultaneous option matrix.
- Show one plain-language question at a time: identify the behavior, lock the context, choose the win condition, then choose the side.
- Every choice card needs a concrete example and a consequence preview; labels alone are not enough for a first-time argument learner.
- Coach Nova responds immediately after each lock-in, and a four-node route plus Clarity meter makes progress visible.
- The live mission sentence evolves after every answer. Blueprint generation stays locked until all four beats are complete.
- The incoming claim, examples, feedback, status, and buttons must all use the active locale. Never hard-code English instructional content into the Traditional Chinese path.
- Keep the 3D Idea Archipelago visible behind the calibration layer. One active challenge panel may dominate; never return to two large document-like columns.

### Build table

- The 3D board is the hero and must remain visible across at least 65% of the viewport height.
- The five slot monuments sit inside the 3D scene. Empty slots use smaller opaque clay maquettes on sculpted foundations, not transparent shells or blank DOM cards.
- The HTML interaction targets are transparent/low-profile labels aligned with the monuments.
- Coach Nova occupies an actual position in the world and reacts to play.
- The hand is a shallow bottom rail. At 1080 px square it may use at most 29% of the height.
- Round, scores, Focus, and Deploy stay in edge HUD modules. Avoid sidebars taller than half the scene.
- The hand rail always exposes a three-beat turn guide—pick, place, deploy—and advances its active state with the player; onboarding must not depend on a paragraph of instructions.

### Supporting screens

- Framing and detail screens may use panels, but retain the same sky, toy materials, chunky borders, and scenic depth.
- Results show the completed diorama first and analysis second.
- WebGL failure preserves the bright world language through a lightweight 2D diorama, explains that the rules still work, and offers both continued play and a 3D retry; never replace the game with a dark error panel.

## 4. Argument monuments

Cards never become upright colored rectangles in the world. A successful deployment builds one of these models:

| Slot | World object | Silhouette and motion |
| --- | --- | --- |
| Claim | Beacon Hall | stepped civic pavilion, tall flag, rotating signal ring |
| Reason | Logic Workshop | twin gear drums, bridge span, turning wheel |
| Evidence | Evidence Observatory | domed archive, telescope/crystal lens, orbiting data lights |
| Warrant | Inference Bridge | two relay towers joined by an energized arch |
| Boundary | Guardrail Garden | hedge/fence gate, shield crest, opening protective petals |
| Rebuttal | Counterweight Deck | spring hammer and shield burst; temporary tactic, not a board slot |

Each built monument requires a readable silhouette, at least three material groups, secondary props, contact shadow, and one idle animation. The empty foundation must foreshadow the completed object.

## 5. Materials and color

### World palette

| Token | Hex | Use |
| --- | --- | --- |
| Sky | `#79D7F2` | clear background and water reflections |
| Cloud | `#F7FCFF` | atmospheric forms and high-contrast type fields |
| Grass | `#77C95B` | islands and gardens |
| Soil | `#9B6848` | island sides and path edging |
| Path | `#F5D58A` | routes and board surface |
| Ink | `#15334A` | text and chunky outlines |
| Navy | `#243B68` | HUD shells and deep contrast |
| Coral | `#FF6F61` | primary action and challenge energy |
| Gold | `#FFC94A` | rewards and Evidence |
| Teal | `#24BDA5` | valid connection and Boundary |
| Violet | `#8B6DDE` | Warrant and inference energy |

Use color as an accent on a shared toy-material system. Do not make entire screens monochrome by slot type. Dark navy is allowed only for compact HUD shells and night/result moments, never as the global page background.

### Material language

- broad bevels and softened edges;
- painted wood, glazed ceramic, soft rubber, foliage, and warm metal;
- medium roughness with selective highlights; avoid glass-panel sci-fi surfaces;
- contact shadows and directional sunlight do most of the depth work;
- emissive material is reserved for active connections, Focus, and challenge effects.

## 6. Typography

- Display: `Fredoka`, weight 650–700; friendly, chunky, and used for game titles and large numbers.
- UI/body: `Nunito Sans`, weight 600–800; readable in English and Traditional Chinese fallbacks.
- Data labels: `DM Mono`, weight 500; use sparingly for round, Focus, and debug-like labels.
- Chinese fallback: `PingFang TC`, `Noto Sans TC`, sans-serif.

No display headline should use letter-spacing above `.03em`. Uppercase mono labels may use up to `.1em`. On desktop and square layouts, gameplay body copy must be at least 14 px, interactive labels at least 12 px, and secondary data labels at least 10 px. Smaller type is reserved only for the constrained phone-landscape HUD.

## 7. Shape and UI

- HUD shells use asymmetrical clipped corners or thick offset shadows, not generic white rounded cards.
- Primary buttons have a 3D toy-button construction: bright face, dark lower edge, 12–16 px radius, and a 3–5 px pressed travel.
- Cards have a chunky outer frame, illustrated/model-preview window, clear cost gem, and no dense tag cloud on the default face.
- Empty slots show a name plaque and one short question. Detailed rules open on demand.
- White surfaces are warm and slightly opaque; large white rectangles are prohibited over the main 3D scene.
- Unbuilt monument previews must remain fully opaque. Use smaller scale, matte clay materials, and restrained accent tint to distinguish them from completed buildings.

## 8. Motion and camera

- Home camera slowly orbits 3–5 degrees and responds gently to pointer movement.
- On deployment: the selected card lifts, flies toward the slot, becomes a light blueprint, and the monument assembles upward in 650–900 ms.
- Successful connection sends a pulse along the 3D path; invalid play gives a soft wobble and brief coral spark.
- Coach Nova has breathing, blinking, looking, and celebration/question reactions.
- Camera impulses are short and under 4% of view distance. No constant shake.
- Respect `prefers-reduced-motion`: disable orbit, bounce, and particle bursts while preserving state changes.

## 9. Asset policy

- Environment and prop models may use Kenney CC0 packs recorded in `docs/asset-manifest.csv`.
- Argument monuments are original compositions made from credited CC0 parts plus FrameShift-authored geometry and materials.
- Preserve included license files under the corresponding asset directory.
- Optimize for web: load only selected GLB files, reuse cloned scenes, cap pixel ratio, and lazy-load the 3D renderer.
- HTML remains the interaction and accessibility authority; WebGL remains the presentation layer and never decides game rules.

## 10. Visual acceptance gate

A screen fails review if any of these are true:

- it could be mistaken for a SaaS dashboard;
- the 3D canvas reads as wallpaper behind DOM panels;
- deployed slots are represented only by cards or colored boxes;
- the world lacks distinct foreground, midground, and background depth;
- the player cannot identify Claim, Reason, Evidence, Warrant, and Boundary by silhouette;
- UI covers more than 35% of the active build scene;
- the screenshot is predominantly black, gray, or white;
- the first frame does not show a designed 3D character, landmark, or world route.
- a framing screen presents more than one unanswered decision at the same time;
- a localized screen contains a hard-coded instruction, claim, example, or progress label in another language.
