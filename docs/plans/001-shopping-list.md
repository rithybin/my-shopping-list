# 001 Shopping list

Status: done

## Done when

On a physical phone running Expo Go from the App Store or Google Play, opening the project lands on the Shopping List. Add Milk, Bread, Eggs, and Apples, in that order. Confirm the list reads Apples, Eggs, Bread, Milk. Tick Milk, then Eggs, and confirm Eggs moves below Milk to the very bottom. Remove Apples. Fully quit Expo Go and reopen the same project. Confirm the order is Bread (unchecked), Milk (checked), Eggs (checked), and Apples is absent.

## Scope

One screen with an item name field, an Add button, and rows with a checkbox and a Remove button. New items start unchecked at the top. Each item moves to the very bottom when ticked, after items already checked. Unticking returns the item to the unchecked group in newest-added-first order. The list is local to each phone. Accounts, sharing, sync, multiple lists, quantities, categories, and item editing are outside this version.

## Research

- `package.json` uses `expo` `~58.1.0`, Expo Router, and `@expo/ui`. The repository uses npm and has no existing shopping-list storage or test suite. Expo lists SDK 58 as its current Expo Go target for iOS and Android. Apple's listing confirms SDK 58 support. The Google Play listing confirms SQLite is included and leaves the SDK version unspecified, so verify the installed Android client on a phone. [Expo SDK 58 reference](https://docs.expo.dev/versions/v58.0.0/) · [Expo Go downloads](https://expo.dev/go) · [App Store](https://apps.apple.com/us/app/expo-go/id982107779) · [Google Play](https://play.google.com/store/apps/details?id=host.exp.exponent)
- `expo-sqlite` is bundled in SDK 58 Expo Go, although it still needs to be added as a project dependency. It provides persistent storage across app restarts and supports bound parameters for item names. Browser SQLite requires additional setup, so keep it out of the web bundle for this mobile release. [SDK 58 SQLite reference](https://docs.expo.dev/versions/v58.0.0/sdk/sqlite/) · [SQLite package README](https://raw.githubusercontent.com/expo/expo/sdk-58/packages/expo-sqlite/README.md)
- `src/app/index.tsx` is the starter Home route. `src/app/_layout.tsx` mounts separate native and web tab components for Home and Explore. Keep the root route and existing theme, replace the starter tabs with a single screen layout, and keep list logic outside `src/app`. SDK 58 documents universal text input and buttons in the already-installed Expo UI package, along with a checkbox and a virtualized list. [Expo Router layouts](https://docs.expo.dev/router/basics/navigation-layouts/) · [SDK 58 Expo UI](https://docs.expo.dev/versions/v58.0.0/sdk/ui/)
- Baseline checks found no ESLint configuration. TypeScript reports two missing CSS declarations and one web tab `ref` type mismatch. Resolve or remove the affected starter code as part of the scaffold before expecting a passing commit gate. [Expo ESLint guide](https://docs.expo.dev/guides/using-eslint/)

## Steps

For each implementation step, run `npx expo lint` and `npx tsc --noEmit`, and commit the step only when its checks pass. For any phone check, stop and ask the owner to perform the listed actions and report what they see. The owner starts `npx expo start` in their own terminal and opens the project from its QR code. Use store-installed Expo Go on physical devices.

- [x] **1. Confirm SDK 58 launches and establish the single-screen baseline.** Before changing routes, ask the owner to open the current project on the target phone and confirm the starter Home appears without an SDK mismatch or red error screen. Then give `/` a Shopping List screen with an empty state and retire the starter Explore route and tabs. Preserve theme and safe-area behavior. Set up Expo ESLint and address the existing TypeScript errors with the smallest changes. **Evidence.** Lint and typecheck pass. On the phone, the same QR flow opens directly to Shopping List, showing the empty state without starter tabs.
- [x] **2. Add an item and prove persistence.** Install SDK-compatible `expo-sqlite` with `npx expo install expo-sqlite`. Put database initialization, reads, and writes under `src/features/shopping-list/`. Load the stored rows before enabling the form. Trim names, reject empty input, allow duplicate names, and keep the input if a save fails. Clear it and show the new row at the top after the insert succeeds. Keep SQLite imports out of the web bundle with a platform-specific screen outside `src/app`. **Evidence.** Try a blank name and confirm it adds nothing. Add `  Milk  `, Bread, and Milk. Confirm the three unchecked rows read Milk, Bread, Milk from top to bottom. Fully quit Expo Go and reopen the same project. Confirm the same three rows in the same order. Verify that the web route bundles and shows a brief mobile availability message.
- [x] **3. Tick off an item.** Use a checkbox with an accessible name and checked state. Assign the item the next completion position in the same database write that marks it checked. Move it below all existing checked items after the write succeeds. Clear its completion position when unticking, and return it to the unchecked group in newest-added-first order. **Evidence.** With Milk, Bread, Milk from step 2, tick the top Milk, then Bread. Confirm the older Milk stays unchecked at the top, with checked Milk followed by checked Bread. Fully quit Expo Go and reopen the project to confirm the same order and checkbox states. Untick Bread and confirm it moves to the top above the older unchecked Milk.
- [x] **4. Remove an item and run the full acceptance check.** Add a separately labeled Remove control on every row, whether checked or unchecked. Remove by ID and update the list after the delete succeeds. **Evidence.** Delete one of two identically named rows and confirm only that row disappears. Run the sequence under [Done when](#done-when) on iOS and Android phones where available. Remove the last item and reopen to confirm the empty state returns. Confirm a platform as tested only after the owner reports that result.

## Verification

- Passed on Android in Expo Go. The owner confirmed duplicate removal, add order, completion order, state after reopening, and the empty state after removing every test item.
- iOS device verification is pending device availability.
- Expo lint, TypeScript, the web export, and local SQLite checks passed.

## Risks

- SDK 58 support can vary with the installed Expo Go version, release rollout, and phone OS. Step 1 checks the actual store build before feature work. If the phone cannot launch the project, stop and report the mismatch before changing SDK or build strategy.
- A blank startup read or failed write could make a saved list appear lost. Step 2 distinguishes loading, empty, and error states. Steps 2–4 wait for durable writes, keep the last confirmed state on failure, and prevent overlapping actions on the same pending item.
- Repeated names could make a tick or delete affect the wrong row. Steps 3–4 explicitly check duplicate names and ID-based mutations.
- The starter web tab type error and missing CSS declarations can block the per-step checks. Step 1 establishes the baseline, and step 2 verifies that native storage does not break the web entry point.

## Assumptions and open questions

- The owner can scan the project QR code and open the same project again after fully closing Expo Go. Step 1 confirms launch and step 2 confirms the reopen workflow. Availability of a second phone platform remains open until the device checks.
- One local list per phone meets the first version's household needs. Step 4 checks the complete workflow on each available phone using only its own list.

## Decisions

- [First-version scope](../decisions/2026-12-02-shopping-list-scope.md)
- [SDK 58 and store-installed Expo Go](../decisions/2026-12-02-shopping-list-expo-go.md)
- [Local storage library](../decisions/2026-12-02-shopping-list-storage.md)
- [Shopping item data model and ordering](../decisions/2026-12-02-shopping-list-ordering.md)
- [Shopping List as the home screen](../decisions/2026-12-02-shopping-list-home-screen.md)
