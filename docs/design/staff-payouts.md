# Staff payouts in one merchant app

**Deferred.** The first release must not send money to cashiers, including automated tip distributions, advances or wages. This proposal describes a future feature. Customer refunds and merchant withdrawals are [requests only](decisions.md#outgoing-payments).

## Recommendation

Start with owner-approved batches after shift close. Use one Expo application with two workspaces. The owner's phone and the shared counter tablet can run the same build with different access. A sole proprietor can use the counter without creating a fictitious employee.

A batch gives the owner a chance to resolve shared tips, split shifts, voids, refunds and cash already paid out before money leaves. It also keeps the queue moving when the owner is away. The trade-off is that staff wait for approval and someone has to reconcile exceptions. Show each person their own pending allocation and the next review time.

| Alternative | Strongest case | Reason to defer |
| --- | --- | --- |
| Pay immediately after each sale | Immediate access for a sole cashier who keeps all tips | Shared tips and later adjustments need separate recovery or correction payments |
| Scheduled server payouts | Predictable pay times across many stores without an owner online | Requires unattended signing, spending controls, monitoring and incident response |
| Owner-approved batches | Explicit review with one approval per batch and traceable allocations | Requires owner availability. Add reminders before considering automation |

## One app, separate authority

- **Merchant mode** manages staff invitations, till access and revocation. A future payout screen would show allocations, exceptions and approval history. Keep spending credentials off shared tills.
- **Cashier mode** uses a personal identity scoped to a merchant, store and till. Cashiers can run checkout and flag discrepancies. They cannot change the payment destination for a sale, approve their own allocation or inspect another employee's earnings.
- Pair a till with an expiring single-use invitation. The owner verifies the staff identity before activating access. A shared tablet locks at handoff and clears private views. Preserve unresolved sales against the original operator and till so an authorized operator can recover them.
- Entering merchant mode requires fresh owner authentication. A selector only changes the view. Check permission for each operation at the service and verify the exact payment at the signer. Deny outgoing payments offline. Recheck permissions immediately before execution.

These controls follow OWASP guidance on [authorization](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html) and [transaction approval](https://cheatsheetseries.owasp.org/cheatsheets/Transaction_Authorization_Cheat_Sheet.html).

## Future payment workflow

1. Close the shift. Derive proposed allocations from accepted tips and a versioned allocation rule. Keep sale, shift, staff and adjustment references. Subtract documented cash distributions. Exclude unresolved sales and flag discrepancies. Keep wages outside the tip calculation.
2. Have each recipient prove control of a receiving wallet. Require independent owner verification of destination changes. Keep the receiving identity separate from till access so revoking access preserves amounts owed.
3. Present an immutable batch for review. Show each recipient, allocation, currency, rate and expiry, exact satoshis, network, fee and total. Require the owner's explicit approval of those details. Editing a line or changing a destination invalidates approval.
4. Reserve each allocation once. Persist a unique payout ID, approved details and recovery data before submission. Track each transfer separately. After a timeout, recover the original transaction and check its status before taking further action. A retry must never pay a successful line twice.
5. Reconcile confirmed payments against allocations. Leave failures visible and unpaid. Record later corrections as linked adjustments and retain the original sale and payout. Give each recipient a private receipt.

For example, if two staff share €12 equally and one has already received €2 in cash, review €4 and €6 for payment. If the second transfer times out, only that €6 remains unresolved. Reopening the batch must preserve the €4 payment and the €2 cash entry.

## Conditions for a future release

Agree on the allocation policy, payout schedule, fee payer, accounting treatment and dispute process with the merchant first. Test revoked access, role switching by deep link, destination changes, simultaneous approvals, rounding remainders, interrupted submission, partial batch recovery and duplicate receipts. Reconcile the complete shift to the smallest currency unit before enabling actual transfers.
