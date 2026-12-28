# Make it your shop

[Open the shop builder](https://merchant-tools-docs.vercel.app/customise.html). Try your own products and see a receipt without installing an app, making an account or spending money. You can do this without a developer. Taking live payments needs a configured store and a compatible app.

## Try it in four steps

1. **Start** with Café, Florist, Market or a blank shop. To use AI, describe your shop under **Start with AI**. Try the example below.
2. **Edit** the name, prices, categories, opening quantities and thank-you line. Choose the currency before checking prices. Changing currency keeps the numbers. Confirm your tax rate and whether tax is included. The samples use 0% for practice.
3. **Try a sale**. The first item is already in your basket. Tap + and − to change quantities. Check the tax and total, then **Finish practice sale**. Nothing is charged and practice ignores stock limits.
4. **Save**. Check the summary, tick the box and choose **Download my shop file**. Keep `merchant-tools-shop.json`. Choose **Reopen a saved shop** to edit it later. Refreshing or closing the tab clears unsaved work.

## What to say to AI

> My shop is Blooms. I sell bunches of tulips for £7.50, bouquets for £24 and greeting cards for £3.25. I have 8, 6 and 10 respectively. Use GBP. Use 0% included for practice. Thank customers for supporting a local grower.

Choose **Copy AI request**, paste into an AI chat you trust, then paste the whole reply back and tap **Review reply**. The builder writes the technical instructions for you. If copying is unavailable, expand **Read the request**. Some browsers with a ready [on-device model](https://developer.chrome.com/docs/ai/prompt-api) also offer **Draft with on-device AI**.

Check that two bunches and one card come to **£18.25**. The assistant may invent or misunderstand prices. Use **Change request** or correct them yourself. For a second pass choose **Ask AI to change it**.

> Add a small bouquet at £12 with four in stock. Keep every other product, price and quantity. Shorten the thank-you to five words.

Read **What changed** before accepting. A renamed product appears as a removal and an addition. Choose **Discard suggestion** to keep your current version or **Undo** immediately after accepting. AI edits to existing drafts cannot switch tax settings or currency. Set these yourself. The builder accepts up to 40 distinct products, one tax rate and one currency per draft. Use a separate product name for each size.

**Keep private information out.** The builder never sends a request to an external AI service itself. When you paste a request into another service, it receives the description and, for edits, the entire current draft including stock. Use made-up quantities if necessary. Leave out passwords, wallet information, customer records and confidential business data. Keep your downloaded file private.

## Take it to a phone or tablet

Ask whoever runs your store to provide a [compatible app and store](build-your-own.md). Save the file where you can find it in Files or Downloads. The file contains shop settings and products only.

1. As the owner setting up a **new standalone shop**, choose **Open a shop draft**, select the file and tap **Fill in my shop details**. Check the form before **Save shop**. Saving locks the currency. If the shop already exists, skip this step.
2. Go to **More → Stock → Import CSV or shop draft** and select the same file. Check the list, then choose **Add** with the product count. This writes real opening stock in the selected store. Rehearse on a training store first.
3. If you see a matching product name or different currency or tax, nothing is added. Reopen the draft and correct the mismatch. To change products you already sell, edit them in Stock. For a larger list or barcodes use [CSV](build-your-own.md).

Using an existing POS as the inventory record? Keep products there and [connect its orders](integrations.md). A shop draft does not connect a payment gateway, set up staff or activate live sales.

## Want a change beyond the catalogue?

After the practice sale, open **Want to change the design or how the till works?** Describe one task, such as “Make the three products I sell most often easier to tap with gloves on.” Choose **Copy feature request** and give it to a coding assistant working on a copy of the project. This request includes your description and leaves out the shop file.

Ask to see the change with sample data. Try it yourself on a small phone and tablet. Check that you can get back to the original screen and complete a sale at the same price. Have your maintainer review the change before releasing it. Follow the [release checks](release-criteria.md).
