# Take a payment from a link

A customer orders a £45 cake over the phone. Send a private payment request, take a £15 deposit and collect the remaining £30 at pickup. One request keeps both payments together. The original order stays in your shop system.

## Set up the shop once

Use a [testnet installation](distribution.md) with a dedicated receiver and the [online cashier](commerce.md). Open your own shop’s `/dashboard.html`, connect the owner wallet and finish **Online checkout**. The public practice dashboard uses sample data. It cannot reach your store.

## Send the request

1. Open **Requests** and choose a private request. Enter the price in the shop currency. Add a short reference, a buyer-visible description and a deadline. Leave personal information out of both fields.
2. Allow deposits if the customer can pay in parts. Share the link privately or let the customer scan the QR. Anyone with the URL can view the request. Avoid analytics, link shorteners and public chat.
3. The customer requests a fresh price and approves BSV with a compatible wallet. A second tab shares the active attempt. A quote can expire before the request does.
4. Refresh the request. Only accepted payments reduce the balance. Send the original request again for the remainder. Check **Payments** for each individual receipt before handing over the order.

If the customer has already approved, hold the order. Recheck the existing payment. Never collect again to resolve a missing reply. Cancel an unused request to close the link. Retain the records for any deposits already collected. Refunds require separate review and execution outside this app.

## Sell repeatedly or collect contributions

Choose a fixed-price button for a product, or a minimum for contributions. Set an optional fundraising target to show progress. Copy the generated HTML into your site or print the QR. Different buyers receive separate payment attempts. A public link can be forwarded. Disabling it stops new orders. Account for any checkout already issued.

Use a store integration for inventory limits, shipping, buyer details or taxes. A button collects money and cannot reserve the last item. A goal is a progress indicator and can be exceeded.

## At the counter

For an amount-only terminal, open [the browser terminal](commerce.md#browser-terminal) on the store. A cashier signs in with an approved wallet. The customer scans the payment QR with their own device. Use the [native till](merchant-guide.md) when you need cash, shifts or stock. For an existing register, keep its order ID in the [checkout integration](checkout.md).

## Find a missing payment

In **Payments**, search for the order, location or transaction. Open the timeline and check what happened last. A failed webhook after acceptance means your connector needs attention. Retry just that delivery and deduplicate by event ID. A pending transfer still needs verification. **System** shows worker health, overdue payments, individual subscribers and grant expiry. [Practise recovering one order](recovery-lab.md).
