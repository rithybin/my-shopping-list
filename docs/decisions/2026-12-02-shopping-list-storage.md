# Local storage library

Date: 2026-12-02

## Decision

Use the default local database provided by `expo-sqlite` on iOS and Android. Keep reads and mutations in the shopping-list feature module, with bound parameters for values from user input.

## Context

Adding, ticking, and removing must each survive a full app restart. The project prefers Expo modules and the feature must run in Expo Go.

## Options considered

- In-memory React state. It loses all list data when the process closes.
- AsyncStorage or `expo-sqlite/kv-store` with the list in one JSON value. Both are viable for small lists. With a single value, each change rewrites the entire list and overlapping read-modify-write operations need to be serialized. SQLite rows allow individual item mutations.
- SQLite in the browser as well. Browser support requires WebAssembly configuration and cross-origin headers, which are outside the mobile release. The web entry point can remain loadable without native storage.

## Why this option

SQLite is bundled in SDK 58 Expo Go, persists across app restarts, and can update or delete an individual item by ID. One local table is sufficient. [SDK 58 SQLite reference](https://docs.expo.dev/versions/v58.0.0/sdk/sqlite/) · [SDK 58 AsyncStorage reference](https://docs.expo.dev/versions/v58.0.0/sdk/async-storage/)
