# expo-teleprompter

A floating teleprompter that grows from a small trigger into a script editor, collapses into a REC pill, then expands into a karaoke-style prompter that sweeps through the script word by word — all inside one measured, morphing container.


<img width="1080" height="607" alt="km_20261107_1080p_60f_20261209_033450-ezgif com-video-to-gif-converter" src="https://github.com/user-attachments/assets/126c13b4-6c06-4a39-a33f-e7fa4a531794" />

---

## ✨ Features

- 💊 **Trigger-to-pill morph** — a `44 × 44` circle springs in and, in the demo, auto-expands into an `88`-high pill as its width grows. The copy and record buttons stagger in during the reveal.
- 📜 **Script editor** — paste or type a script, tap **Edit** to refocus the input, tap the card background to dismiss the keyboard. **Start Recording** stays disabled until the trimmed script is non-empty.
- 🧲 **Measured container** — the pill and script layers report their own `onLayout` size through `MorphContentLayer`, the REC card size is registered as `scriptWidth × 200`, and `useMorphBox` animates the container to the active size.
- 🎛️ **Six-stage state machine** — `pill → script → collapsing → holding → expanding → playing`, with the container switching its collapsed target from the `44 × 44` trigger to the `120 × 32` REC pill while recording.
- 🎞️ **Morph-in-place transitions** — pill content fades out as the card grows; script content fades in between 45% and 92% of the height change; the border radius interpolates from `44` to `36`.
- ⏱️ **Word-weighted timing** — timing is generated at a 130 WPM baseline, and longer words receive proportionally more time. The playback clock multiplies elapsed time by `1.2`.
- 🎤 **Skia karaoke sweep** — text is laid out and drawn as Skia glyph runs with a feathered white gradient that wipes across each line as it becomes active.
- 🎯 **Measured line breaking** — a dynamic-programming breaker targets a comfortable line width, penalises single-word lines, stop-word endings, and short final lines, and shrinks any over-wide line to fit.
- 🧵 **Slot transitions** — the previous, active, and next lines sit in fixed slots; line changes spring between slots while colours, scale, and the highlight fade smoothly.
- 📊 **REC status** — a pulsing dot, wall-clock `mm:ss` timer, and the `1.2x` speed label sit above the karaoke text.
- ♿ **Accessibility** — the trigger, backdrop, and copy/record buttons have explicit labels and roles, the script actions have roles and text labels, and inactive morph layers are removed from touch and accessibility.
- 🧠 **TypeScript-first** — strict mode, typed props, typed stage unions, and typed Skia layout structures.
- 🎛️ **Host-controlled visibility** — `RecorderTrigger` is controlled by `expanded` / `onExpandedChange`, and the host unmounts it after `onHidden`.

> **What this is not:** the REC state is visual playback, not capture. The app does not use a microphone or camera, does not write audio/video files, and does not persist your script.

---

## ⚙️ Installation

This is an Expo app, not a published library. Clone it, install the pinned dependencies, and start the dev server.

```bash
git clone <repository-url>
cd expo-teleprompter
npm install
npx expo start
```

The app relies on the native modules below; if your target runtime does not bundle them, use a development build instead of Expo Go.

Native/runtime dependencies the project relies on:

```text
@shopify/react-native-skia
expo-font
expo-router
react-native-gesture-handler
react-native-reanimated
react-native-safe-area-context
react-native-worklets
```

`react-native-worklets` is required by Reanimated 4. Dependency versions are pinned in `package.json`.

---

## 🚀 Usage

The demo screen is `src/app/index.tsx` (Expo Router). It owns two pieces of state:

- `recorderVisible` — whether `RecorderTrigger` is mounted.
- `recorderExpanded` — whether the trigger is expanded into the pill/script/player.

A third value, `runId`, is bumped every time the recorder opens so a fresh `RecorderTrigger` mounts with an empty script.

```tsx
// src/app/index.tsx — the relevant part
const [recorderVisible, setRecorderVisible] = useState(false);
const [recorderExpanded, setRecorderExpanded] = useState(false);
const [runId, setRunId] = useState(0);

const showRecorder = () => {
  setRecorderExpanded(false);
  setRunId((id) => id + 1);
  setRecorderVisible(true);
};

{recorderVisible ? (
  <RecorderTrigger
    key={runId}
    expanded={recorderExpanded}
    onEntered={() => setRecorderExpanded(true)}
    onExpandedChange={setRecorderExpanded}
    onHidden={() => {
      setRecorderExpanded(false);
      setRecorderVisible(false);
    }}
  />
) : null}
```

`onEntered` is the demo's auto-expand handoff: it fires once, when the entrance spring passes `62%`, unless the user has already pressed the trigger. Remove it if you want the `44 × 44` trigger to stay collapsed until tapped.

`RecorderTrigger` fills its parent, so mount it inside a full-screen view. It reads safe-area insets itself for its top offset; the bottom **Teleprompter** button in the demo uses `useSafeAreaInsets()` for its own bottom offset.

---

## 🔄 How it works

### The stage machine

| Stage | `activeKey` | Container target | Visible content |
|---|---|---|---|
| Collapsed (`expanded === false`) | `null` | `44 × 44`, or `120 × 32` while recording | None — just the trigger or REC pill |
| `pill` | `"open"` | `pillWidth × 88` | Copy and record buttons |
| `script` | `"script"` | `scriptWidth × 255` | Script editor card |
| `collapsing` | `null` | `120 × 32` | None — script fades out, REC pill remains |
| `holding` | `null` | `120 × 32` | None — 100 ms hold |
| `expanding` | `"record-overlay"` | `scriptWidth × 200` | Karaoke layer mounts, text still hidden |
| `playing` | `"record-overlay"` | `scriptWidth × 200` | Karaoke text and REC status |

`collapsing`, `holding`, `expanding`, and `playing` are treated as recording stages. While recording, the collapsed size changes from the trigger size to the REC pill size, which is what lets the same box shrink to a small pill instead of a circle.

### The flow

1. The host mounts `RecorderTrigger`. Its presence spring fades/scales it in from `0.8`.
2. At `62%` presence, `onEntered` fires and the demo sets `expanded = true`.
3. The trigger's box measures the pill layer and grows to it; the copy/record buttons stagger in as the width increases.
4. Pressing either button advances the stage to `script`. The script layer is already measured, so the box grows to `255` design units and the editor fades in.
5. **Start Recording** trims the script, stores it, and advances to `collapsing`. The box animates to the `120 × 32` REC pill. When the collapse finishes, `holding` starts a `100 ms` timer.
6. After the hold, `expanding` animates to the measured karaoke card (`scriptWidth × 200`) and mounts the karaoke layer. The text and status remain hidden during this stage.
7. When the expansion finishes, `playing` starts the clock and the karaoke reveal spring, fading in the text and status bar.
8. When progress reaches `1`, the player waits `160 ms`, then calls `dismiss`. The recorder collapses and fades out; `onHidden` lets the host unmount it.

Pressing the full-screen backdrop outside the card calls the same `dismiss` path, so playback can be stopped early.

### Measured sizing

`MorphContentLayer` is an absolute layer that always renders its children and reports their `onLayout` size, rounded up with `Math.ceil`. `useMorphSizeMap` stores the sizes by key, and `useMorphBox` looks up the active key and animates the box to:

```text
width  = max(minWidth, collapsedWidth, targetWidth)
height = mode === "stack" ? collapsedHeight + targetHeight : targetHeight
```

The app uses `mode: "replace"`, so the box height is the target height, not the combined height. A missing or invalid target leaves the box unchanged.

Because the pill and script layers stay mounted while inactive, switching between them does not require a second render to discover the next size. Inactive layers are only removed from touch and accessibility, not from layout.

---

## 🧱 Component anatomy

```text
<IndexScreen>
  ├─ Teleprompter button        bottom pill, animates out while the recorder is visible
  └─ <RecorderTrigger>          mounted while recorderVisible
      ├─ backdrop Pressable     "Close recorder controls"
      └─ morphing box           useMorphBox (width / height / radius)
          ├─ trigger Pressable  "Open recording controls"
          ├─ MorphContentLayer  "open"
          │   ├─ CopyButton
          │   └─ RecordButton
          ├─ MorphContentLayer  "script"
          │   └─ ScriptView
          └─ karaoke layer      mounted during expanding / playing
              └─ KaraokePlayer
                  ├─ KaraokeSweepText
                  │   └─ KaraokeSlotLine  (5-line window)
                  └─ RecordingStatusBar
```

---

## 🧩 API

### `<RecorderTrigger>`

Requires controlled expansion. It renders a full-screen root with a full-screen backdrop and an absolutely positioned morphing box.

| Prop | Type | Default | Description |
|---|---|---|---|
| `expanded` | `boolean` | — | Controlled expansion. `false` collapses to the trigger (or the REC pill while recording). |
| `onExpandedChange` | `(expanded: boolean) => void` | — | Called with `true` when the trigger is pressed, and with `false` when a dismissal starts (except during the `100 ms` record hold, which fades out directly). The component does not change `expanded` itself. |
| `onEntered` | `() => void` | — | Fired once when the entrance spring passes `62%`, unless the user has already interacted. |
| `onHidden` | `() => void` | — | Fired after the exit spring completes. Unmount the trigger here. |
| `style` | `StyleProp<ViewStyle>` | — | Merged into the full-screen root. |

Playback can also be stopped early: pressing the backdrop outside the card while playing collapses and then fades out, and `onHidden` runs when the fade completes.

### `<ScriptView>`

| Prop | Type | Default | Description |
|---|---|---|---|
| `width` | `number` | `verticalScale(380)` | Card width. The content area is `width - 2 × horizontalInset`. |
| `value` | `string` | — | Controlled script text. |
| `onChangeText` | `(text: string) => void` | — | Input change handler. |
| `onStartRecording` | `() => void` | — | Fired by the Start Recording button. The button is disabled when `value.trim()` is empty. |
| `focusable` | `boolean` | `true` | When `false`, the input is disabled and blurred. |

`PLACEHOLDER` (`"Paste your script here..."`) is exported from the same file. The internal `isEditing` state starts `true`; tapping the card background blurs the input, and **Edit** refocuses it if `focusable` is true. `RecorderTrigger` keeps `focusable` false until the box has fully expanded to the script height, so the input is not editable mid-morph.

### `<KaraokePlayer>`

| Prop | Type | Default | Description |
|---|---|---|---|
| `script` | `string` | — | Script to play. |
| `active` | `boolean` | `true` | Enables the clock and the reveal spring. |
| `onComplete` | `() => void` | — | Called after progress reaches `1` and the `160 ms` completion hold finishes. |

The player waits until line layout reports a positive total weight before starting. It uses `DEFAULT_SPEED` (`1.2`) and passes `1.2` to the status bar.

### `<RecordingStatusBar>`

| Prop | Type | Default | Description |
|---|---|---|---|
| `formattedElapsed` | `string` | — | `mm:ss` label supplied by `useRecordingClock`. |
| `speed` | `number` | — | Rendered as `${speed}x`. |

The pulsing dot repeats a `1000 ms` timing between opacity `1` and `0.3`. The bar is `pointerEvents="none"`.

### `<CopyButton>` / `<RecordButton>`

Small memoized circular buttons.

| Component | Label | Action |
|---|---|---|
| `CopyButton` | `"Copy script"` | Calls `onPress`. In the demo this opens the script editor; it does **not** write to the clipboard. |
| `RecordButton` | `"Start recording"` | Calls `onPress`, which also opens the script editor in the demo. |

### `<KaraokeSweepText>`

Memoized Skia text renderer. Two layout modes:

- `autoScroll` — renders a 5-line window around the visible line and positions them in previous/active/next slots. No `ScrollView`.
- Default — renders all lines inside a `ScrollView` and translates the canvas to follow the active line.

| Prop | Type | Default | Description |
|---|---|---|---|
| `script` | `string` | — | Text to lay out. |
| `progress` | `SharedValue<number>` | — | Global playback progress, `0 → 1`. |
| `style` | `StyleConfig` | — | Font, colours, spacing, feathering, and alignment. |
| `paddingHorizontal` | `number` | `verticalScale(20)` | Horizontal inset. |
| `paddingVertical` | `number` | `verticalScale(28)` | Vertical inset. |
| `containerStyle` | `StyleProp<ViewStyle>` | — | Applied to the root. |
| `scrollEnabled` | `boolean` | `true` | Passed to the `ScrollView` in non-auto-scroll mode. |
| `autoScroll` | `boolean` | `false` | Enables the slot-based windowed renderer. |
| `onLinesChange` | `(lines: LineLayout[]) => void` | — | Called whenever the computed layout changes. |
| `wordTiming` | `ExplicitWordTiming` | — | Declared in the prop type but **not consumed** by the current implementation. |

The default style is Space Grotesk SemiBold at `verticalScale(26)` with a `verticalScale(40)` line height, `rgba(255,255,255,0.28)` base colour, white highlight, and `verticalScale(36)` feather gap. The app overrides the font size to `verticalScale(38)`, the line height to `verticalScale(60)`, and the letter spacing to `-0.5`.

Font resolution depends on the requested family:

1. For `SpaceGroteskSemiBold`, the component loads the bundled `SpaceGrotesk-SemiBold.ttf` with Skia's `useTypeface` and waits until it is ready. It does not silently substitute another family.
2. For any other family, it uses Skia `matchFont`; if the matched font has no usable metrics, it falls back to `sans-serif`. In development it logs a warning if even the fallback has no usable metrics.

### `useRecordingClock`

```ts
const {
  recordingStartTime,
  elapsedMs,
  formattedElapsed,
  estimatedTotalDurationMs,
  progress,
} = useRecordingClock(speedMultiplier, running);
```

| Option | Type | Default | Description |
|---|---|---|---|
| `speedMultiplier` | `number` | `1.2` | Multiplies elapsed time when computing progress. |
| `running` | `boolean` | `true` | Starts the clock when `true`; stops the frame callback and clears the shared timing values when `false`. |

`formattedElapsed` updates once per second from wall-clock time. `estimatedTotalDurationMs` is a shared value that the caller sets; the clock uses it to clamp progress to `0 → 1`.

---

## 🧲 Morph primitives

### `useMorphBox`

```ts
const { boxStyle, boxW, boxH, openProgress } = useMorphBox({
  activeKey,
  sizes,
  collapsedSize,
  mode: "replace",
  onCollapseComplete,
  onExpandComplete,
});
```

| Option | Type | Default | Description |
|---|---|---|---|
| `activeKey` | `string \| null` | — | Key into `sizes` to open; `null` collapses to `collapsedSize`. |
| `sizes` | `MorphSizeMap` | — | Measured sizes keyed by content key. |
| `collapsedSize` | `MorphSize` | — | Target size when collapsed. |
| `mode` | `"stack" \| "replace"` | `"stack"` | `stack` uses `collapsedHeight + targetHeight`; `replace` uses `targetHeight`. |
| `minWidth` | `number` | `0` | Lower bound for the box width. |
| `duration` | `number` | `460` | Width/height timing duration in ms. |
| `easing` | `EasingFunctionFactory` | `cubic-bezier(0.22, 1, 0.36, 1)` | Width/height easing. |
| `onCollapseComplete` | `() => void` | — | Called when the collapse height animation finishes. |
| `onExpandComplete` | `() => void` | — | Called when the expansion height animation finishes. |
| `seedOpen` | `boolean` | `false` | Starts at the measured open size with no width/height transition. |

Returns animated `width`/`height` (`boxStyle`), the raw `boxW`/`boxH` shared values, and `openProgress` (`0 → 1`).

Mounting with a valid `activeKey` snaps the box to that measured size (unless `seedOpen` is set, in which case it renders already open). Mounting collapsed starts at `collapsedSize`. Subsequent target changes animate with `duration` / `easing`. The collapse `openProgress` timing uses `duration - 80` ms.

### `useMorphSizeMap`

```ts
const { measure, sizes } = useMorphSizeMap();
```

`measure(key, w, h)` ignores non-finite and non-positive values, and returns the same state object when the stored size is unchanged. `sizes` is a plain `Record<string, MorphSize>`.

### `<MorphContentLayer>`

Memoized absolute layer. It does **not** animate opacity or position itself; it keeps the layer mounted, measures it, and removes it from touch/accessibility while inactive.

| Prop | Type | Default | Description |
|---|---|---|---|
| `active` | `boolean` | — | Enables touch and accessibility for the layer. |
| `children` | `ReactNode` | — | Layer content. |
| `contentKey` | `string` | — | Key passed back with the measured size. |
| `onMeasure` | `(key: string, w: number, h: number) => void` | — | Receives ceil-rounded dimensions from `onLayout`. |

---

## 🎞️ Motion and sizing defaults

| Behavior | Value |
|---|---|
| Box width/height | `460 ms`, `cubic-bezier(0.22, 1, 0.36, 1)` |
| `openProgress` on collapse | `duration − 80 ms` (`380 ms` by default) |
| Trigger entrance | spring `170 ms`, damping ratio `0.85` |
| Trigger exit | spring `110 ms`, damping ratio `1`, overshoot clamped |
| Press feedback | spring `180 ms`, damping ratio `0.9` |
| Karaoke reveal | spring `190 ms`, damping ratio `0.9` |
| Line-to-line slot | spring `260 ms`, damping ratio `0.9`, overshoot clamped |
| REC pill hold | `100 ms` |
| Completion hold | `160 ms` |
| Home button fade | `220 ms` in, `150 ms` out |
| REC dot pulse | `1000 ms`, opacity `1 ↔ 0.3` |
| Copy stagger window | `0.3 → 0.78` of width reveal |
| Record stagger window | `0.55 → 1` of width reveal |

| Element | Size (design units) |
|---|---|
| Trigger | `44 × 44` |
| Pill | `windowWidth − 2 × verticalScale(34)` wide, `88` high, radius `44` |
| Script card | `min(verticalScale(380), windowWidth − 2 × verticalScale(4))` wide, `255` high, radius `36` |
| Script input box | `150` high, radius `28` |
| Start button | `44` high |
| REC pill | `120 × 32`, radius `16` |
| REC card | script width, `200` high, radius `36` |

`verticalScale(size)` multiplies by `max(windowWidth, windowHeight) / 812` and rounds to the nearest pixel.

---

## ✂️ Karaoke layout and timing

### Line breaking

`textLayout` splits the script on newlines, tokenizes words, and uses dynamic programming to choose line breaks:

- Target width: `verticalScale(315)`.
- Maximum width: `min(verticalScale(345), containerWidth)`.
- Cost: squared distance from the target × `100`.
- Penalties: single-word line `60`, short final line (`< 50%` of target) `80`, ending on a stop word `18`.
- Bonuses: sentence-ending punctuation `20` (when the line is at least `55%` of target), clause-ending punctuation `12`.
- Any line wider than the available width gets a `fitScale` so it shrinks instead of overflowing.

Each line stores its glyph positions, word chunks, baseline, progress window, and weight.

### Timing

`scriptToKaraokeTiming` uses a `130` WPM baseline. Each word's duration is scaled by its character length relative to the mean word length. The playback clock then multiplies elapsed time by `1.2` when computing progress, so the sweep advances at the configured speed while the `mm:ss` display remains wall-clock time.

The player recalculates `estimatedTotalDurationMs` from the rendered line weights and the script-level total before starting.

### Slots

In `autoScroll` mode, only five lines are drawn around the visible index. In the steady state, the previous line uses a `0.6` scale and grey base colour, the active and next lines use full scale, and the current line carries the white gradient highlight. Slot positions and colours are interpolated during the `260 ms` spring, including entering and exiting lines.

---

## 🧠 Types

```ts
import type { EasingFunctionFactory } from "react-native-reanimated";
import type { RNFontSlant, RNFontWeight } from "@shopify/react-native-skia";
import type { SharedValue } from "react-native-reanimated";

interface MorphSize {
  readonly w: number;
  readonly h: number;
}

type MorphSizeMap = Record<string, MorphSize>;
type MorphMeasure = (key: string, w: number, h: number) => void;
type MorphMode = "stack" | "replace";

interface UseMorphBoxOptions {
  activeKey: string | null;
  sizes: MorphSizeMap;
  collapsedSize: MorphSize;
  mode?: MorphMode;
  minWidth?: number;
  duration?: number;
  easing?: EasingFunctionFactory;
  onCollapseComplete?: () => void;
  onExpandComplete?: () => void;
  seedOpen?: boolean;
}

type Stage =
  | "pill"
  | "script"
  | "collapsing"
  | "holding"
  | "expanding"
  | "playing";

interface StyleConfig {
  fontSize?: number;
  lineHeight?: number;
  letterSpacing?: number;
  fontFamily?: string;
  fontWeight?: RNFontWeight;
  fontStyle?: RNFontSlant;
  baseColor?: string;
  highlightColor?: string;
  featherGap?: number;
  textAlign?: "left" | "center" | "right";
}

interface RecordingClock {
  recordingStartTime: SharedValue<number>;
  elapsedMs: SharedValue<number>;
  formattedElapsed: string;
  estimatedTotalDurationMs: SharedValue<number>;
  progress: SharedValue<number>;
}

interface WordChunk {
  text: string;
  startIndex: number;
  endIndex: number;
  width: number;
  weight: number;
  continuesWord: boolean;
  startProgress: number;
  endProgress: number;
}

interface PositionedGlyph {
  id: number;
  x: number;
}

interface LineLayout {
  index: number;
  text: string;
  words: WordChunk[];
  glyphs: PositionedGlyph[];
  width: number;
  height: number;
  baseline: number;
  weight: number;
  startProgress: number;
  endProgress: number;
  fitScale: number;
}
```

---

## 🚧 Current scope and limitations

- **No media capture.** The REC state, timer, and pulsing dot are playback UI. No audio or video is recorded, and nothing is saved or shared.
- **No persistence or initial script.** The script lives in `RecorderTrigger` state, starts empty, and resets when the demo remounts the component on each open. There is no `script` prop to prefill it.
- **Copy does not copy.** `CopyButton` is labelled “Copy script” but its handler opens the script editor, the same as the record button.
- **Fixed speed.** Playback always runs at `1.2×`; there is no pause, scrub, or speed control.
- **Estimated timing.** Word durations are derived from a WPM baseline and word length, not from an audio track or forced alignment.
- **`wordTiming` is unused.** The prop exists on `KaraokeSweepTextProps` but is not read.
- **No theme system.** Surfaces and colours are hard-coded dark values in the component styles and constants.
- **Skia text is not accessible text.** The karaoke script is drawn on a canvas, so screen readers cannot read it during playback. The trigger, backdrop, and copy/record buttons have explicit labels and roles; the script actions have roles and text labels.
- **This is an app, not an npm package.** There is no published entry point; the app runs from `src/` via Expo Router.

---

## 🔤 Fonts

Three Space Grotesk weights are bundled in `assets/fonts` and loaded in `src/app/_layout.tsx` with `useFonts`:

```text
SpaceGrotesk-SemiBold.ttf  → SpaceGroteskSemiBold
SpaceGrotesk-Medium.ttf    → SpaceGroteskMedium
SpaceGrotesk-Bold.ttf      → SpaceGroteskBold
```

The layout renders a centered `ActivityIndicator` until `fontsLoaded` is true. It only reads the loading flag from `useFonts`; the error value is not handled, so a missing font file is not surfaced on screen.

The karaoke renderer loads `SpaceGrotesk-SemiBold.ttf` separately through Skia's `useTypeface`, so that file must stay in `assets/fonts`. The bottom **Teleprompter** button label uses `SpaceGroteskSemiBold`; the script input explicitly uses `"sans-serif"`; the status bar and script-card actions use the system font.

---

## 📁 Project structure

```text
src/
  app/
    _layout.tsx                 fonts, GestureHandlerRootView, Stack
    index.tsx                   host screen and bottom Teleprompter button
  constants/
    scaling.ts                  verticalScale
  morph/
    morph.ts                    durations, easing, spring configs
    morphTypes.ts               MorphSize, MorphSizeMap, options
    useMorphBox.ts              measured width/height animation
    useMorphSizeMap.ts          onLayout size registry
    index.ts
  components/
    MorphContentLayer.tsx       absolute measured layer
    recorder/
      RecorderTrigger.tsx       stage machine and morphing box
      ScriptView.tsx            script card and input
      KaraokePlayer.tsx         playback clock + karaoke view
      RecordingStatusBar.tsx    REC dot, timer, speed
      CopyButton.tsx
      RecordButton.tsx
      useRecordingClock.ts
      constants.ts
      index.ts
    karaoke-sweep/
      KaraokeSweepText.tsx      layout + auto-scroll/slot renderer
      KaraokeLine.tsx           full-list renderer
      KaraokeSlotLine.tsx       slot renderer
      textLayout.ts             line breaking, glyph measurement, fonts
      scriptTiming.ts           WPM and word-duration estimation
      gradientShader.ts         swept gradient geometry
      useKaraokeProgress.ts     per-line progress window
      constants.ts
      types.ts
      index.ts
assets/
  fonts/
    SpaceGrotesk-SemiBold.ttf
    SpaceGrotesk-Medium.ttf
    SpaceGrotesk-Bold.ttf
  images/
```

---

## 📄 License

MIT — see [LICENSE](./LICENSE). The bundled license file carries the Expo template's MIT notice (`Copyright (c) 2015-present 650 Industries, Inc.`).

---

## 🧱 Stack

| Layer | Version |
|---|---|
| Expo | `~58.1.0` |
| Expo Router | `~58.0.33` |
| React Native | `0.88.1` |
| React | `19.3.0` |
| Reanimated | `4.7.1` |
| React Native Worklets | `0.13.0` |
| React Native Skia | `^2.14.0` |
| React Native Gesture Handler | `~3.3.0` |
| React Native Safe Area Context | `~5.11.1` |
| TypeScript | `~6.0.3` |
