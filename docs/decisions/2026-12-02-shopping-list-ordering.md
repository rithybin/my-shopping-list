# Shopping item data model and ordering

Date: 2026-12-02
Supersedes: [Shopping item data model](2026-12-02-shopping-list-item-model.md)

## Decision

Store each item with a generated integer ID, a trimmed name, and a nullable completion position. Unchecked items have no completion position and display in descending ID order. When an item is ticked, assign it the next completion position with one atomic write. Display checked items below unchecked items in ascending completion order so the last item ticked is at the very bottom. Unticking clears the completion position and restores the item's place among unchecked items by ID. Tick and remove operations still target the ID.

## Context

The owner asked for new items to appear at the top and ticked items to go to the bottom. The ordering must survive a restart, including when different items share the same name.

## Options considered

- Keep checked items in their original positions. This leaves completed items mixed with items still to buy.
- Group checked items by creation order. An item just ticked could land above items already checked.
- Move an unticked item to the top. Keeping its original creation order reserves the top for the newest unchecked item.

## Why this option

The stored completion position records both checkbox state and the relative order of checked items. The generated ID provides creation order and stable identity without adding timestamps or merging duplicate names.
