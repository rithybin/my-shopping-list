# Shopping List as the home screen

Date: 2026-12-02

## Decision

Make Shopping List the root Expo Router screen in `src/app/index.tsx`. Retire the starter Home and Explore tab shell and keep shopping-list UI and storage logic outside the route directory.

## Context

The current root screen contains starter instructions, and the Explore tab contains starter examples. The first release has a single useful destination, with more household features planned later.

## Options considered

- Keep the starter tabs and add Shopping List as a third tab. This leaves template destinations visible in a single-feature release.
- Create a separate household dashboard and link to Shopping List. This requires an extra tap to reach the only feature.

## Why this option

Opening the app takes the user straight to the list. Expo Router can add routes and navigation when the next household feature has a destination of its own. [Expo Router layouts](https://docs.expo.dev/router/basics/navigation-layouts/)
