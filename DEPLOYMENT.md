# Deploying YoLvL

The app is a managed Expo project, so builds happen through **EAS Build** in the cloud. You do not
need Xcode or Android Studio installed — and for Android you do not need a Mac at all.

Local development is covered in [BUILD.md](BUILD.md).

---

## Before you ship

Three things are placeholders in this repo and should be settled before a public release.

**1. App icon and splash.** `assets/images/` still holds the Expo template art. Replace:

| File | Size | Notes |
|---|---|---|
| `icon.png` | 1024×1024 | No transparency, no rounded corners — the stores round it |
| `android-icon-foreground.png` | 1024×1024 | Transparent; keep art inside the middle 66% safe zone |
| `android-icon-monochrome.png` | 1024×1024 | Single-colour silhouette for Android 13+ themed icons |
| `splash-icon.png` | ~400×400 | Centred on `#0A0A0F` |
| `favicon.png` | 48×48 | Web only |

The adaptive-icon and splash backgrounds are already set to the app's `#0A0A0F` in `app.json`.

**2. The Coach API key.** `EXPO_PUBLIC_ANTHROPIC_API_KEY` is embedded in the JS bundle and readable by
anyone who installs the app. **Do not ship a real key this way.** Either leave it unset — the local
responder keeps the Coach working — or put a small backend in front of the API and point the service
at that instead. `src/services/coach.ts` is where the call is made.

**3. Payments.** `purchase()` in `app/paywall.tsx` resolves locally and takes no money. Wire
RevenueCat or `expo-in-app-purchases` there before showing the paywall to real users, and note that
both require a development build rather than Expo Go.

---

## One-time setup

```bash
npm install -g eas-cli
eas login                 # an Expo account, free
eas init                  # links the project and writes the EAS project id into app.json
```

`eas.json` is already committed with three profiles:

| Profile | Output | For |
|---|---|---|
| `development` | dev client, internal | Debugging native modules with hot reload |
| `preview` | **APK** / iOS simulator build | Sideloading and sharing with testers |
| `production` | **AAB** / iOS archive | Play Store and App Store |

Version handling is `appVersionSource: "remote"` with `autoIncrement` on production, so EAS owns the
build number and you never bump it by hand. The user-facing version string is `expo.version` in
`app.json`.

---

## Android

### An APK to sideload or hand to testers

```bash
eas build --platform android --profile preview
```

EAS generates and stores a keystore on first run. Download the APK from the link it prints, or:

```bash
eas build:list --platform android --limit 1
```

This is the direct replacement for v1's `flutter build apk --release`.

### A Play Store release

```bash
eas build --platform android --profile production   # produces an .aab
eas submit --platform android --latest
```

`eas submit` needs a Google Play service-account JSON once — follow the prompt, or see
<https://docs.expo.dev/submit/android/>.

> Keep the signing keystore. `eas credentials` can show and back it up. Lose it and you cannot update
> an app already on the Play Store.

---

## iOS

Requires a paid Apple Developer account (\$99/yr). No Mac needed — EAS builds and signs in the cloud.

```bash
eas build --platform ios --profile production
eas submit --platform ios --latest
```

For a simulator build (no account needed, macOS only to run it):

```bash
eas build --platform ios --profile preview
```

---

## Over-the-air updates

Because everything in this app is JavaScript, most changes ship without a store review.

```bash
npx expo install expo-updates
eas update:configure
eas update --branch production --message "Fix quest counter copy"
```

Installed apps pick the update up on next launch. Native changes — a new native module, an icon, a
permission, anything in `app.json` that affects the native project — still need a full rebuild.

The `channel` on each `eas.json` profile is what binds a build to an update branch.

---

## Web

The app builds as a static site:

```bash
npx expo export --platform web        # writes ./dist
```

Deploy `dist/` to any static host — Netlify, Vercel, GitHub Pages, Cloudflare Pages. Expo's own
hosting works too:

```bash
npx expo export --platform web && eas deploy
```

Web is a genuinely usable target for the app but it is not at parity: local notifications do nothing,
haptics are skipped, and `expo-blur` degrades to a flat translucent fill.

---

## Release checklist

```bash
npm run check                                   # typecheck, lint, 60 tests — all clean
npx expo export --platform ios --output-dir /tmp/verify-ios
npx expo export --platform web --output-dir /tmp/verify-web
```

- [ ] `npm run check` passes
- [ ] Both bundles export without errors
- [ ] Smoke-tested on a real device through Expo Go
- [ ] Icon and splash replaced
- [ ] `expo.version` bumped in `app.json`
- [ ] Coach key either unset or proxied — never embedded
- [ ] Paywall either wired to a real IAP provider or hidden
- [ ] A backup exported and re-imported successfully on the build you are shipping

---

## Rollback

**OTA update gone wrong:**

```bash
eas update:republish --branch production --group <previous-update-group-id>
```

**Bad store build:** halt the staged rollout in the Play Console or App Store Connect, then ship a
corrected build. There is no un-publish, only a newer version — which is the strongest argument for
keeping OTA updates for JavaScript-only fixes.
