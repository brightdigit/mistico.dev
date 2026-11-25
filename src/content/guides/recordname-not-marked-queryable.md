---
title: Fix "Field 'recordName' is not marked queryable" in CloudKit
description: Why the CloudKit Console can't list your records until recordName has a Queryable index, how to add it, and why it can still fail in TestFlight.
published: 2026-11-25
cluster: queries
targetQueries:
  - field recordname is not marked queryable
  - cloudkit dashboard no records found
  - cloudkit query records not showing
  - field ___recordID is not marked queryable
related: [cloudkit-indexes-explained, cloudkit-development-vs-production]
---

**The short answer:** add a **Queryable** index to the `recordName` system field of that record type (Schema ▸ Indexes ▸ Add, in the CloudKit Console). Don't add a *field* called `recordName`. If the error shows up only in TestFlight or the App Store, the index exists in Development but hasn't been deployed to Production.

## Why it happens

CloudKit can only run a query over fields that have an index, and listing every record of a type is a query over the record's ID. Apple's schema docs say so directly: "You add a `QUERYABLE` index to this field to enable searching for records by type in the CloudKit Database app and in code" ([Apple](https://developer.apple.com/documentation/cloudkit/inspecting-and-editing-an-icloud-container-s-schema.md)). New record types don't get that index automatically, so the Console shows the error, or just "No Records Found".

Apple's own Console docs carry a note for exactly this error ([Apple](https://developer.apple.com/documentation/CloudKit/handling-an-icloud-container-s-data.md)), and the [Stack Overflow question](https://stackoverflow.com/q/69610184) about it has been viewed more than 9,000 times. You're in good company.

## Add the index

1. Open the [CloudKit Console](https://icloud.developer.apple.com/), choose your container, and make sure the environment selector says **Development**.
2. Go to **Schema ▸ Indexes** and select the record type.
3. Add an index (**Add Basic Index** in the current Console). Choose the field **recordName** and the index type **Queryable**. In older docs and cktool output this field is called `___recordID`; it's the same thing.
4. Click **Save Changes**.
5. Go back to **Data ▸ Records**, pick the record type and click **Query Records**.

If the error is still there for a minute or two, wait. An Apple engineer explains that "index creation requests are immediate, but the indexes themselves may take time to create" ([Apple Developer Forums](https://developer.apple.com/forums/thread/683047)).

With cktool, the same applies to command-line queries: "queries without filters require the `___recordID` to have a `Queryable` index applied, as do fields specified in the optional `--filters` argument" ([Apple](https://developer.apple.com/icloud/ck-tool/)).

## Gotchas

- **Adding `recordName` as a field.** It's a system field and already exists. The fix is an *index*, added from the Indexes page. Adding a custom field with that name doesn't help.
- **It works in Xcode but not in TestFlight.** Debug builds use the Development environment; TestFlight and App Store builds use Production. An index you add in Development isn't in Production until you **Deploy Schema Changes**. Apple's DTS engineers point to this when the error appears in TestFlight: it "will indicate that the CloudKit schema in the development environment is not completely deployed to the production environment" ([Apple Developer Forums](https://developer.apple.com/forums/thread/814617)). See [Development vs Production](/guides/cloudkit-development-vs-production/).
- **The error names the wrong field.** Developers have reported errors naming a field their query never used, such as `createdBy is not queryable` ([Apple Developer Forums](https://developer.apple.com/forums/thread/799540)). Check the indexes on every field the query filters *or sorts* on, including system fields like `createdTimestamp` and `modifiedTimestamp`.
- **Core Data and SwiftData types.** Mirrored types (`CD_Item` and so on) need the same `recordName` index before the Console will list them.
- **Sorting is a different index.** Ordering results needs a **Sortable** index; see [Queryable, Sortable and Searchable indexes](/guides/cloudkit-indexes-explained/).

## Where Mistico helps

Mistico's **Structure** view lists every field of a record type, including system fields like `recordName`, with its Queryable, Sortable and Searchable indexes. You can see which index is missing before you run a query instead of after. Mistico reads indexes; you still add them in the CloudKit Console and deploy them to Production there.
