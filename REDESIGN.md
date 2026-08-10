# YoLvL v2 — React Native rebuild

This branch (`feat/rn-redesign`) rebuilds YoLvL from scratch in React Native against the new design in
`new-design/`, and removes the v1 Flutter app it replaces. v1 remains available in git history — it was
last present at commit `79cc8ea` — and every rule it encoded is reproduced and tested here.

## Running it

```bash
npm install
npx expo start          # then press w for web, or scan the QR with Expo Go
npm run typecheck       # tsc --noEmit
npm test                # engine + store test suite
```

There is no Xcode/Android SDK requirement for development — Expo Go on a device, or `--web`, covers it.
Release builds go through EAS (`npx eas build -p android`).

## Layout

```
app/                     expo-router file routes
  _layout.tsx            fonts, store hydration, splash, modal presentation
  index.tsx              boot gate → onboarding or tabs
  onboarding.tsx         5-step intro: welcome → goals → archetype → assessment → reveal
  (tabs)/                Home · Progress · Coach · Profile
  quest/[id].tsx         quest detail sheet
  log/[questId].tsx      log-activity sheet
  habits/                library + custom habit creator
  level-up.tsx           level-up cinematic + stat allocation
  end-of-day.tsx         daily reflection
  settings.tsx achievements.tsx backup.tsx paywall.tsx
src/
  theme/                 design tokens, fonts, shadow/glow recipes
  components/ui/         the primitive library ported from new-design/primitives.jsx
  domain/                pure game engine — no React, no storage
  store/                 the single zustand store, persisted to AsyncStorage
  services/              coach replies, local notifications
  hooks/                 app-resume lifecycle
```

`metro.config.js` excludes `new-design/` from the bundler — it is reference material, not part of the app.

## What carried over from v1

Every v1 mechanic is preserved exactly, verified by `src/domain/__tests__/engine.test.ts` against the
numbers v1's own Dart tests asserted:

- the ten activity types and their stat-gain table
- 1 EXP per minute, flat 60 for the daily "quit bad habit" check-in
- level threshold `1000 × 1.2^(level−1)` with excess EXP rolling over
- degradation: 3-day grace, one step per completed 3-day block, capped, floored, workout/study only,
  weekday-only counting under relaxed weekend mode
- the twelve achievements and their unlock conditions
- settings, JSON backup export/import, local notifications

### Two deliberate changes

**Stat scale.** v1 stored stats as doubles on a 1.00–5.00 scale; the new design shows whole numbers
(STR 32, AGI 18). Stats are now **points**, where `1 point = 0.01 on v1's scale` — an hour of weights is
v1's `+0.06` and this build's `+6`. Every rate is preserved under that mapping; only the presentation
changed. Onboarding answers were rescaled to match (0–12 points, not v1's equivalent of 0–400) so that
logged activity, not the intake questionnaire, dominates progression.

**Achievements actually unlock.** v1 shipped the achievement engine but no code path ever called it, so
nothing could unlock. It now runs after every log.

Degradation also became idempotent per calendar day. v1 re-applied the full amount on every app resume,
so backgrounding and reopening repeatedly charged the penalty multiple times in one day.

## What the new design added

Features with no v1 equivalent, built here as local-first:

- **Habits and quests.** A habit is a tracked practice; a quest is one day's instance of it with a target.
  Logging a quest writes an ordinary activity log against the habit's underlying activity, so all the v1
  mechanics keep working unchanged.
- **The Coach.** A conversational System thread. `src/services/coach.ts` calls the Claude API when
  `EXPO_PUBLIC_ANTHROPIC_API_KEY` is set, and otherwise falls back to a local deterministic responder that
  answers from real player data. The app is fully functional with no key configured.
- **Paywall.** The UI is complete and `setEntitlement` records the plan. No IAP SDK is wired — `purchase()`
  in `app/paywall.tsx` is the single seam where RevenueCat or expo-in-app-purchases plugs in.
- **Level-up cinematic, stat allocation, end-of-day reflection, cosmetics, archetypes.**

## Data

Fresh local storage — v1's Hive data is not migrated, by design. State lives in one zustand store
persisted to AsyncStorage under `yololvl.state.v1`, and the whole thing round-trips through the backup
export/import in `app/backup.tsx`.

## What was deliberately not carried over

The rebuild was checked against a 101-item parity list extracted from v1's source. Everything on it is
present except the following, each dropped for a stated reason rather than by omission:

| v1 feature | Why not |
|---|---|
| Light theme + dark-mode toggle | The new design is dark-only; there is no light palette to port. |
| Five-tab navigation | The design specifies four tabs (Home · Progress · Coach · Profile). |
| Custom stat-increment editor | v1 shipped the UI and persisted the values, but `StatsService` never read them — the setting could not affect anything. Rebuilding a control that does nothing would be worse than leaving it out. |
| App-managed backup file list (restore/delete/auto-backup on pause) | Export now hands the file to the OS share sheet (or the browser's downloads) so backups live wherever you keep your files, rather than in a directory only the app can see. Import reads any such file back. |
| Achievement detail dialog | v1's dialog showed description, unlock date, value and rarity — all of which the achievement card already displays inline. |

## Verification

`npm run check` runs the three gates: `tsc --noEmit`, `expo lint`, and the 60-test suite.
Every screen and flow was additionally driven end to end in Chrome against the web build, with the
console checked on each route: onboarding (all five steps, both the full path and the skip
confirmation), quest logging, level-up and stat allocation, activity history with filters and delete,
habit add/remove, custom habit creation, the Coach thread, settings and its pickers, wipe-all-data,
achievements, backup, paywall purchase, and the end-of-day reflection.
