import { verification } from './verification'
import { client } from './db'
import { key } from '@bsv/expo-wallet-toolbox/core/pos/protocol'
import { broadcasterUrl } from '../src/pos/broadcaster'
import { check } from '../src/pos/store'

export async function ready() {
  const merchant = key(process.env.MERCHANT_ID || '')
  const main = process.env.BSV_NETWORK === 'mainnet'
  verification(main ? 'main' : 'test')
  // Read-only check. Detect a missing migration even before the first shop write.
  await client`SELECT s.data,i.txid,n.nonce,q.expires,a.revision,b.payload,c.position,d.owner,e.id,f.id,g.id,h.id,m.membership,p.proof,r.reason,r.timeline,r.checked,k.operator,x.previous,ml.trial,ml.review_scope,ml.review_ref,pa.digest
 FROM stores s,invoices i,nonces n,quotes q,shop_items a,shop_sales b,shop_staff c,shop_shifts d,shop_audit e,shop_tabs f,shop_requests g,shop_movements h,shop_books j,mt_payments k,mt_events l,mt_stamp_grants m,mt_presentations p,mt_checkouts r,mt_refunds t,mt_settlements u,mt_jobs v,mt_deliveries w,mt_requests x,mt_contributions y,mt_access z,mt_changes ch,mt_positions mp,mt_notes mn,mt_launch ml,mt_pairings pa LIMIT 0`
  const rows = await client`SELECT 1 FROM stores WHERE owner=${merchant} LIMIT 1`
  return { configured: !!rows.length }
}
export function checkPilot(webOnly = false) {
  check(process.env.BSV_NETWORK === 'mainnet', 'Set BSV_NETWORK=mainnet for this check.')
  if (webOnly) {
    const origin = new URL(process.env.CHECKOUT_ORIGIN || '')
    check(
      origin.protocol === 'https:' && origin.origin === process.env.CHECKOUT_ORIGIN,
      'Expected an HTTPS store origin.'
    )
    return
  }
  check(
    /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(process.env.EAS_PROJECT_ID || ''),
    'Missing EAS project ID.'
  )
  const store = new URL(process.env.EXPO_PUBLIC_STORE_URL || '')
  check(store.protocol === 'https:' && store.href === store.origin + '/', 'Expected an HTTPS store origin.')
  check(
    broadcasterUrl('main', process.env.EXPO_PUBLIC_BSV_BROADCASTER_URL) ===
      broadcasterUrl('main', process.env.BSV_BROADCASTER_URL),
    'Use the same broadcaster for till and store.'
  )
}
