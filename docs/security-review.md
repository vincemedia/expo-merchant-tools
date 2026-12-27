# Merchant Tools security review

27 December 2026 · [Trust model](../README.md#trust-model) · [Test record](../TESTING.md) · [Pilot checklist](../README.md#before-taking-real-payments)

This review covers the Expo till, shared store, static loyalty page and interfaces to the merchant gateway and BSV Desktop. It uses local fixtures and a disposable PostgreSQL instance. It does not certify the deployed gateway, the customer's wallet, a production database or a funded till.


## Payment checks


| Operation | Required evidence | If verification fails |
| --- | --- | --- |
| Sign a store or gateway command | Selected profile and active wallet both match the build network | Stop before signing |
| Resume a checkout | Signed invoice, merchant, cashier, chain, session, reserved sale, cash portion, quoted amount and any committed transaction ID agree | Preserve the saved order for review |
| Mark a BSV sale paid | Merchant receipt and an independent BSV Broadcaster read of the matching transaction with no competitor | Keep the original reservation. Never ask for a second payment |
| Retry a loyalty operation | The saved AtomicBEEF and extended transaction agree with the recorded ID, funding input, issuer, stamps and change lock | Preserve the original transaction and escalate to the owner |
| Redeem | Current one-satoshi credential, ancestry, network status, unspent check and a signed challenge for the selected card | No free product until the update and stock record both succeed |

The gateway must submit received payments to the broadcaster the store queries. Set `BSV_BROADCASTER_URL` on the service and `EXPO_PUBLIC_BSV_BROADCASTER_URL` for the till's loyalty wallet if using private instances. Check the actual transaction status endpoints during commissioning. A missing status is inconclusive, including for a funding transaction or transferred card accepted by another broadcaster.

## Data on a till

Treat the device as containing shop records. Local SQLite data includes drafts, queued cash sales, pending payment evidence and a store snapshot. These records survive a restart. Closing a shift locks the app but leaves recovery data on the device. Use a device passcode and restrict physical access. Keep recovery words and encrypted loyalty backups outside the shop database.

The cashier cannot see other operators’ private refund notes. The store supplies reserved amounts on that cashier’s own receipts to prevent over-refunding. Revocation takes effect on the service immediately. An offline device learns of it on a later connection. Revoke both store and gateway access and investigate any unsynced sales if a device goes missing.

## Native access

The camera scans QR codes and product labels. Product and shop images are chosen through the system picker. Device authentication protects live sign-in. Network state controls the offline cash queue. Development builds also discover the Expo development server. The app does not register a Firebase project or request NFC, Bluetooth, microphone, location or broad Android media access.

## Before live use

- Review the [wallet boundary](wallet.md) and run a clean install and production dependency audit. A clean dependency scan cannot attest to the app’s business logic, native binaries or deployed services.
- Test recovery on actual devices. Check the encrypted backup against the current on-chain loyalty state. Local spending caps do not protect funds on a compromised device. Limit each funded balance.
- Keep store and gateway administrators separate from cashier access. Use HTTPS and a distinct database and gateway per network. Confirm the deployment identity in person.
- Test the [release checklist](../README.md#before-taking-real-payments) and [incident procedures](pilot-operations.md) with the intended buyer wallet, printer and broadcaster.
