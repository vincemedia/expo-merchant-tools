# Take a payment from a link

A customer orders a £45 cake over the phone. Send a private payment request, take a £15 deposit and collect the remaining £30 at pickup. One request keeps both payments together. The original order stays in your shop system.

## Set up the shop once

Use a [testnet installation](distribution.md) with a dedicated receiver and the [online cashier](commerce.md). Open your own shop’s `/dashboard.html`, connect the owner wallet and finish **Online checkout**. The public practice dashboard uses sample data. It cannot reach your store.

## Send the request

1. Open **Requests** and choose a private request. Enter the price in the shop currency. Add a short reference, a buyer-visible description and a deadline. Leave personal information out of both fields.
2. Allow deposits if the customer can pay in parts. Share the link privately or let the customer scan the QR. Anyone with the URL can view the request. Avoid analytics, link shorteners and public chat.
3. The customer requests a fresh price and approves BSV with a compatible wallet. A second tab shares the active attempt. A quote can expire before the request does.
4. Open **Requests → Balances due** to find the latest 100 part-paid requests. Only accepted payments reduce the balance. Share the original link again if needed. Check **Payments** for each receipt before handing over the order.

For example, after a £15 deposit on £45, the original browser tab shows £30 remaining on the verified receipt. The customer can request a fresh BSV price for £30 or return to the original link later. Each payment needs wallet approval. Forwarding an individual checkout link does not give the recipient the parent request link. If another tab has paid, refresh the balance. If a response is still being verified, wait for that receipt first.

If the deadline passes with a balance due, the owner can **Reopen for 7 days** after agreeing a new deadline. This reactivates the original private link and preserves the deposit. The change feed records `request.extended`. Run the store migration when upgrading to update the feed trigger.

If the customer has already approved, hold the order. Recheck the existing payment. Never collect again to resolve a missing reply. Cancel an unused request to close the link. Retain the records for any deposits already collected. Refunds require separate review and execution outside this app.

## Sell repeatedly or collect contributions

Choose a fixed-price button for a product, or a minimum for contributions. Set an optional fundraising target to show progress. Copy the generated HTML into your site or print the QR. Different buyers receive separate payment attempts. A public link can be forwarded. Disabling it stops new orders. Account for any checkout already issued.

Use a store integration for inventory limits, shipping, buyer details or taxes. A button collects money and cannot reserve the last item. A goal is a progress indicator and can be exceeded.

## At the counter

For an amount-only terminal, open [the browser terminal](commerce.md#browser-terminal) on the store. A cashier signs in with an approved wallet. The customer scans the payment QR with their own device. Use the [native till](merchant-guide.md) when you need cash, shifts or stock. For an existing register, keep its order ID in the [checkout integration](checkout.md).

## Find a missing payment

In **Payments**, search for the order, location or transaction. Open the timeline and check what happened last. A failed webhook after acceptance means your connector needs attention. Retry just that delivery and deduplicate by event ID. A pending transfer still needs verification. **System** shows worker health, overdue payments, individual subscribers and grant expiry. [Practise recovering one order](recovery-lab.md).

## Share a small menu

In **Buy button**, use the product name for the reference. Tick **Also list on my public menu** only for products anyone may see. Open the saved button, then **Share the full menu**. The link lists up to 100 active, explicitly listed fixed prices in the current currency. Private requests and tipping links are excluded. Stopping a button removes it from the menu.

Use this for made-to-order goods with final prices. Buyers can choose up to 20 lines and ten units of each. The server recomputes the basket and rejects changed totals. Find quantities and item names in **Payments** under location `menu`. Each item corresponds to a button ID in `productIds`, repeated once per unit. Menu sales are separate from single-button totals. Inventory reservation, tax invoicing, delivery and confirmation of pickup stay with your shop.

## Repeat a request

Under **Private request**, expand **Repeat this request** and choose the number of days between reminders. Refresh Requests to check for renewals. Once the previous balance is paid, choose **Create next request**. Verify the terms and share its new link. Two operators retrying the same renewal get the same successor. No wallet access is retained. The reminder appears in the list of the latest 100 requests. No email, automatic charge or background renewal is scheduled.
