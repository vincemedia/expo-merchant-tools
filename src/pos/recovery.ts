import { verify, type MerchantRequest, type Receipt, type Signed } from '@bsv/expo-wallet-toolbox/core/pos/protocol'
import { decodeSession } from '@bsv/expo-wallet-toolbox/core/localpay/session'
import { check, type Sale, type Store } from './store'

export type GatewaySale = {
  request: Signed<MerchantRequest>
  pending: boolean
  receipt?: Signed<Receipt> | null
}

export type Outcome =
  | { state: 'unknown' | 'pending' | 'unpaid' | 'recorded' | 'confirming' }
  | { state: 'open'; after: number }
  | { state: 'accepted'; receipt: Signed<Receipt> }

// The reference gateway serializes sales and settlement, persists frames before
// acceptance and rejects new frames after expiry. Its RPC clock window is 60s.
// A stale snapshot, local quote timeout, or missing row never proves nonpayment.
export async function inspectInvoice(
  rows: GatewaySale[],
  sale: Pick<Sale, 'invoice' | 'sats' | 'user'>,
  owner: string,
  network: 'main' | 'test',
  requestedAt: number
): Promise<Outcome> {
  const matches = rows.filter(r => r?.request?.payload?.invoice === sale.invoice)
  if (matches.length !== 1) return { state: 'unknown' }
  const row = matches[0]
  const inv = await verify(row.request, owner)
  const session = decodeSession(inv.session)
  check(
    inv.kind === 'payment' &&
      inv.chain === network &&
      inv.merchant === owner &&
      inv.cashier === sale.user &&
      inv.invoice === sale.invoice &&
      Number.isSafeInteger(inv.expires) &&
      inv.expires > 0 &&
      !session.asset &&
      session.network === network &&
      session.identityKey === owner &&
      session.amount === sale.sats,
    'Invoice mismatch. Check the original order.'
  )
  if (row.receipt != null) {
    const r = await verify(row.receipt, owner)
    check(
      r.status === 'accepted' && r.invoice === sale.invoice && r.amount === sale.sats && /^[a-f0-9]{64}$/.test(r.txid),
      'Receipt mismatch. Ask the owner to review.'
    )
    return { state: 'accepted', receipt: row.receipt }
  }
  if (row.pending === true) return { state: 'pending' }
  if (row.pending !== false) return { state: 'unknown' }
  const after = inv.expires + 90000
  return requestedAt >= after ? { state: 'unpaid' } : { state: 'open', after }
}

export function wasReleased(s: Store, sale: string, invoice?: string) {
  return (
    !!invoice &&
    (s.releases?.some(x => x.order === sale && x.invoice === invoice) ||
      s.audit.some(x => x.order === sale && x.released?.invoice === invoice))
  )
}

// One signed history read per pass. A malformed record must not strand every
// other cashier. Only an existing receipt may advance a sale here.
export async function recoverOutstanding(
  sales: Sale[],
  owner: string,
  network: 'main' | 'test',
  load: () => Promise<GatewaySale[]>,
  record: (sale: Sale, receipt: Signed<Receipt>) => Promise<void>
) {
  const open = sales.filter(x => x.tender === 'BSV' && !x.paid)
  const results: Record<string, Outcome> = {}
  if (!open.length) return results
  const started = Date.now()
  const rows = await load()
  for (const sale of open) {
    try {
      const result = await inspectInvoice(rows, sale, owner, network, started)
      if (result.state !== 'accepted') {
        results[sale.id] = result
        continue
      }
      results[sale.id] = { state: 'confirming' }
      await record(sale, result.receipt)
      results[sale.id] = { state: 'recorded' }
    } catch {
      results[sale.id] ??= { state: 'unknown' }
    }
  }
  return results
}
