# Paid handles: store set-up

A paid handle is a store subscription, and each paid handle has its own. A person can hold several (for example one per wallet), and changing from one paid handle to another works: the old handle's subscription keeps running until they cancel it, and the new handle is bought from a free slot.

## Why slots

The stores allow one active subscription per product (Google Play) or per subscription group (App Store). A handle in the same length tier as one already held would be the same product, and the store refuses it ("already subscribed"). So the products are sold in numbered copies, called slots. The app asks the store which products the account holds, and buys from the first slot it does not hold (`src/handles/useHandleStore.ts`). `SLOTS` in `src/handles/store.ts` is how many (3 now).

| | Slot 1 | Slot 2 | Slot 3 |
|---|---|---|---|
| Google Play product, tier N | `org.bsvblockchain.wallet.handle.len<N>` | `….len<N>.s2` | `….len<N>.s3` |
| App Store product, tier N | `….len<N>.monthly` / `.yearly` | `….len<N>.s2.monthly` / `.yearly` | `….len<N>.s3.monthly` / `.yearly` |
| App Store group | Handles | Handles 2 | Handles 3 |

Slot 1 is the products that exist already. N is 1 to 7 (7 is "7 or more characters").

A slot that is not set up in a console is skipped, so with only slot 1 set up the app behaves as it did before. When every slot is held, the checkout says so.

Each purchase is tagged with its handle (App Store `appAccountToken`, Google Play `obfuscatedAccountId`: a UUID made by hashing the handle, `accountIdFor` in `src/handles/store.ts`). "Claim again" and restore use the tag to find the subscription bought for that handle, and never offer one tagged for another.

## Play Console

For each slot 2 and 3, and each tier N = 1 to 7:

1. Monetize > Products > Subscriptions > Create subscription.
2. Product ID: `org.bsvblockchain.wallet.handle.len<N>.s<slot>`. Name it like slot 1's product with the slot added.
3. Add two base plans, with these IDs exactly: `monthly` (auto-renewing, 1 month) and `yearly` (auto-renewing, 1 year).
4. Set the prices to the same as slot 1's product of the same tier, in every country. Yearly is ten months of monthly.
5. Activate both base plans, then save.
6. Do not add an offer on top of a base plan. The app picks the offer with no offer tags.

Copy slot 1 where the console offers a copy. Product IDs cannot be changed after they are created.

License testers: Play shortens test subscriptions. A monthly plan renews every 5 minutes, a yearly plan every 30 minutes, and a test subscription stops after six renewals (Play documentation, "Test your Google Play Billing Library integration", Renewal periods). Nothing in the app sets a renewal time. The 30 minutes a tester saw is a yearly plan on Google's test schedule, not a bug.

## App Store Connect

For each slot 2 and 3:

1. Monetization > Subscriptions > create a subscription group. Name it `Handles 2` or `Handles 3` (slot 1's group is `Handles`). Add the group's localization (the display name people see in Settings > Subscriptions).
2. In the group, for each tier N = 1 to 7, create two auto-renewing subscriptions:
   - Product ID `org.bsvblockchain.wallet.handle.len<N>.s<slot>.monthly`, duration 1 month.
   - Product ID `org.bsvblockchain.wallet.handle.len<N>.s<slot>.yearly`, duration 1 year.
3. Set the same prices as slot 1's product of the same tier and billing, in every territory.
4. Add the localization (display name and description) and the review screenshot to each, as for slot 1.
5. Set the subscription levels inside the group (any order: a person holds one subscription per group, so levels only matter for upgrades inside it).
6. Submit the subscriptions with the next app version (the first ones must go in with a build).

A group holds one active subscription per Apple Account, in any tier. That is why slot 1's group covers all tiers, and why a second handle on iOS uses slot 2 even in a different tier.

## The registry

The registry (go-message-box-server, a different repository; its source was not available when this was written) verifies the purchase and binds one subscription to one handle and one key (`ERR_PURCHASE_USED` when it already pays for another handle). Nothing in the wallet or in the registry's errors says it limits an account to one subscription: it keys on the purchase, not the account.

Check before the first slot 2 purchase:

- The registry derives a handle's tier from the product ID (`ERR_PURCHASE_TIER_MISMATCH`). The slot ID keeps `len<N>` where it was and adds `.s<slot>` after it. If the registry matches product IDs exactly, or reads the tier from the end of the ID, it must learn the slot IDs.
- The registry's store verification must accept a product from any slot (App Store: the signed transaction's `productId`; Google: the `productId` of the purchase token).
