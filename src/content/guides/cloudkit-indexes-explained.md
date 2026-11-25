---
title: "CloudKit indexes explained: Queryable, Sortable and Searchable"
description: What each CloudKit index type does, which queries need which index, and why queries that work in Development fail in Production.
published: 2026-11-25
cluster: queries
targetQueries:
  - cloudkit queryable sortable searchable
  - cloudkit index types
  - field is not marked sortable
  - cloudkit query fails production
related: [recordname-not-marked-queryable, cloudkit-development-vs-production]
---

**The short answer:** a CloudKit query can only filter on fields with a **Queryable** index, only sort on fields with a **Sortable** index, and only do token-based text search on fields with a **Searchable** index. Add them per field in the CloudKit Console (Schema ▸ Indexes), and deploy them to Production before you ship.

## The three index types

| Index | Lets a query… | Typical error without it |
| --- | --- | --- |
| **Queryable** | filter with `==`, `!=`, `<`, `>`, `BEGINSWITH`, `IN` and so on, and list records at all (on `recordName`) | `Field 'x' is not marked queryable` |
| **Sortable** | order results by the field (`sortDescriptors`) | `Field 'x' is not marked sortable` |
| **Searchable** | match words inside a String field (`self CONTAINS 'word'` style token search) | the query fails, or matches nothing |

Apple's [schema documentation](https://developer.apple.com/documentation/cloudkit/inspecting-and-editing-an-icloud-container-s-schema.md) covers the same three, and cktool applies the same rule from the command line: fields in `--filters` need a Queryable index ([Apple](https://developer.apple.com/icloud/ck-tool/)).

A field can have any combination. Indexes cost storage and write time, so add the ones your app's queries actually use, not all three everywhere.

## System fields need indexes too

The fields CloudKit adds to every record are indexed separately from yours:

- `recordName`: Queryable lets the Console (and your code) list records of the type at all. See [Fix "Field 'recordName' is not marked queryable"](/guides/recordname-not-marked-queryable/).
- `createdTimestamp`, `modifiedTimestamp`: add Sortable to show newest first, and Queryable to fetch "changed since".
- `createdUserRecordName` (shown as *createdBy*): Queryable to fetch one user's records.

Error messages sometimes name a field the query never used ([Apple Developer Forums](https://developer.apple.com/forums/thread/799540)), so when a query fails, check the system fields it sorts or filters on as well as your own.

## Development, Production and timing

- **Indexes are part of the schema.** You add them in Development; Production only gets them when you deploy schema changes. A query that works in a debug build and fails in TestFlight is usually a missing index in Production. See [Development vs Production](/guides/cloudkit-development-vs-production/).
- **They aren't instant.** "Index creation requests are immediate, but the indexes themselves may take time to create" ([Apple Developer Forums](https://developer.apple.com/forums/thread/683047)).
- **Production indexes can't be rebuilt by you.** Developers have reported Production indexes in a state where only lookups by `recordName` work, with no tool to inspect or reset them ([Apple Developer Forums](https://developer.apple.com/forums/thread/797777)). If that happens, file feedback with Apple.
- **Text-based schemas can drop indexes.** If you manage schema with a `.ckdb` file and cktool, leaving a system field out of a later import makes CloudKit drop its index ([Apple](https://developer.apple.com/documentation/cloudkit/integrating-a-text-based-schema-into-your-workflow.md)).

## Where Mistico helps

Mistico's **Structure** view shows each field's type with its Queryable, Sortable and Searchable indexes, including system fields and the security roles for `_creator`, `_icloud` and `_world`. It reads the live schema with a management token, or from a `.ckdb` file. Its query builder lets you sort by Sortable fields, so you know before you hit Run whether a query can work. Adding and deploying indexes still happens in the CloudKit Console.
