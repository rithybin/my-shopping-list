# First-version scope

Date: 2026-12-02

## Decision

Deliver one local list per phone with three actions. A person can add an item, mark or unmark it using its checkbox, and remove it. The list and checked states survive closing and reopening the project.

## Context

The shopping list is the first feature of a household superapp. The owner asked for the three core actions and persistence in the first version.

## Options considered

- Shared household list with accounts and sync. Sharing is a separate feature that would expand the first version.
- Multiple lists or items with quantities and categories. These add inputs and management beyond the three requested actions.
- A one-way checkbox. This would force the user to remove and re-add an item after an accidental tap.

## Why this option

A local list covers the requested shopping workflow without setup. A reversible checkbox lets the user correct the state of the same item.
