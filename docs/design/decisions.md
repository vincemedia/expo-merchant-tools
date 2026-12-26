# Merchant Tools decisions

## Project brief

Build the point of sale on the existing Expo wallet at `fb85a57`. Target phones, iPads and Android tablets. Use Scrip's visual language and feature set and the local merchant point-of-sale brief for checkout and reconciliation. Use shared anchored popovers for dropdowns on all form factors.

Keep the private repository at `vincemedia/expo-merchant-tools`. Work in small commits. Complete the interview before implementing the app.

## 1. Payment scope

The merchant needs real BSV checkout, refunds and payouts. Cashiers record cash sales. Simulate other payment providers and clearly distinguish simulated activity from real payments.

## 2. Merchant and cashier access

Ship one Expo app. Merchant and cashier access, when enabled, must be modes of that same app. Defer all payments to cashiers. The [staff payout proposal](staff-payouts.md) describes the recommended future workflow and alternatives. It is not approval to implement staff transfers.

## Still open

- Who holds funds and authorizes customer refunds and merchant withdrawals
- Data storage, services and device coordination
- Merchant workflows and signing permissions
- Product identity, design and supported assets
- Network, rollout and verification
