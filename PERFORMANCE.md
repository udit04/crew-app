# Crew — Frame Performance Notes

This note covers how the app measures frame rate, the design choice that keeps the
measurement honest, the targets each interaction is held to, a 60-second scroll
capture, and the trade-offs taken while optimizing.

## 1. How frame rate is measured

### 1.1 A UI-thread worklet feeding a throttled JS bridge

Sampling lives on the **UI thread** inside a Reanimated `useFrameCallback` worklet, and
only summarized snapshots cross to React for display. Keeping the two paths separate
means the overlay never measures itself.

```
UI thread (worklet)                    JS thread (React)
───────────────────                    ─────────────────
useFrameCallback                       PerformanceOverlayProvider
  ├─ read timeSincePreviousFrame         ├─ receive metrics snapshot
  ├─ push into shared frame buffer        ├─ overlay JS-busy heartbeat
  └─ every 300 ms ── runOnJS ─────────►   └─ setMetrics → PerformanceOverlayDropdown
```

Key files:


| File                                                                                                     | Responsibility                                        |
| -------------------------------------------------------------------------------------------------------- | ----------------------------------------------------- |
| [src/hooks/use-performance-overlay.tsx](src/hooks/use-performance-overlay.tsx)                           | UI-thread frame callback, JS-busy probe, React bridge |
| [src/utils/frame-stats.ts](src/utils/frame-stats.ts)                                                     | Sample buffering, percentile + aggregate math         |
| [src/constants/performance.ts](src/constants/performance.ts)                                             | Thresholds, cadence, sample cap                       |
| [src/components/performance/performance-overlay.tsx](src/components/performance/performance-overlay.tsx) | On-device overlay display                             |




### 1.2 What each frame records

For every composited frame the worklet reads `timeSincePreviousFrame` from `FrameInfo`
and, after guarding out warm-up and background gaps (`0 < delta < 1000` ms), appends it
to a shared frame-time buffer. No per-frame allocation crosses the bridge.

### 1.3 Sampling and refresh cadence


| Layer           | Rate                                            | Reasoning                                                              |
| --------------- | ----------------------------------------------- | ---------------------------------------------------------------------- |
| Frame deltas    | Every frame (~60 Hz)                            | Captures true compositor pacing on the UI thread                       |
| React bridge    | Every **300 ms** (`METRICS_BRIDGE_INTERVAL_MS`) | Batches `runOnJS` crossings so display work never distorts the samples |
| Overlay display | ~3 Hz                                           | Redraws the panel at the bridge rate, not per frame                    |
| Live FPS value  | Latest frame delta                              | Reflects the most recent frame rather than a smoothed loop             |




### 1.4 What counts as a dropped frame

A frame is a **drop** when its delta exceeds `FRAME_DROP_THRESHOLD_MS = 22.2 ms`
(≈45 FPS). That flags perceptible stutter while leaving normal 60 fps jitter around
16.7 ms untouched.

### 1.5 Detecting a stalled JS thread

A `setInterval` heartbeat runs every `JS_PROBE_INTERVAL_MS = 100 ms` on the JS thread.
When the observed gap exceeds `JS_BUSY_THRESHOLD_MS + JS_PROBE_INTERVAL_MS` (~150 ms),
the overlay flips `JS` to **BUSY**. This heuristic is intentionally decoupled from the
UI-thread sampler so a main-thread stall shows up even if the compositor keeps pace.

### 1.6 Sample retention and percentiles

The buffer holds up to `MAX_FRAME_SAMPLES = 3600` deltas (~60 s at 60 fps), trimming
oldest first. `aggregateFrameStats` sorts the buffer and reports p50, p95, and the worst
frame; percentiles use a nearest-rank index (`Math.ceil`) in
[src/utils/frame-stats.ts](src/utils/frame-stats.ts). Toggling the overlay collects a
fresh window.

## 2. Targets per interaction


| Interaction                 | Target                       |
| --------------------------- | ---------------------------- |
| Idle feed scroll            | ≥ 58 FPS (`TARGET_IDLE_FPS`) |
| Bottom-sheet open / snap    | No drops below 45 FPS        |
| Card expand / collapse      | ≥ 55 FPS                     |
| Ask Crew streaming + scroll | No visible jank              |




## 3. Where jank could originate — and how it's avoided



### 3.1 Choosing a UI-thread sampler over a JS `requestAnimationFrame` loop

A `requestAnimationFrame` sampler would share the JS thread with reconciliation and list
updates: it would miss callbacks under load (under-reporting FPS) and add overhead during
the exact moment being measured. `useFrameCallback` observes real frame pacing from the
compositor and only bridges throttled snapshots, so the measurement path stays off the JS
hot path.

### 3.2 Feed list: recycling with memoized rows

The Discover feed renders through `FlashList`
([src/screens/trip-discovery-screen.tsx](src/screens/trip-discovery-screen.tsx)) with a
stable `keyExtractor` and a `TripCard` wrapped in `memo`
([src/components/trip/trip-card.tsx](src/components/trip/trip-card.tsx)). Recycled rows
skip re-render unless their trip prop changes, so continuous scroll stays close to the
frame budget.

### 3.3 Images: decode cost and caching

Hero images use `expo-image` with a `blurhash` placeholder, `memory-disk` cache policy, a  
`recyclingKey` tied to the trip id, and a 200 ms fade. This keeps recycled rows from  
re-decoding and hides network latency behind a cheap placeholder instead of a blank cell.

## 4. Benchmark environment



### 4.1 Device / emulator configuration


| Setting                   | Value                                                                         |
| ------------------------- | ----------------------------------------------------------------------------- |
| Device profile            | **Pixel 7** (Android Virtual Device)                                          |
| RAM                       | **4 GB**                                                                      |
| VM heap size              | **512 MB**                                                                    |
| Internal storage          | **6 GB**                                                                      |
| Build variant             | **Release** (`npx expo run:android --variant release`)                        |
| React Native architecture | **New Architecture** enabled (`newArchEnabled: true` in [app.json](app.json)) |
| Network                   | Remote hero images (Picsum URLs, 400×240)                                     |




## 5. 60-second scroll capture

Continuous feed scroll for ~60 s with the performance overlay visible.

### 5.1 Before optimizations

Before — feed scroll on Pixel 7 emulator (4 GB RAM, release build)


| Metric                 | Value        |
| ---------------------- | ------------ |
| Live FPS (snapshot)    | **12**       |
| Frame drops (< 45 FPS) | **329**      |
| JS thread              | **BUSY**     |
| p50 frame time         | **16.7 ms**  |
| p95 frame time         | **83.3 ms**  |
| Worst frame            | **283.3 ms** |


**Observation:** Median frame time (p50) is on budget, but p95 and worst are far above
16.7 ms and drop count is high. **JS BUSY** indicates the main thread was stalling during
scroll — consistent with list reconciliation, image decode, and emulator resource limits
competing on a 4 GB AVD.

### 5.2 After optimizations

After — feed scroll on same emulator after list + image tuning


| Metric                 | Value                                                       |
| ---------------------- | ----------------------------------------------------------- |
| Live FPS (snapshot)    | **10** *(momentary; overlay shows last frame, not average)* |
| Frame drops (< 45 FPS) | **15**                                                      |
| JS thread              | **ok**                                                      |
| p50 frame time         | **16.7 ms**                                                 |
| p95 frame time         | **16.7 ms**                                                 |
| Worst frame            | **116.7 ms**                                                |


**Observation:** Percentiles and drop count improved substantially; JS thread stayed
healthy. Live FPS can still read low on a single frame during scroll — use **p50 / p95 /
drops** as the stable signal (see §6.4).

### 5.3 Summary table


| Metric                | Before   | After    | Target   |
| --------------------- | -------- | -------- | -------- |
| p50 frame time        | 16.7 ms  | 16.7 ms  | ~16.7 ms |
| p95 frame time        | 83.3 ms  | 16.7 ms  | < 20 ms  |
| Frame drops           | 329      | 15       | Minimal  |
| Worst frame           | 283.3 ms | 116.7 ms | < 50 ms  |
| JS busy during scroll | Yes      | No       | No       |




### 5.4 Reproducing the run

1. `npx expo run:android --variant release` (or install the release APK on the AVD).
2. Tap the speedometer button (top-left) to reveal the overlay.
3. Scroll the feed continuously for 60 seconds.
4. Record p50, p95, drops, worst, and JS status from the panel.
5. Compare with [assets/performance/before.png](assets/performance/before.png) and
  [assets/performance/after.png](assets/performance/after.png).



## 6. Optimizations applied



### 6.1 List virtualization

- **FlashList** for the 120-item main feed (recycling, stable `keyExtractor`).
- `memo` **on** `TripCard` so recycled rows skip re-render when props are unchanged.
- **Local expand state** per card — toggling one row does not re-render the full list.
- `LayoutAnimation` **only on explicit tap** — never during scroll (avoids layout thrash
while `FlashList` is recycling).



### 6.2 Image optimization


| Technique                          | Where                                              | Effect                                       |
| ---------------------------------- | -------------------------------------------------- | -------------------------------------------- |
| `expo-image` instead of RN `Image` | [trip-card.tsx](src/components/trip/trip-card.tsx) | Native decoding + better caching             |
| `cachePolicy="memory-disk"`        | Trip hero                                          | Avoids re-fetching/decoding on scroll-back   |
| `recyclingKey={trip.id}`           | Trip hero                                          | Rebinds cached bitmap when a row is recycled |
| Blurhash placeholder               | Trip hero                                          | Cheap placeholder while remote URL loads     |
| `transition={200}`                 | Trip hero                                          | Short fade instead of pop-in                 |
| `contentFit="cover"`               | Trip hero                                          | Correct crop without extra layout passes     |


### 6.3 Measurement hygiene

- UI-thread `useFrameCallback` sampler (not JS `requestAnimationFrame`).
- Overlay bridges to React at **300 ms**, not every frame.
- Drop threshold at **22.2 ms** (~45 FPS).



## 7. Deliberate trade-offs

### 7.1 Per-row expand state vs a global map

Each `TripCard` keeps its own `expanded` state instead of a shared map, so toggling one
card never re-renders the whole list. The cost: expansion can be lost if `FlashList`
recycles a row for a different trip — acceptable here; production would track a stable
set of expanded ids in a ref.

### 7.2 Variable row heights on FlashList

Expanded cards grow taller on demand. FlashList handles variable heights without manual
estimates, and `LayoutAnimation` is fired only on an explicit tap — never during scroll —
so recycle-time layout work stays minimal.

### 7.3 3 Hz overlay refresh vs per-frame truth

The overlay redraws at the 300 ms bridge cadence rather than every frame. The panel is
slightly behind real time, but it stays lightweight and can't inflate the numbers it is
reporting.

### 7.4 Live FPS = last frame, not a smoothed average

The displayed FPS is derived from the most recent frame delta, so it reacts instantly to
a stutter but reads noisier than an averaged value. Percentiles (p50/p95) are the stable
signal; live FPS is the twitch indicator.

## 8. Summary


| Area                  | Result                                                                              |
| --------------------- | ----------------------------------------------------------------------------------- |
| Measurement           | Reanimated UI-thread `useFrameCallback`, ~60 Hz sampling, 300 ms bridge             |
| Design choice         | UI-thread sampler instead of a JS `requestAnimationFrame` loop                      |
| Feed smoothness       | `FlashList` + `memo` rows + `expo-image` caching                                    |
| Drop threshold        | 22.2 ms (≈45 FPS)                                                                   |
| Benchmark device      | Pixel 7 AVD — 4 GB RAM, 512 MB heap, 6 GB storage, release build                    |
| Before capture        | [assets/performance/before.png](assets/performance/before.png) — 329 drops, JS busy |
| After capture         | [assets/performance/after.png](assets/performance/after.png) — 15 drops, JS ok      |
| 60 s scroll p50 / p95 | **16.7 ms / 16.7 ms** (after)                                                       |
| Trade-offs            | Per-row expand state, tap-only layout animation, 3 Hz overlay, last-frame FPS       |


