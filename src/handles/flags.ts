// Paid handles: a custom handle (your own name) is a subscription bought in
// the app, from the App Store or Google Play (src/handles/store.ts).
//
// This was off for the 1.0 release, which offered only the free generated
// handles, while legal review finished. It is on now. Set it to false to hold
// paid handles back again; with it off:
//   - the HANDLE field can't be typed in: the dice give a new free handle
//     (src/handles/HandleField.tsx), so no checkout opens;
//   - Home leaves out the lapse cards (src/handles/HandleCards.tsx);
//   - Settings → Handles leaves out the Free / Paid pills and "Owned";
//   - Profile ignores the buyBack and claimAgain links.
// The checkout, the store code (expo-iap) and the lapse handling stay as they
// are either way.
export const PAID_HANDLES = true
