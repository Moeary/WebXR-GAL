# AGENTS.md

## Project name

**SHOU Aquatic Campus Galgame Demo** — a responsive web demo for a campus youth romance visual novel with a pseudo-3D/VR route.

This file is written for Codex. Follow it whenever building or modifying this repository.

---

## Product brief

Build a browser-based 3D-feeling galgame demo about campus life at Shanghai Ocean University. The love interests are anthropomorphized aquatic species who appear as adult university students, for example sperm whale, tuna, mitten crab, jellyfish, sturgeon, octopus, and horseshoe crab.

The demo must support:

1. A standard responsive web galgame route for desktop, tablet, and mobile.
2. A WebXR/three.js VR route at `/vr` using the same story JSON, panorama backgrounds, character art, expression IDs, and voice/audio assets as the normal route.
3. A simple content-authoring format, preferably JSON, where editors can define who speaks, which expression is shown, which voice clip plays, and which branch or event is triggered.
4. A small but complete playable vertical slice: start screen → campus intro → at least one scene with one heroine → at least one branch choice → ending/result screen.
5. Four initial romanceable adult heroines: sperm whale, bluefin tuna, mitten crab, and Chinese sturgeon.

Assume this is a **non-official fan/prototype project**. Do not use the university logo, official identity assets, real student names, or copyrighted photos unless the user provides licensed assets. Use clearly labeled placeholder assets for the initial demo.

All romanceable characters must be **18+ adult college students**. Keep the demo PG-13. No explicit sexual content.

---

## Recommended stack

Use this baseline unless the existing repo already has a different working stack:

- Vite + React + TypeScript
- Tailwind CSS for responsive layout
- three.js for panorama and VR rendering
- Zod for runtime validation of story JSON
- Vitest for unit tests
- Playwright for end-to-end smoke tests if time permits
- pnpm preferred; npm acceptable if the repo already uses npm

Minimum assumptions:

- Node.js compatible with current Vite requirements.
- TypeScript `strict: true`.
- No backend for the demo. All content lives in static JSON files and local assets.

---


---

## External web galgame research takeaways

Codex should not implement this project in isolation from existing visual novel engines. The current design should borrow the strongest patterns from existing web VN/Galgame tools while keeping the custom shared state engine required for `/game` and `/vr`.

Observed patterns to copy:

1. **WebGAL-style low-friction scripting**
   - Existing WebGAL projects use simple human-readable commands such as `Character: dialogue;`, `changeBg`, `changeFigure`, `bgm`, `choose`, and `setVar`.
   - This project should keep JSON as the source of truth for validation, but it may add a future optional importer from a WebGAL-like shorthand format into JSON.
   - Do not directly depend on WebGAL for the first version because the project needs a custom three.js VR renderer sharing the same state engine.

2. **Monogatari-style web-native thinking**
   - Treat the normal VN as a website: responsive CSS, browser storage, keyboard shortcuts, PWA-friendly structure, and familiar web UI behavior.
   - Build standard VN affordances early: save/load, history/log, auto, skip, settings, restart.

3. **TyranoScript/Ren'Py lesson: browser limits matter**
   - Browser audio must be unlocked by user interaction.
   - Large files and many initial assets hurt startup. Use lazy loading and avoid giant single bundles.
   - Web builds should degrade gracefully and never block the main game because of unsupported browser features.

4. **Pixi'VN / React template lesson**
   - A modern VN route often separates canvas/stage rendering from DOM UI: background/characters in the stage, dialogue box and menu controls in UI.
   - This project can use DOM/CSS for the normal web route and three.js only for the VR/360 route.

5. **ink/Naninovel lesson**
   - Authoring and runtime should be separate. Writers should edit content files; the engine should interpret content into serializable state.
   - The engine should support variables, choices, conditions, persistent flags, and scene/chapter jumps.

Architecture conclusion:

- Keep custom `src/engine/*` with JSON validation and reducer-driven state.
- Keep `/game` and `/vr` as two renderers of the same `GameState`.
- Use existing VN engines as benchmarks, not as direct runtime dependencies, unless the user later explicitly chooses to drop VR or accept a separate VR implementation.

---

## Repository layout

Create or maintain this structure:

```txt
.
├── AGENTS.md
├── package.json
├── index.html
├── public/
│   └── assets/
│       ├── bgm/
│       ├── sfx/
│       ├── voice/
│       ├── panoramas/
│       └── characters/
├── src/
│   ├── main.tsx
│   ├── App.tsx
│   ├── routes/
│   │   ├── HomeRoute.tsx
│   │   ├── GameRoute.tsx
│   │   ├── VrRoute.tsx
│   │   └── EditorPreviewRoute.tsx
│   ├── content/
│   │   ├── game.config.json
│   │   ├── characters.json
│   │   └── chapters/
│   │       └── prologue.json
│   ├── engine/
│   │   ├── schema.ts
│   │   ├── loadContent.ts
│   │   ├── gameState.ts
│   │   ├── reducer.ts
│   │   ├── choiceResolver.ts
│   │   └── assetResolver.ts
│   ├── components/
│   │   ├── GalStage.tsx
│   │   ├── DialogueBox.tsx
│   │   ├── ChoiceList.tsx
│   │   ├── CharacterLayer.tsx
│   │   ├── GameControls.tsx
│   │   └── LoadingOverlay.tsx
│   ├── vr/
│   │   ├── createVrScene.ts
│   │   ├── panorama.ts
│   │   ├── characterBillboards.ts
│   │   ├── input.ts
│   │   └── dispose.ts
│   ├── audio/
│   │   ├── audioBus.ts
│   │   └── voicePlayer.ts
│   ├── styles/
│   │   └── index.css
│   └── tests/
│       ├── contentValidation.test.ts
│       └── reducer.test.ts
└── README.md
```

Do not create a backend, database, authentication layer, or CMS in the initial demo unless explicitly requested.

---

## Development commands

Add these scripts to `package.json`:

```json
{
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "preview": "vite preview",
    "typecheck": "tsc -b --pretty false",
    "lint": "eslint .",
    "test": "vitest run",
    "test:watch": "vitest",
    "validate:content": "vitest run src/tests/contentValidation.test.ts"
  }
}
```

When modifying code, run the smallest relevant checks first. Before declaring completion, run:

```bash
pnpm run typecheck
pnpm run test
pnpm run build
```

If the repo uses npm instead of pnpm, use the equivalent `npm run ...` commands.

---

## Core architecture

### 1. Shared content model

The normal web route and VR route must read from the same content files:

- `src/content/game.config.json`
- `src/content/characters.json`
- `src/content/chapters/*.json`

Do not duplicate story logic for VR. VR should be another renderer for the same `GameState`.

### 2. Engine-renderer separation

Keep logic in `src/engine/*` and visual rendering in route/components/VR files.

Required engine responsibilities:

- Load and validate JSON.
- Hold current chapter, node, speaker, background, visible characters, expression, audio cue, flags, and choice state.
- Advance dialogue.
- Resolve choices and conditions.
- Emit render-friendly state.

Required renderer responsibilities:

- Web route: display panorama-like background, character sprites, dialogue UI, choices, controls.
- VR route: display panorama sphere, character billboards around camera, simple interaction to advance/choose.

### 3. Asset reuse

Use one asset manifest. The same asset IDs must resolve for web and VR:

- Backgrounds: equirectangular 2:1 panorama images in `/assets/panoramas/`.
- Character art: transparent PNG/WebP sprite images or atlas in `/assets/characters/`.
- Voice: compressed audio clips in `/assets/voice/`.
- BGM/SFX: `/assets/bgm/` and `/assets/sfx/`.

The initial demo can use generated placeholders:

- Gradient panorama SVG/PNG backgrounds.
- Flat vector-style character silhouettes.
- Silent placeholder audio or no audio file, but the JSON must support voice fields.

Do not scrape images from the web.

---

## Content JSON design

### `game.config.json`

```json
{
  "gameId": "shou-aquatic-demo",
  "title": "海风课间：海大水族恋爱物语",
  "contentVersion": 1,
  "startChapter": "prologue",
  "startNode": "p001",
  "defaultTextSpeed": 32,
  "audio": {
    "bgmVolume": 0.6,
    "voiceVolume": 0.9,
    "sfxVolume": 0.7
  },
  "routes": {
    "web": "/game",
    "vr": "/vr"
  }
}
```

### `characters.json`

```json
[
  {
    "id": "mako",
    "displayName": "槿蓝",
    "species": "sperm_whale",
    "age": 21,
    "role": "海洋科学学院学生",
    "bio": "安静、记忆力极强，喜欢在图书馆靠窗的位置听低频白噪音。",
    "sprite": {
      "basePath": "/assets/characters/mako/",
      "expressions": {
        "neutral": "neutral.webp",
        "smile": "smile.webp",
        "shy": "shy.webp",
        "thinking": "thinking.webp"
      }
    },
    "voiceBasePath": "/assets/voice/mako/",
    "color": "#6D8FB8"
  },
  {
    "id": "aku",
    "displayName": "赤羽",
    "species": "bluefin_tuna",
    "age": 20,
    "role": "运动社团成员",
    "bio": "行动快，说话也快，常在食堂和操场之间来回冲刺。",
    "sprite": {
      "basePath": "/assets/characters/aku/",
      "expressions": {
        "neutral": "neutral.webp",
        "grin": "grin.webp",
        "annoyed": "annoyed.webp"
      }
    },
    "voiceBasePath": "/assets/voice/aku/",
    "color": "#D95B59"
  },
  {
    "id": "xieyin",
    "displayName": "蟹音",
    "species": "mitten_crab",
    "age": 22,
    "role": "学生会后勤负责人",
    "bio": "嘴硬心软，做事横向推进，擅长把混乱活动整理成表格。",
    "sprite": {
      "basePath": "/assets/characters/xieyin/",
      "expressions": {
        "neutral": "neutral.webp",
        "proud": "proud.webp",
        "flustered": "flustered.webp"
      }
    },
    "voiceBasePath": "/assets/voice/xieyin/",
    "color": "#B66A3C"
  },
  {
    "id": "huilan",
    "displayName": "洄澜",
    "species": "chinese_sturgeon",
    "age": 23,
    "role": "水产与生命方向研究生，长江口保护志愿者",
    "bio": "外表冷静、说话有古典感，对‘回到来处’这件事异常执着。她把洄游看成承诺，把校园地图看成水流。",
    "sprite": {
      "basePath": "/assets/characters/huilan/",
      "expressions": {
        "neutral": "neutral.webp",
        "soft": "soft.webp",
        "serious": "serious.webp",
        "distant": "distant.webp"
      }
    },
    "voiceBasePath": "/assets/voice/huilan/",
    "color": "#78909C"
  }
]
```

### `chapters/prologue.json`

```json
{
  "id": "prologue",
  "title": "临港海风的第一节课",
  "nodes": [
    {
      "id": "p001",
      "type": "line",
      "background": "panorama_campus_gate_morning",
      "bgm": "morning_breeze",
      "speaker": "narrator",
      "text": "开学第一周，临港的风把海水味吹进了校园。你抱着社团招新传单，站在食堂门口发呆。",
      "next": "p002"
    },
    {
      "id": "p002",
      "type": "line",
      "speaker": "xieyin",
      "expression": "proud",
      "voice": "xieyin_p002.ogg",
      "position": "front-right",
      "text": "新同学，别挡在队伍横向移动的路线中间。食堂高峰期要像潮汐一样有秩序。",
      "next": "p003"
    },
    {
      "id": "p003",
      "type": "choice",
      "text": "你准备怎么回应？",
      "choices": [
        {
          "label": "道歉并请她推荐午饭",
          "setFlags": { "asked_lunch_tip": true, "xieyin_affection": 1 },
          "next": "p004a"
        },
        {
          "label": "问她是不是学生会的人",
          "setFlags": { "asked_student_union": true },
          "next": "p004b"
        }
      ]
    },
    {
      "id": "p004a",
      "type": "line",
      "speaker": "xieyin",
      "expression": "flustered",
      "voice": "xieyin_p004a.ogg",
      "text": "推、推荐？那就二食堂二楼吧。别误会，我只是熟悉路线。",
      "next": "end_demo"
    },
    {
      "id": "p004b",
      "type": "line",
      "speaker": "xieyin",
      "expression": "neutral",
      "voice": "xieyin_p004b.ogg",
      "text": "学生会后勤。也就是说，我负责让大家不要在关键节点堵成一只不会走路的蟹笼。",
      "next": "end_demo"
    },
    {
      "id": "end_demo",
      "type": "ending",
      "title": "Demo 结束",
      "text": "你记住了她的名字，也记住了临港海风里有一点蟹黄味的傲娇。"
    }
  ]
}
```


### Optional future shorthand format

JSON remains the canonical source of truth. However, a future editor/importer may accept a WebGAL-like shorthand and compile it into JSON.

Example shorthand:

```txt
changeBg:campus_canteen_morning.webp;
changeFigure:xieyin/proud.webp -right;
bgm:morning_breeze.mp3 -volume=60;
蟹音:新同学，别挡在队伍横向移动的路线中间。-Vxieyin_p002.ogg;
choose:道歉并请她推荐午饭:p004a|问她是不是学生会的人:p004b;
```

Compiled JSON must still pass the Zod schemas and tests. Do not allow shorthand parsing errors to be silent.

### Required node fields

Support these node types:

- `line`: one dialogue or narration line.
- `choice`: player choice with branches.
- `event`: non-dialogue event such as changing background, BGM, flags, or visible characters.
- `ending`: terminal node for demo.

Line node fields:

```ts
type LineNode = {
  id: string;
  type: "line";
  speaker: "narrator" | string;
  text: string;
  background?: string;
  bgm?: string;
  sfx?: string;
  voice?: string;
  expression?: string;
  position?: "front" | "front-left" | "front-right" | "left" | "right";
  enter?: boolean;
  exit?: boolean;
  setFlags?: Record<string, boolean | number | string>;
  next: string;
};
```

Choice node fields:

```ts
type ChoiceNode = {
  id: string;
  type: "choice";
  text?: string;
  choices: Array<{
    label: string;
    condition?: Record<string, boolean | number | string>;
    setFlags?: Record<string, boolean | number | string>;
    next: string;
  }>;
};
```

Validate every JSON file with Zod. Invalid content must fail tests with a useful error message that includes chapter ID, node ID, and field path.

---

## Story and world guidelines

Use campus details as light flavor, not as a documentary claim. Suggested setting anchors:

- Lin-gang sea breeze.
- Canteen queue, smart-card dining, campus clinic, library, sports field, student affairs center.
- Marine science, aquaculture, fisheries, food science, aquatic biology labs.
- Lakeside paths, teaching buildings, club recruitment, evening self-study, typhoon-day class notices.

Character concepts:

- **Sperm whale heroine**: calm, deep voice, exceptional memory, sound/echo motifs, library or lab scenes.
- **Tuna heroine**: athletic, fast, competitive, likes running between canteen and sports field.
- **Mitten crab heroine**: practical, student-union logistics, lateral-thinking jokes, autumn food/culture motifs.
- **Jellyfish heroine**: translucent fashion, dreamy, night campus lighting, bioluminescent metaphors.
- **Chinese sturgeon heroine / 洄澜**: 23-year-old graduate-student temperament, ancient-fish dignity, migration/homecoming motifs, Yangtze estuary conservation, lab/specimen-room and night-campus scenes. Never depict her species as food or collectible; frame her route around respect and conservation.
- **Octopus heroine**: multitasker, art/design club, problem solver, has too many pens and sticky notes.

Avoid:

- Real living persons.
- Real student names or identifiable real student stories.
- Official logo/trademark usage without permission.
- Statements that imply the project is endorsed by Shanghai Ocean University.
- Fetishizing animal traits. Keep anthropomorphism character-driven and respectful.

---


---

## Initial 1-hour story outline

Working title: **《海风课间：洄游的约定》**

Target length:

- 4 chapters.
- About 50-65 minutes of playtime.
- Roughly 12,000-18,000 Chinese characters for a lightly voiced visual novel, depending on text speed, pauses, and choices.
- Each chapter should contain 1-2 meaningful choices and at least one expression/voice change per heroine present.

### Chapter 0 / Prologue: 临港海风的异常报名表

Time: 10-12 minutes.

Core beats:

1. The protagonist enters Shanghai Ocean University as a new adult student and gets lost near the canteen/student activity area.
2. He meets **蟹音**, who is managing club recruitment logistics and canteen queue order.
3. A strange recruitment form titled “水生生物叙事社” appears in his bag; only he can read the last line: “能听见水流的人，请来报道。”
4. First branch: apologize and ask for route help, or ask why the form smells like seawater.
5. End with a hint that multiple girls nearby are watching him as if he has stepped into a current.

Purpose:

- Establish campus comedy, UI tutorial, first choice, and the central mystery.

### Chapter 1: 食堂潮汐与金枪鱼冲刺

Time: 12-15 minutes.

Core beats:

1. Lunch rush in the canteen becomes the first “stage” for campus life.
2. **赤羽** rushes in from sports practice, carrying club flyers and claiming that all good decisions must be made at high speed.
3. 蟹音 and 赤羽 argue over order vs speed. The protagonist chooses whom to help.
4. A small accident causes the protagonist to briefly see 赤羽’s aquatic aura: a blue-silver streak like a fish cutting through water.
5. The club form updates by itself with two names: 蟹音 and 赤羽.

Purpose:

- Establish comedy, heroine contrast, affection flags, and the “aquatic aura” visual system.

### Chapter 2: 图书馆低频回声

Time: 12-15 minutes.

Core beats:

1. The protagonist follows a clue to the library or a quiet study area.
2. He meets **槿蓝**, who recognizes every small sound in the room and remembers things the protagonist never said aloud.
3. 槿蓝 explains that the girls are not “monsters” but aquatic lives temporarily taking human form to study, remember, and protect the relationship between people and water.
4. A choice determines whether the protagonist responds with curiosity, fear, or humor.
5. The chapter ends with 槿蓝 warning that another senior, **洄澜**, is less willing to trust humans.

Purpose:

- Reveal the fantasy premise in a gentle way and prepare the more serious Chinese sturgeon route.

### Chapter 3: 洄游夜巡

Time: 15-18 minutes.

Core beats:

1. At dusk, the protagonist is asked to help with a campus night-walk event tied to water ecology and conservation.
2. He meets **洄澜**, a composed graduate student with sturgeon motifs: silver-gray accessories, armor-like hair ornaments, and a habit of speaking about “routes” rather than “roads.”
3. 洄澜 tests him with a question: “如果一条回家的路被截断，记住地图还有意义吗？”
4. The player helps choose exhibit materials: campus daily life, scientific data, or personal memory. This sets a route flag.
5. 洄澜 softens after seeing the protagonist treat her species and route as living memory rather than as trivia.
6. The chapter ends with all four heroines agreeing to build a small “海风与洄游” booth for the club showcase.

Purpose:

- Introduce the conservation theme, make 中华鲟 emotionally central, and give the demo its strongest dramatic scene.

### Chapter 4 / Demo Finale: 蓝色社团展

Time: 12-15 minutes.

Core beats:

1. The club showcase opens with a shared exhibit: canteen tide map, running route map, low-frequency sound corner, and migration route panorama.
2. The player’s previous flags decide which heroine gets the most intimate closing scene.
3. Non-route ending: the group accepts the protagonist as the first human member of the 水生生物叙事社.
4. 洄澜 route teaser: she invites him to help document a future “returning current” at the estuary.
5. Final image: night wind across campus, the panorama slowly turns, and the four heroines’ voices overlap into the sound of water.

Purpose:

- Finish the 1-hour demo cleanly while leaving room for heroine routes.

### Suggested route flags

```json
{
  "xieyin_affection": 0,
  "aku_affection": 0,
  "mako_affection": 0,
  "huilan_affection": 0,
  "trusted_aquatic_secret": false,
  "chose_order": false,
  "chose_speed": false,
  "chose_memory": false,
  "chose_science": false,
  "chose_campus_life": false
}
```

### Expansion guidance for AI writing

When asking an AI to expand a chapter, provide:

1. Chapter title and target length.
2. Active heroines and their current affection flags.
3. Required campus location.
4. Required factual anchors, if any.
5. Required JSON node IDs.
6. Required branch choices and flag changes.
7. Tone: campus youth romance, light comedy, marine fantasy, PG-13.
8. Constraint: all characters are adult university students; no official endorsement; no real-person data.

Example prompt for future expansion:

```txt
请把 Chapter 3《洄游夜巡》扩写成 Galgame 剧本 JSON。
目标 3500-4500 中文字。
角色：男主、洄澜、槿蓝，结尾让蟹音和赤羽短暂登场。
地点：夜晚校园、生态展示准备区、临港海风意象。
必须有 2 个 choice 节点，分别设置 huilan_affection 和 chose_science/chose_memory/chose_campus_life。
每个 line 节点包含 speaker、text、expression、voice、next。
保持 PG-13，不使用真实学生姓名，不暗示校方背书。
```

---

## Web route requirements

Route: `/game`

Implement:

- Full-viewport galgame stage.
- Background layer using the current panorama asset; use CSS `object-fit: cover` and a slight horizontal pan effect only when motion is enabled.
- Character layer with sprite position presets.
- Dialogue box with speaker name, line text, text-speed reveal, skip-to-end on click/tap, then next on second click/tap.
- Choice overlay.
- Controls: Auto, Skip, Log, Settings, Restart.
- Responsive layout:
  - Mobile: dialogue box bottom, large tap targets, character art cropped safely.
  - Tablet/desktop: wider dialogue box, optional side log panel.
  - Do not create separate mobile logic; use CSS breakpoints and shared components.
- Accessibility:
  - Keyboard: Space/Enter advances, number keys choose options, Esc opens menu.
  - Captions for voice lines are always visible as dialogue text.
  - Respect `prefers-reduced-motion`.
  - Text contrast must be readable over backgrounds.

---

## VR route requirements

Route: `/vr`

Use three.js directly. Do not make WebXR mandatory for accessing the route.

The `/vr` route must provide:

1. A normal browser fallback where the user can look around with pointer drag or device orientation where available.
2. A WebXR entry button when supported.
3. The same dialogue progression as `/game`.
4. Same panorama background and heroine textures.
5. Character billboards placed around the user, creating a pseudo-3D scene.

Implementation constraints:

- Use `THREE.WebGLRenderer` with `renderer.xr.enabled = true`.
- Use `VRButton.createButton(renderer)` for WebXR entry.
- Use an inverted sphere or `BackSide` material for equirectangular panorama backgrounds.
- Use transparent planes or sprites for heroine textures.
- Keep player position stationary in the demo; do not implement locomotion unless requested.
- Place speaking heroine near the front at roughly 2-3 meters from camera.
- Non-speaking visible heroines may be placed front-left/front-right at lower opacity or idle pose.
- Use raycasting or a gaze/click reticle for advance and choices in VR.
- Keep DOM dialogue overlay for non-immersive mode. For immersive VR, use a simple in-scene text panel or minimal gaze prompts if DOM overlay is not available.
- Dispose old textures, materials, and geometries when switching scenes.
- Handle missing WebXR gracefully by showing a message: “当前浏览器不支持沉浸式 VR，可继续使用 360° 预览模式。”

Do not block the normal web demo if WebXR support is missing.

---

## Content validation requirements

Create `src/engine/schema.ts` with Zod schemas for:

- Game config
- Character definition
- Chapter
- Node union: line, choice, event, ending
- Asset manifest if implemented

Create `src/tests/contentValidation.test.ts` that imports all JSON content and validates:

- IDs are unique.
- `startChapter` and `startNode` exist.
- Every `next` target exists in the same chapter or resolves through explicit chapter jump syntax if implemented.
- Every character speaker ID exists unless speaker is `narrator`.
- Every expression exists in that character’s expression map.
- Every choice has at least one option.
- All romanceable character ages are >= 18.

---

## State machine requirements

Represent game state as serializable data:

```ts
type GameState = {
  chapterId: string;
  nodeId: string;
  history: DialogueHistoryItem[];
  flags: Record<string, boolean | number | string>;
  currentBackground?: string;
  currentBgm?: string;
  visibleCharacters: Array<{
    characterId: string;
    expression: string;
    position: string;
  }>;
};
```

Implement pure reducer functions where possible:

- `advance(state, content)`
- `choose(state, choiceIndex, content)`
- `applyEvent(state, eventNode)`
- `restart(content)`

Do not embed React state logic inside content parsing. Do not embed three.js objects inside game state.

---

## Audio requirements

- Use one `audioBus` for BGM/SFX/voice.
- Voice clips are optional. Missing clips must not crash the demo.
- Stop or fade the previous voice when advancing to a new voiced line.
- BGM should loop and crossfade when changed.
- Provide volume settings in local storage.
- Respect browser autoplay restrictions: start audio only after user interaction.

---

## Styling direction

Visual direction: campus youth romance, light marine fantasy, clean UI.

Suggested palette:

- Ocean blue
- Warm sunset orange
- Pearl white
- Deep navy dialogue overlay
- Accent color per heroine

UI should feel like a polished prototype, not a generic dashboard.

Avoid heavy anime-specific assumptions in code. Use generic `CharacterSprite`, `expression`, `pose`, and `voice` concepts so art direction can change later.

---

## Performance budgets

For the first demo:

- Keep initial JavaScript reasonable; lazy-load `/vr` code.
- Lazy-load chapter assets.
- Use compressed WebP/AVIF for static images where possible.
- Use OGG/MP3 voice clips.
- Provide lower-resolution panorama variants for mobile.
- Avoid loading all heroine assets at startup.
- Do not add large dependencies without justification.

VR-specific:

- Prefer 4096x2048 panoramas for demo VR; allow higher resolution later.
- Use basic materials first.
- Minimize transparent overlapping planes.
- Avoid real-time postprocessing in the first version.

---

## Testing and verification

Codex must verify at least:

1. `pnpm run typecheck` passes.
2. `pnpm run test` passes.
3. `pnpm run build` passes.
4. Manual smoke path:
   - Home route opens.
   - `/game` starts the prologue.
   - Dialogue advances.
   - A choice appears.
   - Choosing an option changes the next line.
   - `/vr` opens without crashing even when WebXR is unavailable.
   - Missing audio files do not crash playback.

If a command cannot be run, report exactly why and what remains unverified.

---

## Coding conventions

- TypeScript strict mode.
- Prefer small modules with explicit types.
- Use named exports for reusable functions/components.
- Keep components presentational where possible.
- Keep side effects in hooks or route-level containers.
- Do not mutate content JSON after load.
- Do not store non-serializable three.js objects in global game state.
- Add comments only for non-obvious logic, especially VR math and content validation.
- Do not silence TypeScript errors with `any` unless there is a narrow, documented reason.
- Do not add production dependencies without updating this file or README with rationale.

---

## Initial implementation plan for Codex

When starting from an empty directory, proceed in this order:

1. Scaffold Vite React TypeScript app.
2. Install baseline dependencies: `three`, `zod`, Tailwind CSS tooling, Vitest, and lint tooling.
3. Add repository structure from this file.
4. Create placeholder content JSON for config, characters, and prologue.
5. Implement Zod schemas and content validation tests.
6. Implement pure game reducer and tests.
7. Implement `/game` responsive galgame route.
8. Implement audio bus with safe no-op behavior for missing files.
9. Implement `/vr` route with lazy-loaded three.js scene.
10. Add README with run commands and demo controls.
11. Run typecheck, tests, and build.
12. Report what was implemented and what is still placeholder.

Do not start by building VR first. The normal game route and content engine are the foundation.

---

## Definition of done for the first demo

The task is complete when:

- A user can run the app locally and play a short scene from start to end.
- Content is editable through JSON without touching React or three.js code.
- At least four heroine character definitions exist, including the Chinese sturgeon heroine `huilan`.
- At least one heroine appears in the web route with expression changes.
- The same heroine asset can appear in the VR route as a billboard.
- At least one choice changes a flag and branches to a different line.
- Build, typecheck, and tests pass.
- README explains how to run, edit JSON, and preview VR fallback.

---

## Suggested README summary

Include these sections in `README.md`:

- Project overview
- Local setup
- Scripts
- Content editing guide
- JSON schema overview
- Asset naming guide
- Web route controls
- VR route notes and browser support warning
- Known limitations
- Licensing/asset notice

---

## Hard no-go list

Do not:

- Use the Shanghai Ocean University logo or official visual identity without permission.
- Claim official endorsement.
- Scrape copyrighted campus photos or character art.
- Include real student/person data.
- Make WebXR required for the main demo.
- Store story content inside React components.
- Fork separate content for VR and web.
- Build a complex CMS, backend, or multiplayer system for the first demo.
- Add AI-generated runtime chat unless explicitly requested; this is a scripted galgame demo.
