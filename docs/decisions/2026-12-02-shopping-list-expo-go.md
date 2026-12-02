# SDK 58 and store-installed Expo Go

Date: 2026-12-02

## Decision

Keep the project's Expo SDK 58 and use Expo Go from the App Store or Google Play on physical phones to verify the feature.

## Context

`package.json` declares Expo `~58.1.0`. The owner runs the dev server and wants to open the project from its QR code in the store app.

## Options considered

- Change Expo SDK versions. The owner asked to retain the SDK already in the repository, and Expo lists SDK 58 as its latest Expo Go target.
- Use a custom development build. The required SQLite module is already bundled in SDK 58 Expo Go, and a custom build would replace the requested store workflow.

## Why this option

Apple's listing explicitly confirms SDK 58 support. Expo lists Android and iOS installs under SDK 58, and the Google Play listing confirms SQLite is available. The first plan step verifies the actual installed client before implementation relies on it. [Expo Go downloads](https://expo.dev/go) · [App Store](https://apps.apple.com/us/app/expo-go/id982107779) · [Google Play](https://play.google.com/store/apps/details?id=host.exp.exponent) · [SDK 58 SQLite reference](https://docs.expo.dev/versions/v58.0.0/sdk/sqlite/)
