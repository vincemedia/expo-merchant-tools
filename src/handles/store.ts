// Custom handles as store subscriptions: the App Store and Google Play sell
// them, monthly or yearly, one subscription per price tier (a handle's tier is
// its length: src/handles/rules.ts). The prices people see are the stores',
// in their own currency; the local table only says which tier a handle is in.
//
// Each paid handle has its own subscription, so a person can hold several
// (one per wallet). The stores allow one active subscription per product
// (Google Play) or per subscription group (App Store), so a handle is sold
// from a SLOT: a numbered copy of the products. The app buys from the first
// slot the store account doesn't hold yet (useHandleStore). Slot 1 is the
// original products; the others carry ".s<slot>" after the tier.
//
// The products, as they need setting up in the consoles
// (docs/paid-handles-store-setup.md):
//   App Store Connect: per slot, a subscription group ("Handles" for slot 1,
//     "Handles 2", "Handles 3") with 14 auto-renewable subscriptions,
//     org.bsvblockchain.wallet.handle.len<N>[.s<slot>].monthly and .yearly
//     for N = 1…7 (7 is "7 or more characters").
//   Play Console: per slot, 7 subscriptions,
//     org.bsvblockchain.wallet.handle.len<N>[.s<slot>], each with two base
//     plans, "monthly" and "yearly".
// A yearly plan costing ten months is set there, not computed here.
import { Platform } from 'react-native'
import { Hash, Utils } from '@bsv/sdk'
import { appT } from '../i18n'

export type Billing = 'monthly' | 'yearly'

/** The longest length with its own tier; longer handles share it. */
const TOP_TIER = 7

const BASE = 'org.bsvblockchain.wallet.handle'

/** A handle's price tier: its length, 1…7. */
export function tierFor(handle: string): number {
  return Math.min(Math.max(handle.length, 1), TOP_TIER)
}

/**
 * How many paid handles one store account can hold at once in a price tier
 * (on the App Store in all, as a group covers every tier). Raising it means
 * setting up one more slot's products in both consoles first.
 */
export const SLOTS = 3

/** The slots, 1…SLOTS. */
export const slotNumbers = (): number[] => Array.from({ length: SLOTS }, (_, i) => i + 1)

/** The store product to ask for in a slot, and (Google) the base plan within it. */
export function productFor(handle: string, billing: Billing, slot = 1): { sku: string; basePlan?: string } {
  const tier = `${BASE}.len${tierFor(handle)}${slot > 1 ? `.s${slot}` : ''}`
  return Platform.OS === 'ios' ? { sku: `${tier}.${billing}` } : { sku: tier, basePlan: billing }
}

/** Every SKU a handle's checkout asks the store about in one slot: both plans on iOS, the one product on Android. */
export function skusFor(handle: string, slot = 1): string[] {
  return Platform.OS === 'ios'
    ? [productFor(handle, 'monthly', slot).sku, productFor(handle, 'yearly', slot).sku]
    : [productFor(handle, 'monthly', slot).sku]
}

/** The SKUs of every slot of a handle's tier. */
export const allSkusFor = (handle: string): string[] => slotNumbers().flatMap(slot => skusFor(handle, slot))

const PRODUCT_ID = /^org\.bsvblockchain\.wallet\.handle\.len([1-7])(?:\.s([2-9]))?(?:\.(?:monthly|yearly))?$/

/** The tier and slot a handle product belongs to; null for anything else. */
export function parseProductId(productId: string): { tier: number; slot: number } | null {
  const m = PRODUCT_ID.exec(productId)
  return m ? { tier: Number(m[1]), slot: m[2] ? Number(m[2]) : 1 } : null
}

/**
 * The slots a store account already holds, for a handle's tier: on Google Play
 * a slot is one product (so only that tier's count), on the App Store one
 * group, which has every tier in it (so any handle product takes the slot).
 */
export function heldSlots(handle: string, ownedProductIds: string[]): Set<number> {
  const tier = tierFor(handle)
  const held = new Set<number>()
  for (const id of ownedProductIds) {
    const p = parseProductId(id)
    if (p && (Platform.OS === 'ios' || p.tier === tier)) held.add(p.slot)
  }
  return held
}

/**
 * The tag a purchase carries for its handle (App Store appAccountToken, which
 * must be a UUID; Google Play obfuscatedAccountId): a hash of the handle in
 * the shape of a v4 UUID, not the handle. A later restore reads it to tell
 * which handle a held subscription was bought for.
 */
export function accountIdFor(handle: string): string {
  const b = Hash.sha256(Utils.toArray(`bsv-wallet:handle:${handle.trim().toLowerCase()}`, 'utf8')).slice(0, 16)
  b[6] = (b[6] & 0x0f) | 0x40
  b[8] = (b[8] & 0x3f) | 0x80
  const x = Utils.toHex(b)
  return `${x.slice(0, 8)}-${x.slice(8, 12)}-${x.slice(12, 16)}-${x.slice(16, 20)}-${x.slice(20)}`
}

/** The store's name, as people know it. */
export const STORE_NAME = Platform.OS === 'ios' ? 'App Store' : 'Google Play'
/** Where subscriptions are managed. */
export const ACCOUNT_NAME = Platform.OS === 'ios' ? 'Apple Account' : 'Google account'
/** The store's own page for managing (and cancelling) subscriptions. */
export const MANAGE_URL =
  Platform.OS === 'ios'
    ? 'https://apps.apple.com/account/subscriptions'
    : 'https://play.google.com/store/account/subscriptions'

/** A plan's price as a number, in the store's currency (ISO 4217). */
export interface Amount {
  amount: number
  currency: string
}

/** A price in the person's currency, the way their phone writes it; null when it can't be written. */
export function formatAmount({ amount, currency }: Amount): string | null {
  if (!Number.isFinite(amount) || !currency) return null
  try {
    return new Intl.NumberFormat(undefined, { style: 'currency', currency }).format(amount)
  } catch {
    return null
  }
}

/**
 * What the yearly plan saves over twelve months, from the store's own prices
 * (other currencies are converted by the store, so a year isn't always exactly
 * ten months): "2 months free" when it is, otherwise "Save N%", or nothing.
 * And what it comes to a month.
 */
export function yearlyDeal(
  monthly: Amount | undefined,
  yearly: Amount | undefined
): { badge: string | null; perMonth: string | null } {
  if (!monthly || !yearly || monthly.currency !== yearly.currency || !(monthly.amount > 0) || !(yearly.amount > 0)) {
    return { badge: null, perMonth: null }
  }
  // rounded first so 36.90 / 12 reads 3.08, not the float 3.0749…
  const perMonth = formatAmount({ amount: Math.round((yearly.amount / 12) * 1e4) / 1e4, currency: yearly.currency })
  const free = 12 - yearly.amount / monthly.amount
  if (free >= 1.95) return { badge: appT('home.handles.deal.monthsFree', { months: Math.round(free) }), perMonth }
  const save = Math.floor((free / 12) * 100)
  return { badge: save >= 1 ? appT('home.handles.deal.save', { percent: save }) : null, perMonth }
}

/**
 * Terms of Use and Privacy Policy, which the App Store requires a subscription
 * screen to link to (guideline 3.1.2). A build can point them elsewhere.
 */
export const TERMS_URL = process.env.EXPO_PUBLIC_TERMS_URL || 'https://bsv-blockchain.github.io/bsv-wallet/usage.html'
export const PRIVACY_URL =
  process.env.EXPO_PUBLIC_PRIVACY_URL || 'https://bsv-blockchain.github.io/bsv-wallet/privacy.html'
