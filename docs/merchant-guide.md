# Merchant guide

[Try your own shop](customisation.md) with a sample catalogue or an AI request. Check a practice receipt and bring your products into the app.

[Build the app](../README.md#run-the-mobile-app) · [Try the café](#try-the-café) · [Set up a shop](#set-up-a-shop) · [Staff guide](#staff-guide) · [Loyalty](#loyalty) · [Questions](#questions-people-ask)

## What is Merchant Tools?

Merchant Tools is a point of sale for small shops on iPhone, iPad and Android. Run it on a phone at a market stall or leave a tablet on the counter. Customers can pay with **cash, Bitcoin SV (BSV), or a mix of both**. Staff see prices and change in the shop's currency.

<table>
<tr>
<td width="33%" valign="top">

**For the cashier**

Tap products, scan a barcode or key in an amount. Put orders on hold, take payment and count the drawer at close.

</td>
<td width="33%" valign="top">

**For the owner**

Approve tills, update prices and stock, check discounts and export the day's sales, tax and journal entries.

</td>
<td width="33%" valign="top">

**For the customer**

Approve BSV in your own wallet, take a receipt and earn points towards a free item. At the demo café, ten points earn a cappuccino.

</td>
</tr>
</table>

> [!IMPORTANT]
> **Pilot build.** You can try the entire sample sale without a wallet, server or money. Live BSV checkout needs a shared store and [a receiving gateway](first-payment.md). A cash-only shop can run without the gateway. The [QA record](../TESTING.md) separates simulator and protocol tests from the [physical-device checks still needed](../README.md#before-taking-real-payments). Refunds and withdrawals are requests only. Staff payouts are deferred.

## Take BSV alongside an existing register

Customers can use their own BRC-100 wallet. The shop approves staff and tills only. You can [share a wallet test result](integrations.md#optional-wallet-test-results) after a successful rehearsal, but customers can pay without a listing.

1. Ask your operator for the [owner setup QR](first-payment.md#owner-setup-qr). Choose **Accept BSV payments** (Payment terminal) to keep products, taxes and sales on your existing register.
2. Run **Go-live checks**. If a check fails, follow its instructions and retry. **Share diagnostics** shares check results, network and time without shop addresses, keys or receipts. A successful connection still needs a [real test payment](first-payment.md#4-collect-and-verify-one-payment).
3. In **Settings → Help customers pay with BSV**, print the counter sign or share the public link. A customer can check their wallet network without signing. The guide links to [BSV Radar](https://bsvradar.com/apps?category=wallet) and, for mainnet, [BuyBSV](https://www.buybsv.com/). Only print the public guide. Keep each customer’s payment QR private.
4. Choose **Open terminal**. Enter the final amount, such as £12.50, and the register receipt number. In **Integrated checkout**, select the order sent by your POS instead. Check the amount before requesting payment.
5. The customer scans the payment QR or opens the private link in their wallet and approves once. Wait for the till to confirm payment. You can share confirmation from the paid screen. If the result is unclear, [recover the original payment](#when-a-payment-stops-halfway).

### Check a repeat payment

Enter the register number whenever possible. A matching number and amount at the same location on the same shop day brings up the paid receipt. Review it before choosing **This is a different order**. This choice appears in the audit log. An unfinished payment with that reference blocks a new request even if its amount changed. Ask the owner to check another cashier’s payment. Without a reference there is no match by amount alone.

### Reconcile the terminal

**Today** shows paid totals in the shop currency and BSV, the current quote, recent receipts and payments that still need attention. It combines manual and integrated payments at the selected location. Owners see all cashiers there and can export the day. Cashiers see their own payments. Search **History** by register number. Use the payment ID to deduplicate imports.

Open **Review and close terminal** to see all terminal payments for this operator’s shift, including those before midnight or at another location. Export the shift and compare it to the register. Resolve pending payments, saved cash sales and unfinished baskets first. Choose **Close terminal and lock**. If the drawer was used, count it even if the expected balance is zero. The full shift report also includes standalone sales.

Tap the shop name for **Till status**. **BSV ready** means the gateway recognised this cashier, the store returned a fresh price and its broadcaster answered the latest check. **Needs attention** flags unfinished work. **BSV unavailable** includes a reason. Check outstanding sales even during an outage.

A buyer can reopen the private payment link to check progress and save a payment receipt. Anyone with the link can see that payment’s details. Keep it private. In-person receipts remain available for 30 days after the quote expires. The receipt covers the BSV portion only. Give the customer the shop receipt for item details, tax and any cash. Opening the explorer link discloses the transaction ID to WhatsOnChain.

If an unpaid basket times out, check the original with the customer first. For an eligible BSV-only basket, **Cancel unpaid request and review a new price** checks the original sale before returning to checkout. The cashier must request the new amount and the customer must approve it. For a split, confirm the cash return once. For an integrated order return to the original register reference.

Open **More → Money → Wallet statements and accountant ZIP** as owner. Choose the dates and tap **Preview statement**. Pick **Wallet → Needs review** to check unmatched deposits, outgoing transfers and missing information. Search by transaction ID, invoice or receipt to open a single entry and share its PDF. Use **All time** for entries with no known date.

Choose **Payments** for customer orders or **Settlements** for actual conversions by date. Tap **Share accountant ZIP** to send the full period, including the financial summary, all wallet entries, credits and tax journal. The ZIP always includes every direction. Review [the file guide](accounting.md#wallet-statements-and-accountant-zip) before importing. A missing entry can reflect a sync delay or an unrelated deposit. Refresh and investigate before adjusting any records.

For a separate wallet balance check, open **More → Money** and expand **Check latest BSV receipt**. Download the BSV CSV to match location, register number and transaction ID.

**Available at gateway** comes from a signed balance response. **Spendable on this device** comes from the phone wallet. They can describe the same funds. Never add them together. Open **Backups and independent access** to check the operator’s latest snapshot and restore drill. If either is missing, [ask the operator to check recovery](deployment.md#back-up-and-restore-the-whole-shop).

The owner wallet must match the gateway identity. Its local storage can lag the gateway. Confirm a discrepancy against the receiving wallet statement before acting. The quick till comparison includes register receipts and subtracts recorded standalone disposals. Use the full statement to see hosted orders, recorded conversions and unrelated wallet activity. Only standalone sales enter the built-in accounting journal. No funds move when you check a balance.

## Try the café

**Open demo café** takes you straight to the counter at Caffeine Corner. The first shift opens automatically with an empty drawer, tax-inclusive euro prices and 12 products. All photos ship with the app. You can practise offline without creating an account.

Tap **Demo café** under the screen title or choose **More → Explore the demo**. Pick a task or simply start selling. The guide follows your basket through checkout. After a sale, **What else can I try?** opens links to receipts and reports. Try repeating the order, requesting a refund, changing a price or adding points to a loyalty card.

<table>
<tr>
<td width="25%"><img src="images/tasks.png" alt="The café guide offers a practice sale, menu editing and rewards."></td>
<td width="25%"><img src="images/catalogue.png" alt="The product grid shows café photos, prices and quantities."></td>
<td width="25%"><img src="images/compact.png" alt="The compact counter fits three products in a row on a phone."></td>
<td width="25%"><img src="images/setup-shop.png" alt="Owner setup lists what the shop needs and offers a way back to the café."></td>
</tr>
<tr><th>Choose a task</th><th>Browse photos</th><th>Fit more items</th><th>Switch to work</th></tr>
</table>

**Ready for your own shop?** Open **Demo café → Set up my shop** or **Join as a cashier**. A paired device offers **Return to my till** and requires the usual unlock. Practice products, receipts, stock and cards stay in the café. New shops start empty. Reopening an existing shop keeps its data.

**Come back later.** Choose **Return to demo café** during setup or **Open demo café** on the welcome screen. Your unfinished basket and sales are saved on this device. If the last shift was closed, tap **Open shift**. To start over, tap **Demo café → Reset demo → Delete practice data**.

### Your first sale

[Watch the silent walkthrough](images/cafe-shift.mp4) or follow the steps below. The [portrait film](../video/README.md) follows the same three-drink order and shows what changes in the drawer.

New to the till? Tap **?** on the counter, in the basket or at checkout for a short guide. You can close it without losing the order. The demo uses pretend money. At work, wait for **Paid** on your till before handing over the order. If a payment takes longer than expected, keep the order open and ask the owner for help. Never ask the customer to pay twice.

A customer orders **two cappuccinos and a flat white**. They have €2.80 in change and want to pay the rest with BSV.

| Step | What to tap | What to check |
| --- | --- | --- |
| 1 | **Cappuccino** twice, **Flat white** once | Three items. Two at €3.50 plus one at €3.80 makes **€10.80**. |
| 2 | **Checkout** on a phone or **Review order** on a tablet | Tax is already included. The tablet keeps the basket alongside the catalogue. |
| 3 | **Split with cash**, enter `2.80`, then **Done** | **€8.00** remains in BSV. The smaller number uses the café's example exchange rate. |
| 4 | **Request €8.00 in BSV → Finish practice payment** | **Paid · Cash + BSV**. This demo never asks a customer to send funds. |
| 5 | **+2 points → Create card and add points** | The card shows **2 / 10 points**. Both parts of the sale count. |

<table>
<tr>
<td width="25%"><img src="images/catalogue.png" alt="Two cappuccinos and one flat white selected in the catalogue."></td>
<td width="25%"><img src="images/checkout.png" alt="Payment choices with BSV selected."></td>
<td width="25%"><img src="images/split.png" alt="Practice payment for €8 in BSV and €2.80 in cash."></td>
<td width="25%"><img src="images/receipt.png" alt="A paid €10.80 split receipt with sharing and loyalty actions."></td>
</tr>
<tr><th>Build the basket</th><th>Choose how to pay</th><th>Split the payment</th><th>Hand over the receipt</th></tr>
</table>

**Try giving change.** Tap **New sale → Keypad**, then **5**, **00** and **Add amount**. Review the €5 order. Tap **Cash** and tap **€10.00**. The till shows €5 change. Confirm only after receiving the note.

Tap **New sale → Today**. With a fresh café, the two receipts total **€15.80**. The drawer should contain **€7.80**, the BSV portion is worth **€8.00** at the sale rate, and the €5 returned to the customer stays out of revenue.

## Set up a shop

**What you install** is a single Merchant Tools app. Wallet identity and recovery are built in. There is no separate consumer wallet installation for the cashier. The demo needs no account. A live shop needs the store service, a merchant gateway on the same network and a customer wallet for BSV checkout.

The same app runs on the owner's device and each cashier till. The **store** shares products, orders and shifts. The **merchant gateway** receives BSV and signs invoices and receipts. For a live shop, both services and the app must use the same BSV network.

| What you need | Café demo | Test shop | Mainnet pilot |
| --- | --- | --- | --- |
| Store data | One device | Separate test database | Production database |
| Gateway | Simulated | Testnet merchant service | Mainnet merchant service |
| Money | None | Test coins only | Real BSV and recorded cash |
| Loyalty | Local practice card | Funded testnet till | Funded mainnet till |
| Card terminal | Simulated | Hidden | Hidden |

### 1. Prepare the store

Start with [local PostgreSQL](../README.md#run-the-shared-service-locally) or [deploy the store on Vercel](../README.md#deploy-on-vercel). Use the merchant gateway's compressed public identity key for `MERCHANT_ID`. Have both HTTPS addresses ready. Staff enter the store's base address, without `/api/store`.

### 2. Set up the owner

Choose **Set up my shop** on the owner's trusted device. Scan the owner setup QR before restoring the wallet. Compare the public identity and both addresses with your operator. The app checks that the recovery words match the scanned identity before saving. Without a QR, choose **Sign in as the shop owner**, restore the wallet and enter the HTTPS addresses manually. Tap **Check shop connection**. If the owner already has a shop, check its name and tap **Open existing shop**. The app preserves the catalogue, staff and tax settings, even if another device finished setup in the meantime.

For a new shop, enter the shop name and tax rate. Choose **EUR**, **GBP**, **USD**, **CAD**, **AUD** or **CHF**. Select **Tax included** or **Add tax**, then **Save shop**. The currency locks after setup.

Open a shift and choose **More → Stock → Add product**. Enter the name, price and stock count, then **Save product**. If the owner also takes BSV payments, tap **Enable BSV on this owner till** at checkout or in **More → Team**. The app checks approval with the gateway. Cash checkout works without an exchange rate.

**Go-live checks** opens for a new owner. Reopen it from **More**. Check the store and gateway addresses, the merchant identity and the till’s approval. If recovery is unavailable, ask whoever runs the store to check its gateway setting. Refresh an expired rate with **Run checks again**.

For a standalone testnet till, open a shift and tap **Review test sale** with the amount shown. This prepares a custom item for one unit of the shop currency plus applicable tax. Use **BSV** and a testnet buyer wallet. Check the paid receipt in the shared store. Test transactions appear in test shop reports. On mainnet, use a separate test shop for rehearsal.

### 3. Pair a cashier

| Owner's device | Cashier's device |
| --- | --- |
| Open **More → Team → New cashier invitation**. | Choose **Join as a cashier → Create cashier wallet**. Keep the recovery words private. |
| Show the invitation QR while its countdown is running. | Enter your name, scan the invitation and compare the two addresses with the owner. Tap **Request access**. Older codes may need a shop address. |
| Refresh Team. Compare the till ID on both screens and verify the cashier before tapping **Approve**. | Unlock the till, enter the starting cash in the drawer and open a shift. |

Use one identity per cashier device. Do not copy the owner's wallet onto a till. An invitation alone does not grant access. Revoke a departing cashier in Team and account for any separate loyalty funds left on their device.

### 4. Rehearse a shift

Practise a cash sale, BSV acceptance, an interrupted payment and a drawer count on testnet. Compare the same receipt and stock count on the owner and cashier devices. Work through [the pilot checklist](../README.md#before-taking-real-payments) before switching networks.

## Staff guide

<table>
<tr>
<td width="25%"><img src="images/setup.png" alt="Practise a sale, join as a cashier or set up a shop."></td>
<td width="25%"><img src="images/more.png" alt="More groups the owner's tools by task."></td>
<td width="25%"><img src="images/stock.png" alt="Stock counts and prices for each café product."></td>
<td width="25%"><img src="images/guide.png" alt="Three steps to take a payment and two common questions."></td>
</tr>
<tr><th>Set up a till</th><th>More</th><th>Stock</th><th>Sale guide</th></tr>
</table>

**Before opening**, check the float in **More → Shift**. Each device can follow the system theme or choose **Light** or **Dark** in **More → Settings → Appearance**.

**Find a tool** in **More** by typing what you need. Try `drawer` for **Shift** or `refund` for **Requests**. Cashiers see only the tools they can use.

### Set up the catalogue

In **More → Stock**, open a product and expand **Photo, extras and product details**. Choose **Camera** or **Photos** and keep the product near the centre of the frame. The wide tile and compact thumbnail show different crops. You can also pin a favourite or set an item-specific tax rate. Set a size or milk choice as an optional extra with an additional price. Extras can be combined. If two sizes are mutually exclusive or carry separate stock, create two products.

To take a product off the counter, open **Stock**, choose the product, tap **Archive product** and **Save product**. Resolve held orders and pending payments for that item first. If it’s the loyalty reward, choose another reward. The shop keeps the barcode, inventory and receipt history. To bring it back, choose **Archived products → Restore product** and save.

**Import CSV or shop draft** previews up to 100 new products per file. Use a UTF-8 file up to 64 KB with these columns. Use the shop currency and whole stock counts.

```csv
name,category,price,stock,barcode
"Coffee, large",Drinks,4.50,20,401
Oat cookie,Food,2.50,12,402
```

Open **Settings → Branding and shop preferences** for the shop logo, receipt message, time zone and kitchen tickets. Choose **Default payment** on each till. The live choices are Bitcoin SV and cash.

### Restock the shop

Owners can see how many products need restocking in **More → Stock**. Choose **Low** for products with one to three units left or **Out** for sold-out products. Search by name, category or barcode to narrow the list.

Tap the item, then use **+1**, **+5** or **+10** to add a delivery, or enter the new count directly. Check the before and after counts and choose **Save product**. If another till sold an item while you were editing, tap **Reload product** and apply the delivery to the latest count.

### At the counter

<table>
<tr>
<td width="50%"><img src="images/tablet.png" alt="The iPad photo catalogue beside a cappuccino and flat white totalling €7.30."></td>
<td width="50%"><img src="images/tablet-payment.png" alt="A three-drink checkout in dark mode with the order summary beside the BSV payment controls."></td>
</tr>
<tr><th>Build the basket</th><th>Check the order while taking payment</th></tr>
</table>

At checkout, check the total before choosing how to pay. On a phone, tap the item count to see the order. On a tablet, the order sits beside the payment controls. Use **Customer view** for an optional tip before counting cash. Tap **Back** from checkout to edit the basket.

**Taking part of the payment in cash?** Choose **BSV → Split with cash**. Enter the cash received. On a €10.80 order with €2.80 cash, the button reads **Request €8.00 in BSV**. Check the amount before you tap it. If the cash covers the order, choose **Use cash only** and check the change before confirming.

From **Split payment**, **Back** keeps the cash amount while you review the order or show it to the customer. If they add a tip, tap **Review split** to check the new balance. **Use BSV only** clears the cash amount. Return any cash to the customer before requesting the full amount in BSV.

| When you need to… | Use |
| --- | --- |
| Find an item | Search its name or enter its barcode. The scanner button opens the camera. |
| Charge an unlisted amount | **Keypad**. Digits enter minor units, so **3 → 5 → 0** enters €3.50. Tap **Clear amount** to start over. |
| Change quantity | Tap a tile again or use **−** and **+** in the basket. The tile shows how many are already in the order. |
| Save an order | **Hold**, give it a name, then **Save for later**. Resume it from **Held** with an empty basket. When four or more orders are on hold, search by name or item. |
| Apply a discount or tip | Enter an amount or choose **5%**, **10%**, **15%** or **20%**. Review the new total and tap **Apply**. Use **Clear → Apply** to remove it. |
| Repeat a sale | With an empty basket and an open shift, go to **Sales**, open the paid receipt and tap **Repeat order → Review basket**. |
| Cancel an unpaid order | Tap the bin, enter the reason, then tap **Cancel this order**. The owner sees the reason in **Activity**. |
| Take exact cash | Choose **Cash → Exact** after counting the cash. For a larger note, tap the amount or type it to see change. The till waits for an amount before enabling confirmation. |
| Split a payment | **BSV → Split with cash**. Tap **Half** or enter the cash received. For an odd number of cents, the BSV portion gets the extra cent. |
| Finish the shift | **More → Shift**. Enter all the cash you counted, including starting cash. If the count is short or over, count again, explain the difference and save the actual count with **Close and lock**. |

<details>
<summary><strong>What if there’s nothing on the screen yet?</strong></summary>

<table>
<tr>
<td width="33%"><img src="images/empty-sales.png" alt="The empty receipt printer in Sales with Start an order."></td>
<td width="33%"><img src="images/empty-held.png" alt="A coffee cup marks the empty Held orders screen in dark mode."></td>
<td width="33%"><img src="images/empty-search.png" alt="No items found with Show all items above the open keyboard."></td>
</tr>
<tr><th>Before the first sale</th><th>No orders on hold</th><th>No search results</th></tr>
</table>

**Start an order** opens the counter. If you already have items in the basket, the basket button beside **Checkout** takes you back to them. **Show all items** clears the search and resets the category. If the shop hasn’t added any products yet, use **Keypad** to enter a price or ask the owner to open **Stock**.

[Watch all eleven illustrations in light and dark themes](images/merchant-scenes.mp4). Each animation plays once. Turn on Reduce Motion in your device settings to keep the illustrations still.

</details>

### Serve a busy queue

- Tap **Checkout** to take payment directly. If you have the exact amount, choose **Exact cash** and then **Confirm cash received** once the money is in hand.
- Tap the basket icon to edit the order. Tap a product name to change the quantity, enter an item note, discount each unit, duplicate the line or remove it. Choose **Just one** to change one of several identical drinks. Item notes print on the receipt. Leave private information out.
- Add groups such as milk or size under **Stock → product → Photo, extras and product details → Choice groups**. Choose whether a selection is required and whether customers can choose several. Tap a choice to make it a default. Save the group, then save the product. Give every required group on a reward product at least one free choice.
- In **More → Settings → Counter preferences**, choose the opening category, tablet basket width and side, landscape navigation and whether to return automatically after a sale. Automatic return stays off by default. Change, eligible points and unfinished payments keep the till on the current sale.
- In the search field, a keyboard can enter a barcode or a command. Press Enter after `/pay`, `/basket`, `/hold` or `/scan`. These commands never confirm a payment.
- Cashiers have direct tabs for **Counter**, **Orders**, **Sales** and **Shift**. The grid button opens **More**. On a live till, tap the connection icon to check pending amounts, refresh data or lock the till.

- Scroll across the categories to find **Pinned**, **Recent** and **Popular**. Tap the grid icon beside them to switch between **Compact grid** and **Standard grid**.
- Type a barcode and press Enter to add a matching item. Swipe a basket line left to remove the whole line. If you swipe or tap **−** to remove the last unit, **Undo removal** stays available for six seconds or until the next basket edit.
- Use **Order notes** for takeaway instructions or a name. When kitchen tickets are enabled, a paid order goes to **More → Kitchen**. Tap **Mark ready** and then **Collected** when the order leaves the counter.
- At checkout, choose **Customer view** to show the order and let the customer choose a tip. The customer sees the amount for each percentage and can choose **No tip**. Return to the cashier to count cash or request BSV. **Show customer QR** displays a live signed request. **Show customer receipt** displays the final amount. These views share the till screen. Keep the device in staff hands.
- In **Shift → Cash in or out**, record a reason for float changes, cash removed or petty cash. This updates expected cash in the drawer and leaves sales unchanged.

### When a regular asks for the same order

<table>
<tr>
<td width="25%"><img src="images/discount.png" alt="The cashier previews 10% off €7, bringing the basket to €6.30."></td>
<td width="25%"><img src="images/repeat-receipt.png" alt="A paid €7.25 demo receipt includes a €0.95 tip."></td>
<td width="25%"><img src="images/restock.png" alt="Cappuccino now costs €4. Adding five brings stock from two to seven."></td>
<td width="25%"><img src="images/repeat-order.png" alt="Repeat order shows two cappuccinos at the new price, totalling €8."></td>
</tr>
<tr><th>Preview a discount</th><th>Original receipt</th><th>Restock</th><th>Repeat at today’s price</th></tr>
</table>

Percentage shortcuts set a fixed amount when you tap **Apply**. Apply the discount first so the tip uses the discounted price. For two €3.50 drinks, a 10% discount brings the total to €6.30. A 15% tip adds €0.95 for a total of €7.25. If you change the quantities, tap the percentage again to recalculate.

On the next visit, the drinks cost €4 each. **Repeat order** checks availability and shows the new €8 total before adding anything to the basket. The original receipt stays at €7.25. Only catalogue items and quantities carry over. Enter any new discount or tip before payment. Start a fresh order for custom amounts or passport labels so you can enter the correct amount or scan the new unit.

### Check a product passport

1. In **More → Stock**, save the product’s barcode or paste its GS1 Digital Link into **Barcode**. Stock keeps the model number (GTIN).
2. Scan a label at the counter, or paste its link into search and tap **Review product link**. For a practice sale, save barcode `09522156492290` on a new product and enter `01/09522156492290/21/792B7797E3D8` in search.
3. Check the name and price. If there’s a serial on the item, type it exactly as printed. A mismatch blocks **Add labelled item**. Scan each serialised unit separately. For products marked **Serial number → Required**, a regular catalogue tap prompts for the label. A recall blocks the sale.

The till checks the GTIN check digit and the catalogue match locally. Anyone can copy a label. For evidence about the product, tap **Check history with BSV**. This sends the product link, including any serial, to the external verifier. You can reopen it from **Payment details** later. See [supported labels and verifier comparison](design/passports-and-pos.md).

**Check evidence here → Get report** requests a fresh report from `dpp.bsvb.net` using the canonical GS1 identifier and any serial. Compare the subject, signature, issuer, history, inclusion and credential checks separately. Review failed checks with the owner. An unavailable or unknown result leaves the question open. Batch, manufacturing, expiry and recall information comes from your catalogue. None of these checks proves that the physical item is genuine.

### Accept BSV

1. Check the total in the shop currency. The smaller number shows how much Bitcoin SV (BSV) the customer will pay. Tap the smaller BSV amount to check the rate, source and time left. A warning appears in the final 20 seconds. If time runs out, tap **Get a new rate** and review the updated BSV amount. The cash portion stays the same.
2. Tap **Request** with the amount due in BSV, for example **Request €8.00 in BSV**. The QR contains a private payment link. The customer scans it with their BRC-100 wallet, checks the amount and approves once. **Time left to pay** uses whichever expires first, the quote or the invoice.
3. Keep the till screen open. The payment page returns the signed response automatically. If the customer can’t scan, tap **Share private payment link** and send it directly to them. If their wallet specifically supports two-way QR, you can choose **Trouble opening the link? → Use two-way wallet QR instead** before signing. Tap **Scan customer payment** to read the response, keeping the camera steady if it is animated. If the customer already approved the payment, check the original request before switching methods.
4. Wait for the paid receipt on the till before handing over goods. The store checks the signed receipt and independently verifies the transaction status. The customer's screen alone cannot confirm merchant acceptance.

### When a payment stops halfway

**Keep the original till and the original order. Never collect the same payment twice.** If the app closes, reopen it and unlock the same shop on that device. A live unlock needs connectivity.

| What the till shows | What to do |
| --- | --- |
| The shop hasn’t saved this order yet | Tap **Try saving the order again**. Wait for the invoice before asking the customer to pay. |
| Time ran out | Tap **Cancel unpaid request**, then review the order again. |
| Checking the payment | Keep the till open. It checks up to five times for a signed receipt. These checks never resubmit a payment. **Retry confirmation** checks the original invoice and can resend the saved submission if needed. |
| Payment received. Waiting for the receipt. | The gateway accepted the payment. Keep the order open. Retry confirmation to check the network and finish the store update. |
| Waiting for network verification | Keep the goods at the counter. Retry confirmation for this transaction. If it persists, have the owner check that the gateway and store use the same broadcaster. |
| Check transaction with the owner | Pause the sale and reconcile the gateway and network records. Never ask for a replacement payment based on this message. |
| Check previous sale | Cash may already be recorded. Choose **Retry same sale**. |
| Sale not recorded after a stock rejection | Return any cash collected and correct the basket before starting again. |

If the original device is lost or a payment stays unresolved, ask the owner to reconcile the gateway and store records. Preserve the installation and its data.

### Recover on another till

Use **More → Payments** on an approved device. Cashiers see their own payments. The owner can check every till. Match the invoice reference, amount, time and cash portion. Keep any cash separate. The screen checks every 30 seconds in the foreground. Tap **Check payments now** for an immediate check. This never submits a new payment.

| What you see | What to do |
| --- | --- |
| Unknown or waiting | Keep the order open. A lost connection or an expired price has no bearing on whether the customer paid. |
| Payment submitted | Keep the goods at the counter. Only the original till can retry sending its saved payment. |
| Signed receipt found | Wait for network and store confirmation. If the delay continues, ask the owner to check the original invoice and broadcaster. |
| Paid | Open the receipt. Check the cash and BSV split before serving. On the original till, **Check shared store** picks up the result. |
| Expired and unpaid | The owner can choose **Review unpaid order**. Confirm that the customer did not pay. Return the recorded cash once, enter a reason and confirm. The store checks the gateway again before restoring stock. If uncertain, stop and investigate. |

If the connection drops after returning cash, check the existing order with the owner before doing anything else. Never return the same cash twice. A different cashier can continue on their own till while the original cashier’s order stays open.

To practise both outcomes, open **More → Payments → Practise payment recovery** in the demo café. The practice order has its own drawer and stock.

### Hand over the drawer

Finish or hold the basket, sync saved cash sales and resolve pending payments. Go to **More → Shift → Shift summary**. Check cash sales after change, the BSV portion of split payments and any cash moved in or out. For a €10.80 split paid with €2.80 cash and €8 in BSV, only €2.80 goes into the drawer.

**Share shift summary** opens the system share sheet. Check the recipient before sharing staff names or drawer notes. After closing, unlock the till and open **Previous shifts** to see the saved count and difference. The owner can also inspect other open shifts.

### Receipts and the day’s takings

- Choose **Receipt options → Print or save PDF** for a digital copy, the system print dialog or an 80 mm layout. Receipt printers need a compatible installed print service. Test margins on the actual printer.
- In **Reports**, select a period or enter a custom date range. Review the preceding period, busy hours, average items, cashier totals, discounts, cancellations, rewards, product sales and estimated stock cover. The number of receipts that earned points is local to this till. Days of stock are an estimate based on sales during the selected period.

<table>
<tr>
<td width="25%"><img src="images/cash.png" alt="Quick cash amounts with change calculated for a €10 note."></td>
<td width="25%"><img src="images/today.png" alt="Today's total, drawer amount and payment breakdown."></td>
<td width="25%"><img src="images/count.png" alt="The shift count is 80 cents short and the till suggests counting again."></td>
<td width="25%"><img src="images/sales.png" alt="Searchable sales history with the items, tender and total for each receipt."></td>
</tr>
<tr><th>Cash and change</th><th>Today</th><th>Count the drawer</th><th>Find a receipt</th></tr>
</table>

- **Receipt options → Receipt QR** shows a code for a paid order. In **Sales**, scan the code or paste the last line of a shared receipt into **Find receipt**. The code only finds an order the operator can already see in this shop. It cannot authorise a payment or refund.
- **Filter sales** by payment status, tender, split payments or refund requests. Search by product, GTIN, serial, amount, payment method, order number, invoice or transaction ID.
- For a live BSV sale, open **Payment details → Check BSV status** to see whether the network has seen or mined the transaction. This leaves the original receipt unchanged.
- Tap **Request a refund** on a paid receipt, enter the amount and reason, then tap **Save refund request**. This tells the owner and leaves the customer’s money untouched. Pending, approved and resolved requests count against the available amount across tills. Declining a request releases it. The original sale and totals stay intact.
- When an item actually comes back, the owner can open an approved or resolved request and choose **Record returned items**. Check the original receipt, enter the quantity and choose **Keep out** for damaged goods or **Restock** for items ready to sell. Save each line separately. Archived, tracked, dated and recalled goods stay out for inspection. A return updates inventory only. Record any financial settlement outside Merchant Tools.
- **Reports** groups sales by period and tax rate. Open **Sales breakdown** for tax, tips and totals, or **Export files** to download the records. **Accounts** shows the journal. **Money** shows accepted BSV at the original sale rates. Check the merchant wallet for current holdings and confirmation status.
- **Requests** shows past requests. Owners can open **New withdrawal request** to record one. Owners can approve, decline or resolve a request with a review note. No request sends money. The [staff payout proposal](design/staff-payouts.md) explains the deferred workflow.

### Invoices, credits and closing the books

**Before the first sale**, open **More → Settings → Business and tax details**. Add the legal name and address needed for invoices. Set your registration, jurisdiction and reporting code if needed. A product’s code labels its tax treatment. Set the numeric rate separately. Choose whether a voluntary extra is a staff tip or business revenue with tax included. Confirm the shop time zone before saving.

**For a customer invoice**, the owner can open a paid receipt and choose **Create a customer invoice**. Check the buyer details before issuing. An invoice can be saved as a PDF and reprinted with its original number. It records an existing sale and never collects a second payment.

**For a refund**, review the request under **More → Requests**. After approval, choose **Record a credit** only when a price reduction or refund is confirmed. Choose the original line or spread the amount across the remaining lines. Review the tax adjustment and enter a unique reference. Choose **This drawer** only for cash already paid from the owner's open drawer. Skip the separate cash withdrawal so the refund is counted once. Use **External** for amounts settled elsewhere. Save the credit note PDF. Record returned goods separately.

**For the end of a period**, sync every till and close each shift. Open **More → Accounts**. Check the period, counts, credits and outstanding requests. Review the account codes, save the journal and archive securely, then close through the last completed day. A close covers all earlier days and cannot be undone in the app. **Money** lets you compare recorded amounts with your wallet statement and log conversions completed elsewhere.

See [the accounting guide](accounting.md) for a worked example, file formats and local requirements to check before trading.

## Loyalty

<table>
<tr>
<td width="36%"><img src="images/rewards.png" alt="A Roast Rewards card with two of ten points earned."></td>
<td valign="top">

### Try a practice reward

Use the **Merchant Tools mobile app** for this exercise. You can [see a sample sale in screenshots](#your-first-sale) before installing anything. To run it yourself, [clone the starter and install its dependencies](../README.md#quick-start), then [build the iOS or Android app](../README.md#run-the-mobile-app). The café works offline. You won’t need an account, wallet, payment gateway or money.

1. Choose **Open demo café**. In the default café, €5 earns one point and ten points earn a cappuccino. For a single sale that earns all ten, choose **Keypad**, tap **5 → 0 → 00**, check that the amount is **€50.00** and tap **Add amount**.
2. Tap **Checkout** on a phone or **Review order** on a tablet. Check the €50.00 total. Choose **BSV → Request €50.00 in BSV → Finish practice payment**.
3. On the paid receipt, tap **+10 points → Create card and add points**. Check for **10 / 10 points**. Tap **Give free Cappuccino**. The till records a free item, reduces stock by one and leaves **0 / 10 points**.
4. To earn more on the same card, complete another practice sale of at least €5. On its receipt, tap the point count, select your practice card and tap **Add points**.

Practice cards stay on this device. The demo skips the customer wallet, QR exchange and on-chain update. To try those steps, use [a testnet shop and two devices](#test-with-a-wallet-and-a-till).

### Explore the loyalty counter

[See the tablet layout](images/loyalty-counter.png)

Choose **Open demo café → More → Loyalty → Try a sample loyalty card**. The sample starts with 15 points in a fresh café. Choose **Give free Croissant** to spend all 15, or **Give free Cappuccino** to spend 10 and keep five. Open **History** to check the balance. **Done** closes that customer’s card. The sample keeps its balance between visits. Use fictional information in practice. To practise scanning, open a qualifying demo receipt, tap its points amount and choose **Try a wallet identity QR**. Use a test identifier. Scan it again in Loyalty to see the balance. Practice never contacts the wallet or issues a live card.

- **Earn** opens Sales. Select a paid receipt from this till and open **Loyalty card**. The receipt determines the award. A cashier cannot type an arbitrary credit.
- **Redeem** opens the scanner. Show the customer the options, stock and cost. The customer picks one item and confirms it in their wallet. Only serve it when the till confirms the free receipt.
- **Voucher** accepts a product code. Scan the voucher, switch cameras or tap **Enter code manually**. In the card view, **Vouchers** shows vouchers linked to that card.
- **History** shows each recorded change with the resulting balance. The issuing till records times locally. Another till can reconstruct balance changes from the public card, without private shop details or original timestamps.

### Choose a card finish

As the owner, open **More → Loyalty → Edit programme → Card colour**. Pick [Black, Forest, Plum, Oxblood or Bronze](images/card-colours.png). The preview updates as you choose. Tap **Save programme** to apply it.

Black is the default, including for shops that previously used Blue. New cards carry the colour and a subtle metallic finish in the SVG that compatible wallets display. Changing the colour updates the till preview and future point updates. It cannot repaint a collectible already delivered to a wallet. Existing points remain valid.

### Set up more rewards

In **Edit programme**, add a free product and choose **Add another reward**. Set a cost in whole points for each of up to 20 distinct products. Saving puts the lowest cost first. Set **Qualifying spend** to 5 and **Points per full amount** to 2 for double points per complete €5. A €12 receipt before tips earns four. Restore the rate to 1 after the promotion. The current rate applies when adding points, including to older receipts that haven’t earned points yet. Keep stock available, enable a no-cost option in required groups and avoid products that need a serial number. Removing a reward changes what future claims can buy. It leaves balances intact. The wallet’s list updates with the next on-chain balance update. The till checks current terms and stock.

### Give someone a voucher

As owner, choose **Voucher → Issue a product voucher** for a general code. For a specific card, open the card first and choose **Vouchers → Issue a product voucher**. Pick a product and a lifetime of 1–365 days. Show the QR or share the code privately before closing it. The shop only saves its fingerprint. If you lose the code, cancel the unused voucher and issue a replacement.

The code entitles its bearer to one product. A linked voucher also requires the matching card reference at the till. Keep the code secret. The reference alone is public and the voucher does not use a wallet signature. Check the preview and tap **Redeem voucher** once. If a connection drops, sync and check the voucher status and receipt in Sales before handing anything over. There is no cash value, prepaid balance or BSV payout.

### Profile and newsletter

Ask the customer before collecting details. On the issuing till, choose **Profile** or **Newsletter** and **Open private profile**. The customer taps **Scan profile QR** in the wallet, compares the six characters and approves profile access. Scan their confirmation. Each visit closes after three minutes at most. Changing tabs closes the form. Tap **Done** before serving the next customer.

The name, birth date, address, phone and email are optional. Email is required for newsletter opt-in. The customer can turn email offers off and save their preference. To replace a saved email, remove the profile and start again. Deleting the profile leaves the card balance unchanged. The preference is recorded locally. There is no automatic email delivery.

A live profile is encrypted for the issuing operator and stored on the issuing device. The device backup includes that encrypted record. The demo uses local practice data. Delete the profile before giving away the card if the previous holder wants it removed. A new holder starts without the previous holder’s contact details or consent. Public balance changes and reward names remain visible. Card statistics cover activity recorded by this version of the till.

### Test with a wallet and a till

Use a phone or tablet for the till and a second device for the customer wallet. The publicly hosted [example card page](https://expo-merchant-tools.vercel.app/card.html) is a wallet interface. It cannot issue a card on its own or connect to a practice sale.

1. **Prepare a test shop.** [Set up the store and gateway](#set-up-a-shop) using a test database, an existing testnet merchant gateway and a testnet build of Merchant Tools. [Host the store and card page together over HTTPS](../README.md#deploy-on-vercel). Open a shift on the owner till or an approved cashier till.
2. **Configure a quick test.** Add a stocked reward product. In **More → Loyalty → Edit programme**, choose the product, set a threshold of 5 in your shop currency and a goal of 2. Save the programme. [Fund the issuing till](#issue-earn-and-redeem) with a small amount of testnet BSV for the card and network fees.
3. **Show the wallet identity.** Open **Your Identifier** in BSV Browser or the identity QR in BSV Desktop. Use a testnet wallet. The till can also read a QR containing the 66-character compressed public identity key.
4. **Issue and earn.** Record a test cash sale of 5 before tips. Tap **+1 point → Scan wallet identity or card**, scan the wallet and choose **Create card and add points**. Record another sale of 5 and scan the same wallet. Tap **Add points**. Check that the card now has two points.
5. **Redeem once.** Follow [Start a reward](#issue-earn-and-redeem). Check that the wallet shows the selected item, two points and the same six characters as the till. After the till confirms, check for zero points in the wallet and one free item in Sales.

<a id="ten-stamps-for-a-cappuccino"></a>

### Ten points for a cappuccino

The café gives one point for every complete €5 on a paid receipt. Discounts reduce the qualifying spend, tax counts and tips do not. €10.80 earns two points. The extra €0.80 does not carry over.

For a new shop, add a product in **Stock** first. In **More → Loyalty → Edit programme**, choose a name, colour, spend threshold, point goal (2–99,999) and free product. Tap **Save programme**. Keep the reward in stock.

Points earn a product and have no cash redemption value. A customer can collect points without signing each update. Redeeming a reward requires proof that the customer still holds the card.

</td>
</tr>
</table>

<a id="issue-stamp-and-redeem"></a>

### Issue, earn and redeem

1. **Fund a till.** Each approved device has an independent loyalty wallet. Tap **Loyalty wallet setup → Show funding address** and send a small dedicated output from the merchant wallet. Enter the transaction ID followed by a dot and the output index (for example, `<txid>.0` for the first output). Tap **Use funding output**. Account for existing change before replacing a funding output.
2. **Join.** On a paid receipt, tap the points amount, then **Scan wallet identity or card**. Ask for the customer’s public wallet identity QR. Check the first and last characters with them. Tap **Create card and add points**. If the customer already has an older or transferred card, scan its card QR instead to keep earning on that card.
3. **Earn.** Scan the same identity from **Loyalty card** in the basket. Choose **Add points automatically after payment** or **Use this card for this sale** to confirm from the receipt. You can also scan directly from the receipt and choose **Add points**. Each qualifying receipt counts once. Tips are excluded.
4. **Start a reward.** Under **More → Loyalty**, scan the same identity to check the balance. When there are enough points and the item is available, tap **Start reward** beside its name. Leave the QR on screen. It lasts three minutes.
5. **Compare the screens.** The customer opens the till QR in the same BRC-100 wallet, or uses **Scan a reward code** on the shop’s card page. Check the free item, point cost and six characters on both screens. If anything differs, cancel the request.
6. **Approve and collect.** The customer taps **Use 10 points** (or the configured cost) and approves a one-time message in their wallet. Choose **Scan customer confirmation** and scan their new QR. Wait for **Serve one free…** before handing over the item. A customer QR alone does not mean the points have been used.

**If the identity QR doesn’t scan**, use **Enter the wallet code by hand → Check wallet** with the public identity key. Collectibles is optional for new identity-linked cards. If delivery fails, the customer can still earn and approve rewards with their wallet. Scan the identity on the original till and choose **Retry Collectibles delivery** to resend the same card.

**If the customer can’t scan**, open **Customer can’t scan? → Share reward link**. Share it directly with that customer. They can paste it under **Use a till link** in their wallet. The six characters are only for comparison. If a browser opened the link, the customer can choose **Copy link for my wallet**. Reloading the page clears the request.

**If the code expires before approval**, choose **Get a new code**. If the till has already scanned the confirmation, check its status first. For a saved card update, choose **Retry saved update**. If points were used but the sale still needs recording, choose **Record free product**. Never start a second redemption to recover the first one.

**Check a card anywhere.** Scan the current holder’s card QR on another approved till to read the public history. On the holder page, paste a complete `mt-card` code to check points without connecting a wallet. The code reveals public transaction information. It cannot authorise redemption or verify a shop’s identity.

**Look after the till.** Use **Check fee balance** to see how many updates the tracked output can cover at the spending cap. **Find deposit** works when there is one eligible deposit. Otherwise scan or enter the intended output. Use **Protect this till → Save encrypted backup** after each change. Save the file separately and choose **Verify saved backup** to compare it with this wallet and check its outputs without replacing anything. A changed wallet needs a new verified file. Use the most recent encrypted copy and follow the [replacement procedure](pilot-operations.md#replace-a-loyalty-till). A snapshot cannot recover newer changes. Only the original issuer or its recovered signer can update that card.

### Give a card to another customer

Finish any reward in progress. Ask the recipient to open the card page in their own wallet on the same network and share their **public wallet identity**. In BSV Desktop, open **Collectibles**, select the card and use **Send** with that identity. Verify the recipient and fee. An address-only transfer may leave the receiver without the instructions needed to sign for a reward.

The recipient accepts the card in Collectibles, refreshes the card page and checks the balance. All remaining points move with the card. Show the new card QR at the issuing till, compare the code and approve a fresh request in the recipient’s wallet. The previous holder’s proof cannot be reused after the transfer is visible to the till. The cashier waits for the free-item receipt before handing over the reward.

If the till cannot verify the transfer, keep the card with its new owner and retry after the network catches up. Ask the owner to check that both wallets and the till use the same network and that the configured broadcaster can see the transfer. Never send a duplicate card to force an update.

### Use a card at a different till

1. Open a shift on both approved devices. To award points, open the paid receipt on the selling device. To redeem, open Loyalty and start a reward. Scan the customer's current card QR.
2. Check the current balance. For a reward, the holder must approve the fresh challenge and show the signed response. The serving device generates a short-lived signed handoff QR.
3. On the device holding the issuer wallet, open Loyalty and scan the handoff. Compare the card and receipt or reward. Choose **Check access and approve update**. The store checks both operators and the source receipt. The issuer verifies the current loyalty output and holder proof before redemption.
4. Wait for the issuer to confirm delivery. For a reward, confirm the free product was recorded on the issuing shift. Tell the serving cashier to hand over one item. Do not ring it up again. If interrupted, retry the saved operation on the issuer before starting another request.

If the issuer is unavailable, the second device can read the card. Retain the receipt and resume when the issuer is available or restored from a verified backup. No private signing key travels between tills. In the issuing till's basket, **Add points automatically after payment** is an explicit choice for that sale only.

### How the card works

The mint creates two linked one-satoshi outputs. The customer holds a **transferable membership credential**. The issuing till controls the **points record**. Each update spends the previous points record and writes the new count on chain. This lets staff award points for a purchase without asking the customer to sign it.

Desktop displays the membership artwork. The holder page follows the chain for the latest balance. A compatible wallet-to-wallet transfer preserves the card's origin and key instructions. The new holder can prove control. A copy of the image cannot redeem a reward.

> [!WARNING]
> **Keep the issuing till.** Other approved tills can request an update. The original signer or a restored replacement must approve it. Losing the device or clearing its data can strand loyalty funds and prevent future updates. Each till limits loyalty spending to 1,500 sat per action and 15,000 sat per UTC day. Fund it sparingly. The mint uses two carrier satoshis plus a fee. Updates also incur fees.

The [holder page](../public/card.html) can be hosted statically. There is no separate loyalty server or authoritative points table. Chain lookups, broadcasting, wallet delivery and shared sale records still need connectivity. Card artwork and metadata are public. Keep personal information out of them.

## Questions people ask

<details>
<summary><strong>Can I practise on a device that also runs a shop?</strong></summary>

The café keeps its own data on that device. Its receipts, stock and points stay in the demo. Look for **Demo café** before practising. BSV is the only supported cryptocurrency. The café also offers a simulated card terminal. Live tills accept BSV and record cash.

</details>

<details>
<summary><strong>Why do the payment counts add up to more than the number of receipts?</strong></summary>

A split order has one receipt and appears under both methods. In the walkthrough, two receipts include cash and one includes BSV. There are still only two sales. Add the amounts in **How they paid** to check the day's total.

</details>

<details>
<summary><strong>Can a cashier discount or cancel a sale?</strong></summary>

An approved cashier can apply a discount or void an unpaid basket during an unlocked shift. The owner can review the activity in **More → Activity**. Resolve a pending submission first. For a paid sale, open the receipt and record a refund request instead.

</details>

<details>
<summary><strong>Can we keep selling if the connection drops?</strong></summary>

If the shift is already unlocked, the till can save up to 100 cash sales locally while offline. The till tries to sync when you reconnect at the counter or in the queue. Use **Sync cash sales** to retry. Check the oldest rejected order first. Compare the saved quantities with shared stock. Correct the cause and retry, or return the cash before logging the cancellation. If the reply is lost after that, the till retries the cancellation only. Until then the other tills, shared reports and drawer count exclude them. Recheck stock if another till has sold the same products. Keep the original till and [follow the recovery steps](pilot-operations.md#recover-a-shift) before switching staff. BSV, split payments, held orders, passport lines and free rewards need a connection.

</details>

<details>
<summary><strong>Does a paid receipt mean a BSV transaction has been mined?</strong></summary>

For a live BSV sale the till requires merchant acceptance and network visibility without a reported competing transaction. Mining happens separately. Check the transaction ID in **Payment details** against the merchant wallet when reconciling settlement.

</details>

<details>
<summary><strong>Can a customer give their card to a friend?</strong></summary>

A compatible transfer moves the membership credential and its rewards. The new holder must prove control when redeeming. The original issuing till still writes the points. Rehearse delivery and transfer with your customer's wallet on testnet before promising this at the counter.

</details>

### Words you will see

| Term | Meaning at the counter |
| --- | --- |
| Till | The phone or tablet taking orders. A shift links its sales to a staff member. |
| Float | Cash already in the drawer when the shift opens. It counts towards the drawer balance and stays out of sales. |
| Quote | A time-limited exchange rate used to convert the amount still due to BSV. |
| Satoshi or sat | One hundred-millionth of a BSV. Points and satoshis are separate units. |
| Invoice | The merchant's signed request for a specific payment. |
| Receipt | The record of a completed sale. For BSV it follows verification of the gateway's signed acceptance. |
