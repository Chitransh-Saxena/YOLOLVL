# YoLvL

> *"Only I Level Up."*

A self-improvement tracker that treats your life like an RPG. Log the things you actually do — a
workout, an hour of study, twenty minutes of stillness — and six attributes climb. Neglect a category
and they slip back. There is no streak-shaming and no punishment, only a System that watches, counts,
and occasionally speaks.

Offline-first. Nothing leaves your device unless you export it.

---

## The idea

Most habit trackers are checklists with guilt attached. YoLvL borrows the one mechanic that has kept
people engaged with games for forty years: **numbers that go up, slowly, in response to real effort.**

- **Six attributes** — Strength, Agility, Endurance, Intellect, Focus, Charisma.
- **Quests, not chores.** A *habit* is a practice you have chosen to track. A *quest* is one day's
  instance of it with a target. Clearing a quest logs the underlying activity and moves your stats.
- **Levels that mean something.** EXP is one point per minute of real effort. The threshold to leave
  level *n* is `1000 × 1.2^(n-1)`, and surplus EXP rolls into the next level rather than evaporating.
- **Decay, gently.** Miss a category for three days and it begins to erode — one point per three-day
  block, capped at five, floored at zero. Enough to notice. Not enough to punish.
- **The System.** A terse in-app voice that reads your actual data and tells you what it sees.

---

## Screens

<p align="center">
  <img src="assets/screenshots/home.png" width="31%" alt="Home — the System's greeting, the sigil, level and EXP, stat chips, today's quests" />
  <img src="assets/screenshots/character.png" width="31%" alt="Profile — the six attributes with 7-day deltas and sparklines" />
  <img src="assets/screenshots/progress.png" width="31%" alt="Progress — XP over 30 days, streaks, sessions and time invested" />
</p>
<p align="center">
  <img src="assets/screenshots/coach.png" width="31%" alt="Coach — a conversation with the System" />
  <img src="assets/screenshots/habits.png" width="31%" alt="Habit library — fourteen built-in practices, searchable and filterable" />
</p>

| | |
|---|---|
| **Home** | The System's greeting, your sigil, level and EXP, six stat chips, today's quests. |
| **Progress** | XP over 7/30/90 days, stat trajectories, a consistency heatmap, per-habit breakdown, personal records. |
| **Coach** | A conversation with the System. Answers from your real numbers. |
| **Profile** | The character sheet — stats with sparklines, activity history, cosmetic auras. |
| **Quest detail** | Per-habit analytics: total logs, longest chain, best session, 30-day history, stat impact. |
| **Habit library** | Fourteen built-in practices plus anything you invent, searchable and filterable. |
| **Level-up** | A cinematic, then the panel where you spend the points you earned. |
| **End of day** | What you cleared, what you missed, and a place to write it down. |
| **History** | Every log, grouped by day, filterable by range and activity, deletable. |

The visual language — deep violet on near-black, Geist for interface, JetBrains Mono for every number —
comes from the design in `new-design/`, which is a React web mockup used purely as reference.

> Screenshots are from the web build at a 420 px viewport, on a fresh save one day in. They are the
> real app, not mockups.

---

## Stack

| | |
|---|---|
| Framework | Expo SDK 57, React Native 0.86, React 19 |
| Language | TypeScript, `strict` |
| Routing | expo-router (file-based, in `app/`) |
| State | zustand, persisted to AsyncStorage |
| Graphics | react-native-svg, expo-linear-gradient, expo-blur |
| Motion | react-native-reanimated |
| Tests | Jest + ts-jest |

**No Xcode or Android Studio is needed to develop.** See [BUILD.md](BUILD.md).

---

## Quick start

```bash
npm install
npx expo start        # then press w for web, or scan the QR with Expo Go
```

```bash
npm run check         # typecheck + lint + tests, all three gates
```

Full instructions: **[BUILD.md](BUILD.md)** · Shipping it: **[DEPLOYMENT.md](DEPLOYMENT.md)**

---

## Layout

```
app/                     expo-router file routes
  _layout.tsx            fonts, store hydration, splash, modal presentation
  index.tsx              boot gate → onboarding or tabs
  onboarding.tsx         welcome → goals → archetype → assessment → reveal
  (tabs)/                Home · Progress · Coach · Profile
  quest/[id].tsx         quest detail sheet
  log/[questId].tsx      log-activity sheet
  habits/                library + custom habit creator
  history.tsx            full activity log: filters, day grouping, delete
  level-up.tsx           cinematic + stat allocation
  end-of-day.tsx         daily reflection
  settings.tsx  achievements.tsx  backup.tsx  paywall.tsx
src/
  domain/                the game engine — pure TypeScript, no React, no storage
  store/                 one zustand store, persisted
  components/ui/         the primitive library (Txt, StatChip, QuestCard, AvatarSigil, charts…)
  theme/                 design tokens, fonts, shadow/glow recipes
  services/              coach replies, local notifications
new-design/              the web design mockups — reference only, excluded from the bundle
```

`src/domain/` is deliberately free of React and storage. It is the rulebook, it is fully unit-tested,
and you can read it start to finish to understand the game.

---

## Data

Everything lives on device, in one AsyncStorage key (`yololvl.state.v1`). There is no account, no
server, no telemetry.

**Back it up.** Settings → Backup & restore exports the whole state as readable JSON you can keep
anywhere and import on any device running YoLvL.

---

## The Coach

`src/services/coach.ts` answers in the System's voice. It works in two modes:

- **With `EXPO_PUBLIC_ANTHROPIC_API_KEY` set** — calls the Claude API with a compact context built from
  your level, stats, quests, recent logs, streak and decay warnings.
- **Without a key (the default)** — a local deterministic responder answers from the same real context.

The app is fully functional either way. No key is required, and none is bundled.

---

## Testing

```bash
npm test
```

60 tests cover the engine and the store end to end: the stat-gain table, EXP and level thresholds with
rollover, the decay schedule and its cap and floor, achievement unlocks, quest completion, deleting a
log and having stats, EXP, level and quest progress all roll back exactly, and the backup round-trip.

---

## History

This is v2. The original was a Flutter app, removed in this branch once the rebuild replaced it; it
remains in git history at tag-able commit `79cc8ea` and earlier. The rebuild keeps every game rule
identical — the tests are written against the numbers the Flutter test suite asserted — while replacing
the interface entirely.

Two long-standing bugs were fixed rather than reproduced: achievements never unlocked (the engine
existed but nothing called it), and stat decay was re-applied on every app resume instead of once a day.

The full account of what changed, what was intentionally dropped, and why, is in
**[REDESIGN.md](REDESIGN.md)**.

---

*"The weak have no rights or choices. Their only fate is to be relentlessly crushed by the strong.
But I… I refuse to remain weak."* — Sung Jin-Woo
