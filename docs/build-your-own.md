# Build your own mobile POS

[Try your own shop](customisation.md) with a sample catalogue or an AI request. Check a practice receipt and bring your products into the app.

## Choose a till mode

| Mode | What staff do | Who owns the sale |
| --- | --- | --- |
| **Payment terminal** | Enter a final amount and collect BSV. | Your register owns products, tax, inventory, receipts and accounting. |
| **Integrated checkout** | Pick an order sent by your POS and collect the exact amount. | Your POS owns the sale. Merchant Tools returns verified payment evidence. |
| **Standalone POS** | Sell from a catalogue or keypad, handle cash, BSV and split tenders, manage shifts and issue receipts. | Merchant Tools tracks stock, taxes and the sales journal. |

Select the mode in setup, before opening a shift or under **More → Settings** with an empty basket. Try each mode in the demo café. Integrated demo checkout includes a practice order for 10.80. No live credentials are needed to explore.

<a href="images/merchant-tools.mp4"><img src="images/merchant-tools.gif" width="100%" alt="Three coffees, cash and Bitcoin SV on one receipt. Watch the Merchant Tools launch film."></a>

### Run the mobile app

Use Xcode and CocoaPods on macOS for iOS, or JDK 17 and the Android SDK for Android. The wallet uses native modules, so build a development app locally. Expo Go lacks these modules.

```sh
npx expo prebuild
# Choose one target. Replace the ID and use a free Metro port.
npx expo run:ios --device "<simulator UDID>" --port 8197
# or
npx expo run:android --device "<emulator serial>" --port 8197
```

Choose **Open demo café**. Add **Cappuccino** twice and **Flat white** once. At checkout choose **Split with cash**, enter **2.80** and choose **Request €8.00 in BSV → Finish practice payment**. Open **Reports → Export files** to inspect the sale. The [guided walkthrough](merchant-guide.md#your-first-sale) shows each screen.

Use **Demo café → Set up my shop** when your services are ready. A new shop starts empty. Practice products, receipts and loyalty cards stay on the device in the demo.

### Add My Shift

Install a new native build, open the till once, then find **Merchant Tools → My Shift** in the widget picker. Choose **Medium** on iPhone or iPad, or start at **4 × 2** on Android. On the iOS Lock Screen choose the rectangle. Android Lock Screen availability and size depend on the device and launcher.

Tap to return to the till. An active payment, saved cash or an unfinished order takes priority over a new sale. A locked till still requires the usual unlock. The widget cannot take a payment, issue a refund or approve an order.

- In **Shift → My Shift widget**, choose **Shortcut only**, **Payment count** (default) or **Count and total**. The setting is local to this operator and till. Lock Screen layouts omit counts and money.
- The total covers paid sales on the current shift before refunds. Split sales count once. Free items and unpaid orders are excluded. Offline cash appears after sync. Look for **Demo** or **Test** when practising.
- The timestamp is the last local snapshot. Opening the app refreshes the data. Locking the till clears the shared snapshot. After two hours the widget falls back to **Open till** on its next refresh. The OS can delay updates and cache the last image. Choose **Shortcut only** for shared displays.

For a fork, the [summary and action rules](../src/pos/shiftWidget.ts) feed the [native module and widget layouts](../modules/till-widget). The [Expo plugin](../plugins/withShiftWidget.js) creates the iOS extension at prebuild. Provision the app and its `.MyShift` extension with the same App Group, `group.<app bundle ID>.widgets`. If you change the URL scheme, update the widget URL in both native layouts, the [intent handler](../app/+native-intent.tsx) and [till listener](../src/pos/useShiftWidget.ts). Rebuild after native changes. The widget uses no backend credentials or background network polling.

## Customise the app

Start with shop settings when a change should vary by merchant. Owners can configure a logo, receipt footer, currency, tax treatment, product photos, prices, extras and rewards without editing source. [Shop setup](merchant-guide.md#set-up-a-shop) covers the owner and cashier flows.

To rebrand a fork, edit [the app icon](../assets/merchant-tools.svg). Keep the background opaque all the way to the edges and let the phone round the corners. The [icon generator](../scripts/icons.mjs) uses the named SVG layers and paths to build the iOS, Android, themed and web images. Run `npm run icons` with librsvg and ImageMagick 7 installed, commit the generated PNGs, then rebuild the native apps and web bundles. A shop’s own logo still takes precedence at checkout.

| Change | Files to start with |
| --- | --- |
| App name, icon, URL scheme and native identifiers | [Expo config](../app.config.js) and [EAS profiles](../eas.json). Use your own app IDs, signing credentials and EAS project. Regenerate native projects and rebuild after native configuration changes. |
| Colours, typography, controls and copy | [Theme](../src/pos/theme.ts), [shared components](../src/pos/ui.tsx), [merchant strings](../src/i18n/merchant.ts) and the screen containing the text. |
| Hosted checkout and payment button | [Wallet handoff](../holder/pay.ts), [checkout page](../public/pay.html), [button](../public/pay-button.js) and [hosted service](../server/hosted.ts). |
| Dashboard and developer playground | [Dashboard](../holder/dashboard.tsx), [playground](../holder/playground.tsx) and [shared web styles](../holder/commerce.css). Rebuild with `npm run build:holder`. |
| Demo products and their photos | Edit `menu` in [store.ts](../src/pos/store.ts) and match each ID and name in [productPhoto.ts](../src/pos/productPhoto.ts). Reset the demo to reload the seed. |
| Navigation, catalogue and payment flow | [App entry](../app/index.tsx), [counter](../src/pos/Counter.tsx), [payment](../src/pos/Payment.tsx) and [till state](../src/pos/useTill.ts). |
| Item choices, quantities and discounts | [Item editor](../src/pos/LineEditor.tsx), [basket edits](../src/pos/basketEdit.ts) and [pricing tests](../qa/basket-edit.test.ts). |
| Second customer screen | [Customer display adapter](../src/pos/customerDisplay.ts). Connect your own display driver to the same guest flow. |
| Pricing, discounts, permissions and stock | [Shared schemas and sale rules](../src/pos/store.ts), [checkout helpers](../src/pos/checkout.ts) and [domain tests](../qa/store.test.ts). |
| Printed receipts, reporting and exports | [Receipt data](../src/pos/receipts.ts), [printing](../src/pos/print.ts), [period and tax calculations](../src/pos/reports.ts) and [CSV generation](../src/pos/Office.tsx). |
| Loyalty issuance and customer proof | [Till rewards](../src/pos/rewards), [holder page](../holder/card.ts) and [wallet integration](wallet.md). Each issuing till needs a separately funded wallet for live card transactions. |

**Adding a field to a sale?** For example, to keep a purchase order number on reprints, add an optional validated field to the basket schema, set it in the order UI, and carry it into the receipt and export. Test an older sale without the field, an offline retry and a reprint. The store parses commands with Zod, so adding a property only in the UI can silently drop it.

### When Merchant Tools owns the basket

A line stores its charged unit price in minor currency units, including extras and any per-unit discount. `unitDiscount` records the reduction for reporting. Do not subtract it again. The separate basket discount is allocated across the reduced lines. Keep receipts and accounting totals in sync using the [shared sale rules](../src/pos/store.ts).

For a second screen, register `connectCustomerDisplay(render)` from your display integration at startup. Your renderer receives review, BSV request and completion frames only while customer view is open. Clear the display on `null`, enforce the request expiry on the display itself and call the returned disconnect function during teardown. The starter ships the on-device guest flow and this adapter. You supply the hardware driver or a secure connection to another screen.

### Import the catalogue

For a first trial, export products from the existing POS as UTF-8 CSV and choose **More → Stock → Import CSV or shop draft**. Keep the header and column order shown below. Prices are decimal amounts in the shop currency. Stock is a whole number. Keep barcodes as text to preserve leading zeroes.

```csv
name,category,price,stock,barcode
"Coffee, large",Drinks,4.50,20,7101
Oat cookie,Food,2.50,12,7102
```

The [importer](../src/pos/catalogue.ts) adds 1–100 new products per file, up to 64 KB in the app. It rejects duplicate barcodes. For repeated sync, keep a per-shop mapping between the vendor's product ID and `Item.id`. Send an `item` command with the last known product in `expected` when editing. On a conflict, reload and reconcile the change so a price update cannot overwrite a sale on another till.

For example, an owner can apply a price from a vendor feed through the existing [till](../src/pos/useTill.ts). Resolve the vendor SKU to the local product ID first. Here `price` is a decimal string such as `"4.75"` in the shop currency.

```ts
import type { Till } from './src/pos/useTill'
import { parseAmount } from './src/pos/store'

export async function updatePrice(till: Till, itemId: string, price: string) {
  const current = till.s.items.find(item => item.id === itemId)
  if (!current || current.archived) throw new Error('Review product mapping')
  const amount = parseAmount(price)
  if (current.price === amount) return
  await till.submit({
    type: 'item',
    expected: current,
    item: { ...current, price: amount }
  })
}
```

This example runs inside the app using the signed-in owner's permissions. Keep vendor credentials on your server. For unattended imports, design a dedicated authorisation path with limited permissions and an audit trail.

### Extend standalone checkout

Decide which system creates the order, decrements stock and posts revenue. If your POS already records the sale, send it the payment result and let it post revenue once. If Merchant Tools owns checkout, send the completed sale with its line items.

1. **Link the order.** In your adapter, persist the external order ID alongside the shop identity and checkout command ID. The checkout ID becomes `sale.id`. A later BSV acceptance has its own command ID and refers back to the original sale.
2. **Build the basket.** Resolve product IDs against the current catalogue. Validate prices, options and tax with [the shared rules](../src/pos/store.ts). Compare the total to the source order before collecting payment.
3. **Follow the payment state.** Cash completes on a successful store write. BSV checkout reserves stock while `paid` is false. An accepted payment completes the sale. Cancelling an unpaid reservation restores stock. Avoid a second stock deduction on acceptance.
4. **Recover safely.** Reuse the command ID when retrying the same operation, with a freshly signed request. Reconcile a timeout against the saved order before taking another payment. [Offline cash](../src/pos/offline.ts) can queue locally. Export it only after the store accepts it.

The [till client](../src/pos/transport.ts) signs requests to `POST /api/store`. It uses `mt.setup` for shop discovery and creation, `mt.store` for reads and commands, and `mt.quote` for exchange rates. The separate merchant gateway handles signed invoice and receipt operations at `/rpc`. Use the existing client and an authorised identity for these operations. The [service](../server/service.ts) checks the signer, merchant, network, timestamp, nonce and permissions. [Store records](../server/records.ts) and [revision merging](../src/pos/sync.ts) keep tills in sync. Direct database writes bypass these checks.
