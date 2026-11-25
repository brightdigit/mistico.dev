---
title: "CloudKit Development vs Production: deploy schema without breaking your app"
description: Why CloudKit sync works in Xcode but not TestFlight, what deploying schema does and can't undo, and a checklist for shipping schema changes safely.
published: 2026-11-25
cluster: environments
targetQueries:
  - cloudkit works in development but not production
  - cloudkit sync not working testflight
  - deploy schema changes to production cloudkit
  - cloudkit delete record type production
related: [recordname-not-marked-queryable, cloudkit-indexes-explained]
---

**The short answer:** Xcode debug builds talk to CloudKit's **Development** environment; TestFlight and App Store builds talk to **Production**. Record types, fields and indexes you create in Development don't exist in Production until you click **Deploy Schema Changes** in the CloudKit Console. Deploy before every release that changes the schema, and remember that a deploy can't be undone.

## Two environments, one container

Each CloudKit container has two environments with separate schema and separate data. Apple's technote puts the most common symptom plainly: "If the debug build of your app synchronizes correctly but the App Store or TestFlight build doesn't, it is most likely because you haven't deployed your CloudKit schema to the production environment" ([Apple TN3164](https://developer.apple.com/documentation/technotes/tn3164-debugging-the-synchronization-of-nspersistentcloudkitcontainer.md)).

It's easy to miss. One developer found their schema changes "went unnoticed for 2.5 months" ([Apple Developer Forums](https://developer.apple.com/forums/thread/790711)); another wrote, after leaving CloudKit, "I forgot to press it and Meal Plans silently stopped syncing for everyone" ([Ambi](https://blog.ambi.se/leaving-cloudkit)). With Core Data or SwiftData mirroring, the record types are generated (`CD_YourEntity`), so a new model in your app means new schema to deploy.

## Production schema is additive and permanent

Deploying merges Development's *additions* into Production. It never removes anything:

> "To prevent conflicts, you can't delete record types or fields that are already in production." ([Apple](https://developer.apple.com/documentation/cloudkit/deploying-an-icloud-container-s-schema.md))

You also can't rename a field or change its type once it's in Production, and containers themselves can't be deleted, only hidden. A container has a limit of record types, and Apple's DTS has said "there is no supported way to reclaim record type slots" ([Apple Developer Forums](https://developer.apple.com/forums/thread/841397)). Treat every deploy as forever.

Development can be reset, which deletes its records (and, for types not yet in Production, the types too). Production can't.

## A deploy checklist

1. **Exercise every new field in Development first.** With Core Data or SwiftData, `initializeCloudKitSchema()` (on `NSPersistentCloudKitContainer`) creates the full schema without waiting for real data to reach every field.
2. **Add the indexes your queries need** in Development: Queryable on `recordName` for each type, plus Queryable and Sortable on the fields you filter and sort by. See [indexes explained](/guides/cloudkit-indexes-explained/).
3. **Review the diff.** In the CloudKit Console, **Deploy Schema Changes** lists what will be added to Production. Read it: anything there is permanent.
4. **Deploy before you upload the build**, not after the first TestFlight complaint.
5. **Test against Production before release.** A TestFlight build uses Production. To point a debug build at Production, set the `com.apple.developer.icloud-container-environment` entitlement to `Production` ([Stack Overflow](https://stackoverflow.com/q/30182521)).
6. **Compare when in doubt.** Apple's suggested way to find what's missing is to export both schemas with cktool and compare them ([Apple Developer Forums](https://developer.apple.com/forums/thread/814617)).

## Don't edit Production data by accident

The CloudKit Console uses the same screens for both environments, switched by a selector, and you can create, edit and delete Production records there. Apple's docs describe no extra confirmation for editing a record, and the same generic delete dialog in both environments ([Apple](https://developer.apple.com/documentation/CloudKit/handling-an-icloud-container-s-data.md)). Check the environment selector before you change anything.

## Where Mistico helps

Every Mistico connection is badged **Development** or **Production**. Production connections open read-only; unlocking one puts a red band across the window, and committing lists every record that will change and asks you to type the record type's name. That covers record edits. Schema deploys still happen in the CloudKit Console, and Mistico doesn't compare Development and Production schemas for you, but you can keep a Development and a Production connection and read each one's live schema and indexes in its Structure view.
