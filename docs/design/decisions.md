# Merchant Tools decisions

## Project brief

Build the point of sale on the existing Expo wallet at `fb85a57`. Target phones, iPads and Android tablets. Use Scrip's visual language and feature set and the local merchant point-of-sale brief for checkout and reconciliation. Use shared anchored popovers for dropdowns on all form factors.

Keep the private repository at `vincemedia/expo-merchant-tools`. Work in small commits. Complete the interview before implementing the app.

## 1. Payment scope

Accept real incoming BSV payments at checkout. Cashiers record cash sales. Simulate other payment providers and clearly distinguish simulated activity from real payments.

## 2. Merchant and cashier access

Ship one Expo app. Merchant and cashier access, when enabled, must be modes of that same app. Defer all payments to cashiers. The [staff payout proposal](staff-payouts.md) describes the recommended future workflow and alternatives. It is not approval to implement staff transfers.

### Outgoing payments

Round 2 supersedes the initial request for live refunds and payouts. Defer every outgoing BSV transfer. Record customer refund requests against the original sale and merchant withdrawal requests against the merchant account. Preserve the requested amount, reason, requester and timestamp. A request leaves the original receipt, sales totals and holdings unchanged. Display it as a request throughout the app and exports. Do not create, sign, queue or broadcast spending transactions.

## Still open

- Data storage, services and device coordination
- Merchant workflows and signing permissions
- Product identity, design and supported assets
- Network, rollout and verification
