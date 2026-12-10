# Mistico positioning

Source: [`cloudkit-pain-points.md`](https://github.com/brightdigit/Mistico/blob/main/docs/research/cloudkit-pain-points.md) in the app repo, brightdigit/Mistico (ranked pain points in §3, feature map in §4, taglines in §5).

## One line

Mistico is a native Mac app for the CloudKit data in your containers: browse and query records, see the schema behind each query, review every edit as a diff, and touch Production only on purpose.

## Audience

Indie and small-team Apple developers who ship an app on CloudKit (directly, with CKSyncEngine, or through Core Data / SwiftData mirroring) and open the CloudKit Console to look at, fix or seed data. They know Swift and Xcode well and CloudKit's server side less well. They arrive with a specific error or a "sync works in Xcode but not TestFlight" problem.

## What we say Mistico does (and how strongly)

| Claim | Strength | Pain (research §) |
| --- | --- | --- |
| Production opens read-only; type-to-confirm commits | Strong | C |
| Commits send `recordChangeTag`; conflicts come back instead of overwriting | Strong | F |
| Staged edits across many records, Review Diff, per-change revert | Good | A5, J |
| Structure view shows Queryable/Sortable/Searchable per field, incl. system fields | Partial: makes missing indexes visible, doesn't create them | A1, A2 |
| Count Exactly | Good | A3 |
| Dev/Prod badges on every connection | Partial for drift (no schema diff yet) | B2, C |
| Native Mac app | Partial: still depends on CloudKit being up | A6 |

## What we never say

- "Back up" or "undo" CloudKit data. Mistico has a review step, not history.
- "See any user's private data." Web sign-in shows the signed-in account's own private and shared data.
- "Fix sync." Mistico shows what reached iCloud; it doesn't change how an app syncs.
- "All-or-nothing commits." Default-zone commits aren't atomic.
- "Deploy schema." Mistico reads schema; deploys happen in the CloudKit Console.
- Specific batch-limit numbers as promises. Apple says they can change.

## Relationship to the CloudKit Console

Complement, not replacement. Mistico for the data; the Console for keys and tokens, schema deploys and resets, logs and telemetry, and Act As. Say this plainly; developers trust it more than a takedown.

## Voice

Plain, specific, calm. Name the exact error string or button. Quote Apple's docs where they settle a question. No hype words ("blazing", "supercharge", "game-changer").
