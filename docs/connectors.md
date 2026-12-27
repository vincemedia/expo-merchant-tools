# Connect your accounting API

## Connect an accounting system

[Export guide](accounting.md) · [Integration boundaries](accounting.md#choose-an-integration-boundary) · [Localisation checklist](accounting.md#adapting-a-fork-to-a-market) · [Upgrading an existing shop](accounting.md#upgrading-an-existing-shop)

### Match externally owned payments

When an external system owns the sale, [reconcile its payments](integrations.md#reconcile-a-business-day) against the original orders. Keep its revenue posting. For fiat settlement, [connect a read-only provider](commerce.md#match-settlement-proceeds) and run `npm run settlement:sync`. The [connector](../packages/accounting/settlement.ts) verifies the signed receipt and compares gross proceeds, fees and net. A payment can be accepted before a settlement record is available. The job never converts or withdraws funds.

### Start with a journal export

As the owner, select a reporting period and open **Reports → Export files**. Import `merchant-journal.csv` into a staging ledger. Join its `order` column to `id` in `merchant-sales.csv` for currency, tender and exchange-rate details. Use `merchant-tax.csv` for the breakdown by rate. Use `merchant-lines.csv` to match products and credits. Practice files have a `merchant-practice-` prefix. See the [journal and tax formatters](../src/pos/exports.ts) and [sales register](../src/pos/Office.tsx).

For the €10.80 demo sale, the journal should balance like this. All values below are **euro cents**.

| Journal account | Debit | Credit |
| --- | ---: | ---: |
| Cash | 280 | |
| BSV | 800 | |
| Revenue | | 991 |
| Tax | | 89 |
| **Total** | **1080** | **1080** |

Map roles to the merchant’s codes and names under **Accounts → Account mapping**. The journal adds a separate `Tips` credit when applicable. A cash and BSV split sale has tender `BSV` with a cash component. For cash-only sales, `cash` includes the money handed over, so subtract change before posting.

### Automate delivery

For file-based integrations run the [read-only export command](accounting.md#run-an-export) against a configured database. To connect a proprietary API, supply one function that posts a balanced group. Use a worker with access to the intended shop database and its public merchant ID.

```ts
import { readBooks } from './server/books'
import { postingGroups } from './src/pos/exports'

type Posting = ReturnType<typeof postingGroups>[number]

export async function syncPeriod(
  from: string,
  to: string,
  upsert: (key: string, entry: Posting) => Promise<void>
) {
  const snapshot = await readBooks(from, to)
  for (const entry of postingGroups(snapshot)) {
    await upsert(entry.key, entry)
  }
}
```

- **Dates and units.** Both dates are inclusive in the shop time zone. Fiat amounts are integer hundredths and tax rates are basis points. The accounting job reads a consistent snapshot from PostgreSQL.
- **Retries.** Use the same key at the destination for each retry. A credit gets its own key and links back to the original order. Keep the receiving API credentials on the server.
- **Corrections.** An approved request and a stock return leave the journal unchanged. Owners can record a separate credit for a confirmed reduction. This creates a credit note and reverses the corresponding revenue and tax without sending BSV.

Test a split payment, cash with change, a mixed-tax discount, a duplicate delivery and a credit in a later period. Compare the imported journal totals to **Accounts**. The [accounting guide](accounting.md#reconcile-a-shift) walks through the numbers and the [Scrip comparison](accounting.md#comparison-with-the-scrip-prototype) explains the design choices.
