# Crew App

Travel discovery feed with an AI chat assistant and custom performance instrumentation — built for the Crew SDE2/3 React Native hiring assignment.

## About

Crew is a travel-focused AI assistant. This project implements a focused slice of the mobile experience: a high-performance trip discovery feed (100+ cards) and an **Ask Crew** bottom sheet chat, plus a custom performance overlay for FPS debugging without the React Native Dev Menu.

## Features

- **Trip Discovery Feed** — 120 mocked travel bundles with remote hero images, trip type badges, pricing, duration, ratings, and expandable day-by-day highlights
- **Ask Crew** — draggable bottom sheet (50% / 100% snap points), session-persistent chat, mock token streaming (optional Anthropic API)
- **Performance Overlay** — live FPS, frame drops, JS busy indicator, p50/p95/worst frame times; UI-thread sampling via Reanimated

## Architecture

```
src/
  app/           Expo Router (thin routes)
  screens/       Screen compositions
  components/    Presentational UI
  hooks/         Business logic + small Context providers
  services/      I/O (JSON load, chat streaming)
  data/          Generated mock JSON
  constants/     Theme, thresholds, config
  types/         Shared TypeScript types
  utils/         Pure helpers
scripts/         CommonJS data generators
```

### Layer separation

| Layer | Responsibility |
|-------|----------------|
| **UI** (`screens/`, `components/`) | Render only; consume hooks |
| **Hooks** | Orchestrate state, call services, expose Context |
| **Services** | Load data, stream chat; no React |

## Tech stack

- Expo SDK 57 / React Native 0.86
- Expo Router
- `@shopify/flash-list` — main feed (100+ items)
- React Native `FlatList` — nested day highlights, chat messages
- `@gorhom/bottom-sheet` — Ask Crew sheet
- `react-native-reanimated` — UI-thread frame sampling
- `expo-image` — remote images with placeholders

## Getting started

```bash
npm install
npm run generate:trips   # optional — regenerates src/data/trips.json
npx expo start
```

Open on iOS simulator, Android emulator, or Expo Go.

### Optional: real Anthropic streaming

Set `EXPO_PUBLIC_ANTHROPIC_API_KEY` in your environment. Without it, mock token-by-token responses are used.

## Data generation

```bash
npm run generate:trips
```

Runs [`scripts/generate-trips.js`](scripts/generate-trips.js) — a plain CommonJS script that writes 120 trip bundles to [`src/data/trips.json`](src/data/trips.json) with remote Picsum image URLs.

## State management

No Zustand or Redux — this is a two-screen app where a global store adds indirection without benefit.

| Concern | Approach |
|---------|----------|
| Feed loading | `useTripFeed` — service I/O boundary |
| Card expand | Local `useState` in `TripCard` |
| Sheet open/close | Overlay `BottomSheet` on the feed screen (imperative ref) — hardware back closes it |
| Chat session | `ChatSessionProvider` — messages + streaming |
| Perf overlay | `PerformanceOverlayProvider` — metrics + toggle |

**Why multiple Contexts?** Each owns one concern so chat token updates do not re-render sheet-visibility or feed consumers.

**Hook rule:** every hook justifies service I/O, reusable behavior (frame sampling, streaming), or Context access — no thin `useState` wrappers.

## List strategy

| List | Component | When |
|------|-----------|------|
| Main feed (120 items) | FlashList | Large, variable-height cards |
| Day highlights (3–4) | FlatList horizontal | Small nested list |
| Chat messages | FlatList | Small session list |

## Performance overlay

Tap the speedometer button (bottom-left) to toggle the overlay. Metrics are sampled on the **UI thread** via Reanimated `useFrameCallback` and bridged to React at ~3 Hz so the overlay does not skew FPS. JS thread busy state uses a separate lightweight tick probe.

See [PERFORMANCE.md](PERFORMANCE.md) for methodology and benchmarks.

## Known limitations

- Mock chat by default; Anthropic requires API key and network
- Web layout is functional but optimized for native scroll performance targets
- Performance metrics require a native build / simulator (Reanimated UI thread)

## Deliverables checklist

- [x] Trip discovery feed with 100+ cards
- [x] Ask Crew bottom sheet with session chat
- [x] Custom performance overlay (no Dev Menu)
- [x] `PERFORMANCE.md`
- [x] Layered folder architecture + generate script
- [ ] 2–3 min screen recording (manual submission)

## Cursor skill

A reusable scaffolding skill lives at `~/.cursor/skills/rn-layered-scaffold/` for future RN projects with the same layered structure.
