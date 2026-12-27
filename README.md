<div align="center">

<img src="assets/merchant-tools.png" width="84" height="84" alt="">

# Merchant Tools

### Take the order. Make change. Stamp the card.

<a href="docs/images/merchant-tools.mp4"><img src="docs/images/merchant-tools.gif" width="100%" alt="Watch Three drinks. One receipt. A cashier takes a café order, splits the bill and adds two loyalty stamps."></a>

**[Watch the one-minute film](docs/images/merchant-tools.mp4)** · [English captions](docs/images/merchant-tools.vtt) · [Try the café](#try-the-café) · [Tablet layout](#at-the-counter)

[![Expo 57](https://img.shields.io/badge/Expo-57-161619?style=flat-square&logo=expo)](package.json)
[![iOS and Android](https://img.shields.io/badge/iOS_%26_Android-Phones_%26_tablets-865300?style=flat-square)](app.config.js)
[![PostgreSQL 16](https://img.shields.io/badge/PostgreSQL-16-336791?style=flat-square&logo=postgresql&logoColor=white)](server/schema.sql)
[![BSV](https://img.shields.io/badge/BSV-1Sat_Ordinals-b45b06?style=flat-square)](#how-the-card-works)
[![QA record](https://img.shields.io/badge/QA-Test_record-18794e?style=flat-square)](TESTING.md)

**[Try the café](#try-the-café) · [Set up a shop](#set-up-a-shop) · [Staff guide](#staff-guide) · [Loyalty](#loyalty) · [Questions](#questions-people-ask) · [Developer guide](#developer-guide)**

</div>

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

Approve BSV in your own wallet, take a receipt and earn stamps towards a free item. At the demo café, ten stamps earn a cappuccino.

</td>
</tr>
</table>

> [!IMPORTANT]
> **Pilot build.** You can try the entire sample sale without a wallet, server or money. Live checkout requires an existing merchant gateway and a shared store. The [QA record](TESTING.md) separates simulator and protocol tests from the [physical-device checks still needed](#before-taking-real-payments). Refunds and withdrawals are requests only. Staff payouts are deferred.

## Try the café

**Open demo café** takes you straight to the counter at Caffeine Corner. The first shift opens automatically with an empty drawer, tax-inclusive euro prices and 12 products. All photos ship with the app. You can practise offline without creating an account.

Tap **Demo café** under the screen title or choose **More → Explore the demo**. Pick a task or simply start selling. The guide follows your basket through checkout. After a sale, **What else can I try?** opens links to receipts and reports. Try repeating the order, requesting a refund, changing a price or stamping a loyalty card.

<table>
<tr>
<td width="25%"><img src="docs/images/tasks.png" alt="The café guide offers a practice sale, menu editing and rewards."></td>
<td width="25%"><img src="docs/images/catalogue.png" alt="The product grid shows café photos, prices and quantities."></td>
<td width="25%"><img src="docs/images/compact.png" alt="The compact counter fits three products in a row on a phone."></td>
<td width="25%"><img src="docs/images/setup-shop.png" alt="Owner setup lists what the shop needs and offers a way back to the café."></td>
</tr>
<tr><th>Choose a task</th><th>Browse photos</th><th>Fit more items</th><th>Switch to work</th></tr>
</table>

**Ready for your own shop?** Open **Demo café → Set up my shop** or **Join as a cashier**. A paired device offers **Return to my till** and requires the usual unlock. Practice products, receipts, stock and cards stay in the café. New shops start empty. Reopening an existing shop keeps its data.

**Come back later.** Choose **Return to demo café** during setup or **Open demo café** on the welcome screen. Your unfinished basket and sales are saved on this device. If the last shift was closed, tap **Open shift**. To start over, tap **Demo café → Reset demo → Delete practice data**.

**Starting from source?** Use Node 22.13 or later in the 22.x line, npm and a native build environment. For iOS use Xcode and CocoaPods on macOS. For Android use JDK 17 and the Android SDK. The app uses native wallet modules that Expo Go does not include.

```sh
git clone https://github.com/vincemedia/expo-merchant-tools.git
cd expo-merchant-tools
npm ci
npx expo prebuild
```

Choose **one** target. Replace the identifier with your dedicated simulator or emulator and use an available Metro port.

```sh
npx expo run:ios --device "<simulator UDID>" --port 8197
# Or
npx expo run:android --device "<emulator serial>" --port 8197
```

### Your first sale

[Watch the silent walkthrough](docs/images/cafe-shift.mp4) or follow the steps below. The [portrait film](video/README.md) follows the same three-drink order and shows what changes in the drawer.

New to the till? Tap **?** on the counter, in the basket or at checkout for a short guide. You can close it without losing the order. The demo uses pretend money. At work, wait for **Paid** on your till before handing over the order. If a payment takes longer than expected, keep the order open and ask the owner for help. Never ask the customer to pay twice.

A customer orders **two cappuccinos and a flat white**. They have €2.80 in change and want to pay the rest with BSV.

| Step | What to tap | What to check |
| --- | --- | --- |
| 1 | **Cappuccino** twice, **Flat white** once | Three items. Two at €3.50 plus one at €3.80 makes **€10.80**. |
| 2 | **View basket** on a phone, then **Review order** | Tax is already included. The tablet keeps the basket alongside the catalogue. |
| 3 | **Split with cash**, enter `2.80`, then **Done** | **€8.00** remains in BSV. The smaller number uses the café's example exchange rate. |
| 4 | **Request BSV → Finish practice payment** | **Paid · Cash + BSV**. This demo never asks a customer to send funds. |
| 5 | **Loyalty card → Create card and add stamps** | The card shows **2 / 10 stamps**. Both parts of the sale count. |

<table>
<tr>
<td width="25%"><img src="docs/images/catalogue.png" alt="Two cappuccinos and one flat white selected in the catalogue."></td>
<td width="25%"><img src="docs/images/checkout.png" alt="Payment choices with BSV selected."></td>
<td width="25%"><img src="docs/images/split.png" alt="Practice payment for €8 in BSV and €2.80 in cash."></td>
<td width="25%"><img src="docs/images/receipt.png" alt="A paid €10.80 split receipt with sharing and loyalty actions."></td>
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

Start with [local PostgreSQL](#run-the-shared-service-locally) or [deploy the store on Vercel](#deploy-on-vercel). Use the merchant gateway's compressed public identity key for `MERCHANT_ID`. Have both HTTPS addresses ready. Staff enter the store's base address, without `/api/store`.

### 2. Set up the owner

Choose **Set up my shop** on the owner's trusted device. Check the requirements and choose **Sign in as the shop owner**. Restore the wallet identity registered with the gateway. Enter the HTTPS store and gateway addresses and tap **Check shop connection**. If the owner already has a shop, check its name and tap **Open existing shop**. The app preserves the catalogue, staff and tax settings, even if another device finished setup in the meantime.

For a new shop, enter the shop name and tax rate. Choose **EUR**, **GBP**, **USD**, **CAD**, **AUD** or **CHF**. Select **Tax included** or **Add tax**, then **Save shop**. The currency locks after setup.

Open a shift and choose **More → Stock → Add product**. Enter the name, price and stock count, then **Save product**. If the owner also takes BSV payments, tap **Enable BSV on this owner till** at checkout or in **More → Team**. The app checks approval with the gateway. Cash checkout works without an exchange rate.

### 3. Pair a cashier

| Owner's device | Cashier's device |
| --- | --- |
| Open **More → Team → New cashier invitation**. | Choose **Join as a cashier → Create cashier wallet**. Keep the recovery words private. |
| Show the invitation QR while its countdown is running. | Enter your name, scan the invitation and compare the two addresses with the owner. Tap **Request access**. Older codes may need a shop address. |
| Refresh Team. Compare the till ID on both screens and verify the cashier before tapping **Approve**. | Unlock the till, enter the starting cash in the drawer and open a shift. |

Use one identity per cashier device. Do not copy the owner's wallet onto a till. An invitation alone does not grant access. Revoke a departing cashier in Team and account for any separate loyalty funds left on their device.

### 4. Rehearse a shift

Practise a cash sale, BSV acceptance, an interrupted payment and a drawer count on testnet. Compare the same receipt and stock count on the owner and cashier devices. Work through [the pilot checklist](#before-taking-real-payments) before switching networks.

## Staff guide

<table>
<tr>
<td width="25%"><img src="docs/images/setup.png" alt="Practise a sale, join as a cashier or set up a shop."></td>
<td width="25%"><img src="docs/images/more.png" alt="More groups the owner's tools by task."></td>
<td width="25%"><img src="docs/images/stock.png" alt="Stock counts and prices for each café product."></td>
<td width="25%"><img src="docs/images/guide.png" alt="Three steps to take a payment and two common questions."></td>
</tr>
<tr><th>Set up a till</th><th>More</th><th>Stock</th><th>Sale guide</th></tr>
</table>

**Before opening**, check the float in **More → Shift**. Each device can follow the system theme or choose **Light** or **Dark** in **More → Settings → Appearance**.

**Find a tool** in **More** by typing what you need. Try `drawer` for **Shift** or `refund` for **Requests**. Cashiers see only the tools they can use.

### Set up the catalogue

In **More → Stock**, open a product and expand **Photo, extras and product details**. Choose **Camera** or **Photos** and keep the product near the centre of the frame. The wide tile and compact thumbnail show different crops. You can also pin a favourite or set an item-specific tax rate. Set a size or milk choice as an optional extra with an additional price. Extras can be combined. If two sizes are mutually exclusive or carry separate stock, create two products.

To take a product off the counter, open **Stock**, choose the product, tap **Archive product** and **Save product**. Resolve held orders and pending payments for that item first. If it’s the loyalty reward, choose another reward. The shop keeps the barcode, inventory and receipt history. To bring it back, choose **Archived products → Restore product** and save.

**Import CSV** previews up to 100 new products per file. Use a UTF-8 file up to 64 KB with these columns. Use the shop currency and whole stock counts.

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
<td width="50%"><img src="docs/images/tablet.png" alt="The iPad photo catalogue beside a cappuccino and flat white totalling €7.30."></td>
<td width="50%"><img src="docs/images/tablet-payment.png" alt="A two-drink checkout in dark mode with the order summary beside the BSV payment controls."></td>
</tr>
<tr><th>Build the basket</th><th>Check the order while taking payment</th></tr>
</table>

On a tablet, the items and total stay beside the payment controls. On a phone, expand **Order summary** to check the items. Tap **Back** to edit the basket before requesting payment.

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
| Split a payment | **BSV → Split with cash**. Tap **Half** or enter the cash portion. Check both amounts above **Request BSV**. For an odd number of cents, the BSV portion gets the extra cent. |
| Finish the shift | **More → Shift**. Enter all the cash you counted, including starting cash. If the count is short or over, count again, explain the difference and save the actual count with **Close and lock**. |

<details>
<summary><strong>What if there’s nothing on the screen yet?</strong></summary>

<table>
<tr>
<td width="33%"><img src="docs/images/empty-sales.png" alt="The empty receipt printer in Sales with Start an order."></td>
<td width="33%"><img src="docs/images/empty-held.png" alt="A coffee cup marks the empty Held orders screen in dark mode."></td>
<td width="33%"><img src="docs/images/empty-search.png" alt="No items found with Show all items above the open keyboard."></td>
</tr>
<tr><th>Before the first sale</th><th>No orders on hold</th><th>No search results</th></tr>
</table>

**Start an order** opens the counter. If you already have items in the basket, **View basket** takes you back to them. **Show all items** clears the search and resets the category. If the shop hasn’t added any products yet, use **Keypad** to enter a price or ask the owner to open **Stock**.

[Watch all eleven illustrations in light and dark themes](docs/images/merchant-scenes.mp4). Each animation plays once. Turn on Reduce Motion in your device settings to keep the illustrations still.

</details>

### Serve a busy queue

- Scroll across the categories to find **Pinned**, **Recent** and **Popular**. Tap the grid icon beside them to switch between **Compact grid** and **Standard grid**.
- Type a barcode and press Enter to add a matching item. Swipe a basket line left to remove the whole line. If you swipe or tap **−** to remove the last unit, **Undo removal** stays available for six seconds or until the next basket edit.
- Use **Order notes** for takeaway instructions or a name. When kitchen tickets are enabled, a paid order goes to **More → Kitchen**. Tap **Mark ready** and then **Collected** when the order leaves the counter.
- At checkout, choose **Customer view** to show the order and let the customer choose a tip. The customer sees the amount for each percentage and can choose **No tip**. Return to the cashier to count cash or request BSV. **Show customer QR** displays a live signed request. **Show customer receipt** displays the final amount. These views share the till screen. Keep the device in staff hands.
- In **Shift → Cash in or out**, record a reason for float changes, cash removed or petty cash. This updates expected cash in the drawer and leaves sales unchanged.

### When a regular asks for the same order

<table>
<tr>
<td width="25%"><img src="docs/images/discount.png" alt="The cashier previews 10% off €7, bringing the basket to €6.30."></td>
<td width="25%"><img src="docs/images/repeat-receipt.png" alt="A paid €7.25 demo receipt includes a €0.95 tip."></td>
<td width="25%"><img src="docs/images/restock.png" alt="Cappuccino now costs €4. Adding five brings stock from two to seven."></td>
<td width="25%"><img src="docs/images/repeat-order.png" alt="Repeat order shows two cappuccinos at the new price, totalling €8."></td>
</tr>
<tr><th>Preview a discount</th><th>Original receipt</th><th>Restock</th><th>Repeat at today’s price</th></tr>
</table>

Percentage shortcuts set a fixed amount when you tap **Apply**. Apply the discount first so the tip uses the discounted price. For two €3.50 drinks, a 10% discount brings the total to €6.30. A 15% tip adds €0.95 for a total of €7.25. If you change the quantities, tap the percentage again to recalculate.

On the next visit, the drinks cost €4 each. **Repeat order** checks availability and shows the new €8 total before adding anything to the basket. The original receipt stays at €7.25. Only catalogue items and quantities carry over. Enter any new discount or tip before payment. Start a fresh order for custom amounts or passport labels so you can enter the correct amount or scan the new unit.

### Check a product passport

1. In **More → Stock**, save the product’s barcode or paste its GS1 Digital Link into **Barcode**. Stock keeps the model number (GTIN).
2. Scan a label at the counter, or paste its link into search and tap **Review product link**. For a practice sale, save barcode `09522156492290` on a new product and enter `01/09522156492290/21/792B7797E3D8` in search.
3. Check the name and price. If there’s a serial on the item, type it exactly as printed. A mismatch blocks **Add labelled item**. Scan each serialised unit separately. For products marked **Serial number → Required**, a regular catalogue tap prompts for the label. A recall blocks the sale.

The till checks the GTIN check digit and the catalogue match locally. Anyone can copy a label. For evidence about the product, tap **Check history with BSV**. This sends the product link, including any serial, to the external verifier. You can reopen it from **Payment details** later. See [supported labels and verifier comparison](docs/design/passports-and-pos.md).

**Check evidence here → Get report** requests a fresh report from `dpp.bsvb.net` using the canonical GS1 identifier and any serial. Compare the subject, signature, issuer, history, inclusion and credential checks separately. Review failed checks with the owner. An unavailable or unknown result leaves the question open. Batch, manufacturing, expiry and recall information comes from your catalogue. None of these checks proves that the physical item is genuine.

### Accept BSV

1. Check the total in the shop currency. The smaller number shows how much Bitcoin SV (BSV) the customer will pay. Tap **Exchange rate** to check the price and source. If time runs out, tap **Get a new rate**.
2. Tap **Request BSV**. The customer scans the signed invoice and approves the purchase in a compatible wallet. **Time left to pay** uses whichever expires first, the quote or the invoice.
3. Tap **Scan customer payment**. Scan the returned code, keeping the camera steady if the code is animated.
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

Owners can open **More → Payments** to check an accepted transaction or recover a signed receipt. This uses the original invoice and never initiates a second charge. An unresolved transaction stays open for investigation.

### Hand over the drawer

Finish or hold the basket, sync saved cash sales and resolve pending payments. Go to **More → Shift → Shift summary**. Check cash sales after change, the BSV portion of split payments and any cash moved in or out. For a €10.80 split paid with €2.80 cash and €8 in BSV, only €2.80 goes into the drawer.

**Share shift summary** opens the system share sheet. Check the recipient before sharing staff names or drawer notes. After closing, unlock the till and open **Previous shifts** to see the saved count and difference. The owner can also inspect other open shifts.

### Receipts and the day’s takings

- Choose **Print or save PDF** for a digital copy, the system print dialog or an 80 mm layout. Receipt printers need a compatible installed print service. Test margins on the actual printer.
- In **Reports**, select a period or enter a custom date range. Review the preceding period, busy hours, average items, cashier totals, discounts, cancellations, rewards, product sales and estimated stock cover. The stamped-receipt count is local to this till. Days of stock are an estimate based on sales during the selected period.

<table>
<tr>
<td width="25%"><img src="docs/images/cash.png" alt="Quick cash amounts with change calculated for a €10 note."></td>
<td width="25%"><img src="docs/images/today.png" alt="Today's total, drawer amount and payment breakdown."></td>
<td width="25%"><img src="docs/images/count.png" alt="The shift count is 80 cents short and the till suggests counting again."></td>
<td width="25%"><img src="docs/images/sales.png" alt="Searchable sales history with the items, tender and total for each receipt."></td>
</tr>
<tr><th>Cash and change</th><th>Today</th><th>Count the drawer</th><th>Find a receipt</th></tr>
</table>

- **Receipt QR** shows a code for a paid order. In **Sales**, scan the code or paste the last line of a shared receipt into **Find receipt**. The code only finds an order the operator can already see in this shop. It cannot authorise a payment or refund.
- **Filter sales** by payment status, tender, split payments or refund requests. Search by product, GTIN, serial, amount, payment method, order number, invoice or transaction ID.
- For a live BSV sale, open **Payment details → Check BSV status** to see whether the network has seen or mined the transaction. This leaves the original receipt unchanged.
- Tap **Request a refund** on a paid receipt, enter the amount and reason, then tap **Save refund request**. This tells the owner and leaves the customer’s money untouched. Pending, approved and resolved requests count against the available amount across tills. Declining a request releases it. The original sale and totals stay intact.
- When an item actually comes back, the owner can open an approved or resolved request and choose **Record returned items**. Check the original receipt, enter the quantity and choose **Keep out** for damaged goods or **Restock** for items ready to sell. Save each line separately. Archived, tracked, dated and recalled goods stay out for inspection. A return updates inventory only. Record any financial settlement outside Merchant Tools.
- **Reports** groups sales by period and tax rate. Open **Sales breakdown** for tax, tips and totals, or **Export files** to download the records. **Accounts** shows the journal. **BSV sales** shows accepted BSV at the original sale rates. Check the merchant wallet for current holdings and confirmation status.
- **Requests** shows past requests. Owners can open **New withdrawal request** to record one. Owners can approve, decline or resolve a request with a review note. No request sends money. The [staff payout proposal](docs/design/staff-payouts.md) explains the deferred workflow.

## Loyalty

<table>
<tr>
<td width="36%"><img src="docs/images/rewards.png" alt="A Roast Rewards card with two of ten stamps earned."></td>
<td valign="top">

### Ten stamps for a cappuccino

The café gives one stamp for every complete €5 on a paid receipt. Discounts reduce the qualifying spend, tax counts and tips do not. €10.80 earns two stamps. The extra €0.80 does not carry over.

For a new shop, add a product in **Stock** first. In **More → Loyalty → Edit programme**, choose a name, colour, spend threshold, stamp goal (2–30) and free product. Tap **Save programme**. Keep the reward in stock.

Stamps earn a product and have no cash redemption value. A customer can collect stamps without signing each update. Redeeming a reward requires proof that the customer still holds the card.

</td>
</tr>
</table>

### Issue, stamp and redeem

1. **Fund a till.** Each approved device has an independent loyalty wallet. Tap **Loyalty wallet setup → Show funding address** and send a small dedicated output from the merchant wallet. Enter the transaction ID followed by a dot and the output index (for example, `<txid>.0` for the first output). Tap **Use funding output**. Account for existing change before replacing a funding output.
2. **Issue.** The customer opens `/card.html` on your store origin in a compatible BRC-100 wallet and shows their identity QR. From the paid receipt choose **Loyalty card**, scan the identity and tap **Create card and add stamps**. The customer accepts the credential in Desktop Collectibles.
3. **Stamp.** At the issuing till, scan the card QR from the holder page and choose **Add stamps** on a new eligible receipt. Each receipt counts once.
4. **Redeem.** Select the card and choose **Give free** followed by the product name. The customer signs the short-lived challenge on the holder page. Scan the proof and wait for **Serve one free…** before handing over the item. If the sale record needs recovery after the chain update, retry **Record free product**.

**Check a card anywhere.** Scan the current holder’s card QR on another approved till to read the public history. On the holder page, paste a complete `mt-card` code to check stamps without connecting a wallet. The code reveals public transaction information. It cannot authorise redemption or verify a shop’s identity.

**Look after the till.** Use **Check fee balance** to see how many updates the tracked output can cover at the spending cap. **Find deposit** works when there is one eligible deposit. Otherwise scan or enter the intended output. Use **Protect this till** for an encrypted copy and follow the [replacement procedure](docs/pilot-operations.md#replace-a-loyalty-till). A snapshot cannot recover newer changes. Only the original issuer or its recovered signer can update that card.

### How the card works

The mint creates two linked one-satoshi outputs. The customer holds a **transferable membership credential**. The issuing till controls the **stamp record**. Each update spends the previous stamp record and writes the new count on chain. This lets staff stamp a purchase without asking the customer to sign it.

Desktop displays the membership artwork. The holder page follows the chain for the latest balance. A compatible wallet-to-wallet transfer preserves the card's origin and key instructions. The new holder can prove control. A copy of the image cannot redeem a reward.

> [!WARNING]
> **Keep the issuing till.** A second till can share the shop's orders but cannot update another device's cards. Losing the device or clearing its data can strand loyalty funds and prevent future updates. Each till limits loyalty spending to 1,500 sat per action and 15,000 sat per UTC day. Fund it sparingly. The mint uses two carrier satoshis plus a fee. Updates also incur fees.

The [holder page](public/card.html) can be hosted statically. There is no separate loyalty server or authoritative points table. Chain lookups, broadcasting, wallet delivery and shared sale records still need connectivity. Card artwork and metadata are public. Keep personal information out of them.

## Questions people ask

<details>
<summary><strong>Can I practise on a device that also runs a shop?</strong></summary>

The café keeps its own data on that device. Its receipts, stock and stamps stay in the demo. Look for **Demo café** before practising. BSV is the only supported cryptocurrency. The café also offers a simulated card terminal. Live tills accept BSV and record cash.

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

If the shift is already unlocked, the till can save up to 100 cash sales locally while offline. Tap **Sync cash sales** after reconnecting. Until then the other tills, shared reports and drawer count exclude them. Recheck stock if another till has sold the same products. Keep the original till and [follow the recovery steps](docs/pilot-operations.md#recover-a-shift) before switching staff. BSV, split payments, held orders, passport lines and free rewards need a connection.

</details>

<details>
<summary><strong>Does a paid receipt mean a BSV transaction has been mined?</strong></summary>

For a live BSV sale the till requires merchant acceptance and network visibility without a reported competing transaction. Mining happens separately. Check the transaction ID in **Payment details** against the merchant wallet when reconciling settlement.

</details>

<details>
<summary><strong>Can a customer give their card to a friend?</strong></summary>

A compatible transfer moves the membership credential and its rewards. The new holder must prove control when redeeming. The original issuing till still writes the stamps. Rehearse delivery and transfer with your customer's wallet on testnet before promising this at the counter.

</details>

### Words you will see

| Term | Meaning at the counter |
| --- | --- |
| Till | The phone or tablet taking orders. A shift links its sales to a staff member. |
| Float | Cash already in the drawer when the shift opens. It counts towards the drawer balance and stays out of sales. |
| Quote | A time-limited exchange rate used to convert the amount still due to BSV. |
| Satoshi or sat | One hundred-millionth of a BSV. Stamps and satoshis are separate units. |
| Invoice | The merchant's signed request for a specific payment. |
| Receipt | The record of a completed sale. For BSV it follows verification of the gateway's signed acceptance. |

## Developer guide

Merchant Tools builds on BitcoinSV Wallet. The Expo app handles the counter and staff identity. A PostgreSQL store shares shop data across devices. A separate merchant deployment handles incoming BSV. The customer can open the static card page in a compatible wallet.

| Start here | Responsibility |
| --- | --- |
| [App entry](app/index.tsx) · [till state](src/pos/useTill.ts) | Setup, navigation, shifts and local checkout recovery |
| [Counter](src/pos/Counter.tsx) · [checkout](src/pos/Payment.tsx) · [office](src/pos/Office.tsx) | Catalogue, keypad, payment, receipts and reporting |
| [Sale rules](src/pos/store.ts) · [cash calculations](src/pos/checkout.ts) | Stock, permissions, tax, totals, change and audit records |
| [Transport](src/pos/transport.ts) · [gateway](src/pos/gateway.ts) | Signed commands, invoices, payment frames and reconciliation |
| [Store service](server/service.ts) · [Drizzle client](server/db.ts) · [schema](server/schema.sql) | Shared state and database transactions |
| [Rewards](src/pos/rewards) · [holder client](holder/card.ts) | Card issuance, stamp updates, holder proof and redemption |
| [Vercel handler](api/store.js) · [standalone server](server/start.ts) | Two ways to host the same store API |

Read the [design and failure modes](docs/design/2026-12-27-merchant-tools-design.md) and [product decisions](docs/design/decisions.md) before changing payment or custody behaviour. For wallet dependency changes, see the [wallet integration and upgrade guide](docs/wallet.md).

### Run the shared service locally

Use a separate PostgreSQL 16 database per environment. This example binds a disposable database to loopback. Change the port if occupied. Keep credentials out of mobile builds. Server scripts read the process environment. Expo also reads its public environment variables from local env files.

```sh
docker run --rm -d --name merchant-tools-db -p 127.0.0.1:55439:5432 \
  -e POSTGRES_DB=merchant -e POSTGRES_PASSWORD=local_only postgres:16-alpine
export DATABASE_URL=postgres://postgres:local_only@127.0.0.1:55439/merchant
export BSV_NETWORK=testnet
# Wait until PostgreSQL accepts connections.
docker exec merchant-tools-db pg_isready -U postgres -d merchant
npm run db:migrate
npm run build:service
TEST_DATABASE_URL="$DATABASE_URL" npm run test:pos
TEST_DATABASE_URL="$DATABASE_URL" npm run test:bundle
```

For a live till connection, set `MERCHANT_ID` to the gateway merchant's compressed **public** key, then run `npm run store`. The process listens on port 3019 by default. Put it behind HTTPS and route the whole origin to it. `POST /api/store` accepts signed commands. A GET returns 405. The holder page is at `/card.html`. Use a reachable trusted HTTPS origin for mobile, since localhost on a phone points to the phone. Stop the disposable database with `docker stop merchant-tools-db` after testing.

#### Settings

| Name | Where | Meaning |
| --- | --- | --- |
| BSV_NETWORK | Mobile build and service | testnet by default, mainnet for the explicit pilot. Use separate deployments and databases. |
| DATABASE_URL | Service only | PostgreSQL connection. Use a pooled TLS URL for Vercel. |
| MERCHANT_ID | Service only | Public identity key of the authorised merchant, 66 hex characters. |
| BSV_BROADCASTER_URL | Service only | Optional HTTPS root of the BSV Broadcaster tracking gateway payments. Omit the trailing `/tx`. Defaults to the public instance for the chosen network. |
| SECOND_RATE_URL | Service only | Optional independent feed with the same format as RATE_URL. A second host is required and prices must agree within 2%. |
| STORE_METRICS | Service only | Set to 1 to log a request ID, HTTP status and processing time. |
| EAS_PROJECT_ID | Mobile build | Project UUID for the linked Merchant Tools project. |
| RATE_URL | Service only | Optional HTTPS CoinGecko simple-price compatible endpoint. Must return bitcoin-cash-sv, the lower-case currency price and last_updated_at in seconds. |
| PORT | Self-host | HTTP port, default 3019. |
| EXPO_PUBLIC_STORE_URL | Mobile build | Optional default store origin. Staff can enter this during setup. |
| EXPO_PUBLIC_BSV_BROADCASTER_URL | Mobile build | Optional HTTPS BSV Broadcaster root for loyalty fees, submission and status. |
| TEST_DATABASE_URL | Test process only | Disposable migrated PostgreSQL instance. Tests insert sample stores. |

Use the [environment template](.env.example). Never set a signing key, recovery phrase, database URL or credential in an EXPO_PUBLIC variable.

### Deploy on Vercel

For an existing shop, read the [backup, migration and rollback procedure](docs/pilot-operations.md#upgrade-a-shop) first. Use a direct database connection for migrations and a pooled connection at runtime.

When upgrading an existing shop, update the store service and all tills together. The stock editor sends the original product alongside the update so the service can detect conflicting changes. Older builds lack that check. No database migration is needed for this change.

1. Provision PostgreSQL. From a trusted release environment run `DATABASE_URL="$DIRECT_DATABASE_URL" npm run db:migrate` against the intended database. The schema is idempotent. Verify backup and restore before enrolling tills.
2. [Import this private repository on Vercel](https://vercel.com/new) with its root as the project directory. Choose **Other**, Node 22.x and `npm ci`. Keep the checked-in [Vercel settings](vercel.json). The build bundles the TypeScript service with esbuild, serves the static holder files from public and packages the Node handler at `/api/store`. Include development dependencies at build time.
3. Set DATABASE_URL, MERCHANT_ID, BSV_NETWORK and any rate override in the server environment. Use a nearby deployment region. Keep preview credentials and data isolated from production. The Drizzle client uses at most three connections per warm instance and disables prepared statements for transaction pooling.
4. Verify the GET refusal, holder page and [permission manifest](public/manifest.json) over HTTPS. Check that the signed store endpoint is reachable from a real till and has no authentication interstitial. Configure the mobile store URL, then use an existing gateway on the same network. The gateway is a separate long-running wallet service, outside the Vercel function.
5. The EAS development and preview profiles use testnet. The pilot profile selects mainnet. Link EAS to a new Merchant Tools project before cloud builds. Verify signing identities, on-device authentication and both sides of checkout before distributing a pilot build. Never point a test build at the live store.

After configuring the owner, check `HEAD /api/store` and run `npm run pilot:check` from the trusted release environment for an authorised mainnet deployment. Follow the [release gate](docs/pilot-operations.md#release-gate) before signing a build. Setting a build profile does not deploy or publish it.

### Verify a change

Start with the disposable database above. Run these commands from the repository root.

```sh
export TEST_DATABASE_URL="$DATABASE_URL"
npm run typecheck
npm test
npm run build:service
npm run test:bundle
npm audit
npx expo export --platform ios --platform android --output-dir qa/results/mobile --max-workers 2
```

Without `TEST_DATABASE_URL`, PostgreSQL tests are skipped and the bundled HTTP test cannot run. The [QA record](TESTING.md) explains how to replay the [café walkthrough](qa/split.yaml) with Maestro, recover an interrupted sale and run the gateway and Desktop fixtures.

### Troubleshooting

| Symptom | First check |
| --- | --- |
| Store responds with 405 in a browser | Expected for a GET to `/api/store`. Run the signed handler test above. A login page or redirect will prevent the till from connecting. |
| Phone cannot reach the local service | Use an HTTPS origin the phone can reach and trust. Check that the store address omits `/api/store`. |
| Holder page loads but stays blank | Build the service and verify that `/card.js` and `/card.css` load from the same origin. Open the page inside a compatible wallet. |
| BSV checkout is unavailable | Check till approval, the merchant identity and network on each service, the availability of a fresh quote for the shop currency and the broadcaster tracking the merchant gateway. |
| Stamps will not update | Verify the original issuing till, the funding output, the fee limit and chain service availability. Check any pending submission before retrying. |

## Trust model

**Who holds the funds?** Customers approve purchases in their wallets. The merchant gateway controls the receiving wallet. The shared store holds no payment keys. It controls stock, prices, permissions, quotes and reporting, so protect the database and the account deploying it. Refunds and withdrawals only create requests.

**When is BSV accepted?** The gateway verifies the BRC-29 output and transaction ancestry. The store checks the signed receipt against the reserved sale, then checks the exact transaction ID with BSV Broadcaster. It requires `SEEN_ON_NETWORK` or later and no reported competing transaction. A successful submission or `ACCEPTED_BY_NETWORK` alone leaves payment pending. This zero-confirmation policy trusts the gateway, broadcaster and network's first-seen behaviour. It does not cover miner collusion.

**Which services need to agree?** Use a gateway that broadcasts to the instance the store queries. Before funding a till or accepting a card transfer, verify the loyalty broadcaster can see those transactions too. A missing transaction on that instance leaves the operation pending. The app preserves the original transaction and never automatically collects a replacement payment.

**What can served code do?** The holder page requests grouped access to the wallet's collectibles basket. It requests no spending allowance or blanket signing permission. JavaScript served from that origin can exercise any permissions the customer has granted, including earlier grants. Protect hosting and build access. Revoke wallet permissions if the site is compromised.

**What if a till is lost?** The native app signs loyalty transactions using a separate per-till key stored in SecureStore. The fee limits are enforced locally. A compromised device could spend the funded balance. Revoking a cashier stops store access but cannot reclaim a key or move its existing cards. See the [security review and remaining checks](docs/security-review.md).

## Before taking real payments

- [ ] Use separate testnet and mainnet databases, endpoints and builds. Back up the store and practise restoring it.
- [ ] Pair two physical devices. Verify cashier approval, revocation, device authentication and a drawer handover.
- [ ] Pay a testnet invoice with the intended buyer wallet. Check QR scanning, merchant acceptance, broadcast, mining and the receipt in both tills.
- [ ] Interrupt checkout before and after acceptance. Verify one stock movement, one receipt and one drawer adjustment for a split sale.
- [ ] Fund an isolated testnet loyalty wallet. Test minting, delivery, transfer and redemption. Confirm the former holder cannot redeem and that a reused proof fails.
- [ ] Review the [remaining device checks](TESTING.md#required-before-real-funds) and agree on a recovery procedure for lost tills before distributing a pilot build.

## Licence

[Apache License 2.0](LICENSE) · [Notices](NOTICE)

[Back to the top](#merchant-tools)
