# Shopping item data model

Date: 2026-12-02

Superseded by [Shopping item data model and ordering](2026-12-02-shopping-list-ordering.md).

## Decision

Store one row per item with a generated integer ID, a trimmed name, and a checked flag that defaults to false. Display rows in ascending ID order and target tick and remove operations by ID.

## Context

Each row needs a stable identity across launches. A household may add the same item name more than once, and each occurrence must stay independently actionable.

## Options considered

- Use the name as the row key or automatically merge duplicates. Identical names would become indistinguishable or require quantity and merge rules.
- Store timestamps or a separate sort position. The first version needs insertion order only, which the generated ID already provides.

## Why this option

Separate IDs let a person tick or delete one of two identically named rows. Ordering by ID keeps rows in place when their checkbox state changes.
