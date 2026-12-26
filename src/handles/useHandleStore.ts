// A custom handle's subscription, from the App Store or Google Play (expo-iap,
// StoreKit 2 and Play Billing): connect while the checkout is open, read the
// two plans' prices, buy one, and hand the purchase back to be granted.
//
// A purchase is finished (acknowledged) only once the caller has granted it
// (finish): an unfinished one replays on iOS and is refunded by Google after
// three days, so a grant that never happened is never paid for. The registry
// verifies the store purchase before it grants the handle, so the purchase's
// token is kept with the pending handle until the registry has answered
// (see useFirstWallet's claim).
import { useCallback, useEffect, useRef, useState } from 'react'
import { Platform } from 'react-native'
import { requireOptionalNativeModule } from 'expo-modules-core'
import type { ProductSubscription, Purchase } from 'expo-iap'
import { priceFor } from './rules'
import { accountIdFor, allSkusFor, heldSlots, parseProductId, productFor, slotNumbers, tierFor, type Billing } from './store'

type Iap = typeof import('expo-iap')
let iapModule: Iap | null | undefined
/**
 * expo-iap, read when first needed: a build made before it was added has no
 * native module, and expo-iap only finds that out on its first call. Without
 * it the store is simply unavailable.
 */
function loadIap(): Iap | null {
  if (iapModule === undefined) {
    if (!requireOptionalNativeModule('ExpoIap')) {
      console.warn('[handles] No store billing in this build')
      return (iapModule = null)
    }
    try {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      iapModule = require('expo-iap') as Iap
    } catch (e) {
      console.warn('[handles] No store billing in this build:', e instanceof Error ? e.message : String(e))
      iapModule = null
    }
  }
  return iapModule
}

/** A plan as the store sells it. */
export interface StorePlan {
  billing: Billing
  /** the price in the person's own currency, as the store words it */
  price: string
  /** the same price as a number, for working out what the yearly plan saves */
  amount: number
  currency: string
  sku: string
  /** Google: the base plan's offer token, which the purchase must name */
  offerToken?: string
}

export type StoreState =
  | { kind: 'connecting' }
  /** no products for this handle: not set up in the console yet, or no store (a simulator, a dev build) */
  | { kind: 'unavailable'; reason: string; allInUse?: boolean }
  | { kind: 'ready'; plans: Partial<Record<Billing, StorePlan>>; maybeOwned?: boolean }
  /** the store account already pays for this handle (a purchase tagged for it): grant that one, never sell another */
  | { kind: 'owned'; purchase: HandlePurchase }

/** What a purchase hands back for granting the handle. */
export interface HandlePurchase {
  handle: string
  billing: Billing
  productId: string
  transactionId: string
  /** Google's purchase token, or the App Store's signed transaction: what the registry will verify */
  token: string | null
  store: 'app-store' | 'google-play'
  /** the store's own record, for finishing it: not kept on the device */
  raw: Purchase
}

/**
 * Development only: EXPO_PUBLIC_STORE_STUB=1 shows the checkout with the US
 * prices from the consoles (rules.ts), for working on the screen where the
 * store has nothing to sell (a simulator). Buying refuses.
 */
const STUB = __DEV__ && process.env.EXPO_PUBLIC_STORE_STUB === '1'

function stubPlans(handle: string): Partial<Record<Billing, StorePlan>> {
  const usd = priceFor(handle)
  const plan = (billing: Billing): StorePlan => ({
    billing,
    price: `$${usd[billing].toFixed(2)}`,
    amount: usd[billing],
    currency: 'USD',
    sku: productFor(handle, billing).sku
  })
  return { monthly: plan('monthly'), yearly: plan('yearly') }
}

function plansFrom(products: ProductSubscription[], handle: string, slot: number): Partial<Record<Billing, StorePlan>> {
  const plans: Partial<Record<Billing, StorePlan>> = {}
  for (const billing of ['monthly', 'yearly'] as const) {
    const want = productFor(handle, billing, slot)
    const product = products.find(p => p.id === want.sku)
    if (!product) continue
    if (Platform.OS === 'ios') {
      plans[billing] = { billing, price: product.displayPrice, amount: product.price ?? NaN, currency: product.currency, sku: want.sku }
    } else {
      // the base plan's own offer: the one without an intro or promo offer on top
      const offer = (product.subscriptionOffers ?? []).find(o => o.basePlanIdAndroid === want.basePlan && !o.offerTagsAndroid?.length && o.offerTokenAndroid)
      if (offer?.offerTokenAndroid) {
        plans[billing] = {
          billing,
          price: offer.displayPrice,
          amount: offer.price,
          currency: offer.currency ?? product.currency,
          sku: want.sku,
          offerToken: offer.offerTokenAndroid
        }
      }
    }
  }
  return plans
}

export function useHandleStore(handle: string, open: boolean) {
  const [state, setState] = useState<StoreState>({ kind: 'connecting' })
  const [buying, setBuying] = useState(false)
  // the purchase being waited for: its handle and plan, and how to answer the caller
  const waiting = useRef<{ billing: Billing; sku: string; resolve: (p: HandlePurchase | null) => void; reject: (e: Error) => void } | null>(null)
  // a purchase being acknowledged: the connection stays up until it's done, even if the sheet closed first
  const finishing = useRef<Promise<unknown> | null>(null)

  useEffect(() => {
    if (!open) return
    if (STUB) {
      setState({ kind: 'ready', plans: stubPlans(handle) })
      return
    }
    const iap = loadIap()
    if (!iap) {
      setState({ kind: 'unavailable', reason: 'no store billing in this build' })
      return
    }
    const { endConnection, fetchProducts, initConnection, isUserCancelledError, purchaseErrorListener, purchaseUpdatedListener } = iap
    let live = true
    setState({ kind: 'connecting' })
    const updated = purchaseUpdatedListener(purchase => {
      const w = waiting.current
      // with several subscriptions, another handle's renewal or replayed purchase can arrive while this one is waited for
      if (!w || purchase.productId !== w.sku) return
      waiting.current = null
      w.resolve(toHandlePurchase(purchase, handle, w.billing))
    })
    const failed = purchaseErrorListener(error => {
      const w = waiting.current
      if (!w) return
      waiting.current = null
      if (isUserCancelledError(error)) w.resolve(null)
      else w.reject(new Error(error.message || 'The purchase didn’t go through'))
    })
    void (async () => {
      try {
        await initConnection()
        const products = (await fetchProducts({ skus: allSkusFor(handle), type: 'subs' })) as ProductSubscription[] | null
        const owned = await ownedPurchases(iap)
        if (!live) return
        // already paying for this very handle (changed away and back, a grant that failed, a reinstall): grant that, don't sell a second
        const mine = purchaseTaggedFor(handle, owned)
        if (mine) return setState({ kind: 'owned', purchase: toHandlePurchase(mine, handle, billingOf(mine)) })
        // an older subscription with no tag in this tier might be this handle's: the checkout points to Restore before buying
        const maybeOwned = owned.some(p => parseProductId(p.productId)?.tier === tierFor(handle) && tagOf(p) === null)
        const held = heldSlots(handle, owned.map(p => p.productId))
        // the first slot this store account doesn't hold yet, and the store sells
        for (const slot of slotNumbers()) {
          if (held.has(slot)) continue
          const plans = plansFrom(products ?? [], handle, slot)
          if (Object.keys(plans).length) return setState({ kind: 'ready', plans, maybeOwned })
        }
        const allInUse = slotNumbers().every(slot => held.has(slot))
        setState({ kind: 'unavailable', reason: allInUse ? 'every subscription slot is in use' : 'not set up', allInUse })
      } catch (e) {
        if (live) setState({ kind: 'unavailable', reason: e instanceof Error ? e.message : String(e) })
      }
    })()
    return () => {
      live = false
      updated.remove()
      failed.remove()
      waiting.current?.resolve(null)
      waiting.current = null
      void Promise.resolve(finishing.current)
        .catch(() => {})
        .then(() => endConnection())
        .catch(() => {})
    }
  }, [open, handle])

  /** Buy a plan. Resolves with the purchase, or null when the person cancelled; rejects when it failed. */
  const buy = useCallback(
    async (billing: Billing): Promise<HandlePurchase | null> => {
      if (STUB) throw new Error('Store prices are stubbed in this build (EXPO_PUBLIC_STORE_STUB), so nothing can be bought.')
      const iap = loadIap()
      if (!iap || state.kind !== 'ready' || buying) return null
      const plan = state.plans[billing]
      if (!plan) return null
      setBuying(true)
      try {
        const result = new Promise<HandlePurchase | null>((resolve, reject) => {
          waiting.current = { billing, sku: plan.sku, resolve, reject }
        })
        // the purchase carries a tag for its handle (store.ts accountIdFor), so a restore can tell whose subscription it is
        const accountId = accountIdFor(handle)
        await iap.requestPurchase({
          type: 'subs',
          request:
            Platform.OS === 'ios'
              ? { apple: { sku: plan.sku, appAccountToken: accountId } }
              : {
                  google: {
                    skus: [plan.sku],
                    obfuscatedAccountId: accountId,
                    subscriptionOffers: plan.offerToken ? [{ sku: plan.sku, offerToken: plan.offerToken }] : []
                  }
                }
        })
        return await result
      } catch (e) {
        waiting.current = null
        if (iap.isUserCancelledError(e)) return null
        throw e instanceof Error ? e : new Error(String(e))
      } finally {
        setBuying(false)
      }
    },
    [state, buying, handle]
  )

  /** Acknowledge a granted purchase with the store (not a consumable: it renews). */
  const finish = useCallback(async (p: HandlePurchase) => {
    const iap = loadIap()
    if (!iap) return
    const done = iap.finishTransaction({ purchase: p.raw, isConsumable: false })
    finishing.current = done
    try {
      await done
    } finally {
      if (finishing.current === done) finishing.current = null
    }
  }, [])

  /** Ask the store for purchases made before (another phone, a reinstall); the one for this handle's tier, when there is one. */
  const restore = useCallback(async (): Promise<HandlePurchase | null> => {
    const iap = loadIap()
    return iap ? restoredPurchaseFor(iap, handle) : null
  }, [handle])

  return { state, buying, buy, finish, restore }
}

/** The plan a restored purchase is on: the App Store names it in the product, Google Play in the base plan. */
function billingOf(purchase: Purchase): Billing {
  const plan = Platform.OS === 'ios' ? purchase.productId : (purchase.currentPlanId ?? '')
  return /year/i.test(plan) ? 'yearly' : 'monthly'
}

/**
 * Restore the store's purchases and return the active one in `handle`'s price
 * tier (its subscription, whichever plan), or null. Buys nothing.
 */
async function restoredPurchaseFor(iap: Iap, handle: string): Promise<HandlePurchase | null> {
  await iap.restorePurchases()
  const hit = pickOwnedPurchase(handle, await ownedPurchases(iap))
  return hit ? toHandlePurchase(hit, handle, billingOf(hit)) : null
}

/** The active purchases the store account holds, every handle's. Throws when the store can't be read. */
async function ownedPurchases(iap: Iap): Promise<Purchase[]> {
  const owned = await iap.getAvailablePurchases({ onlyIncludeActiveItemsIOS: true })
  return (owned ?? []).filter(p => p.purchaseState === undefined || p.purchaseState === 'purchased')
}

/** The handle tag a purchase was bought with (store.ts accountIdFor), when it has one. */
function tagOf(purchase: Purchase): string | null {
  const p = purchase as unknown as Record<string, unknown>
  const tag = p.appAccountToken ?? p.obfuscatedAccountIdAndroid ?? p.obfuscatedAccountId
  return typeof tag === 'string' && tag ? tag.toLowerCase() : null
}

/** The purchase tagged for exactly this handle, in its tier: the store account already pays for it. */
export function purchaseTaggedFor(handle: string, owned: Purchase[]): Purchase | undefined {
  const tier = tierFor(handle)
  const mine = accountIdFor(handle)
  return owned.find(p => parseProductId(p.productId)?.tier === tier && tagOf(p) === mine)
}

/**
 * Which of the account's purchases is `handle`'s: one in its tier (any slot),
 * the one tagged for this handle first, else one with no tag (bought before
 * purchases were tagged). One tagged for another handle is never offered: the
 * registry would refuse it as already paying for that handle.
 */
export function pickOwnedPurchase(handle: string, owned: Purchase[]): Purchase | undefined {
  const tier = tierFor(handle)
  const inTier = owned.filter(p => parseProductId(p.productId)?.tier === tier)
  const mine = accountIdFor(handle)
  return inTier.find(p => tagOf(p) === mine) ?? inTier.find(p => tagOf(p) === null)
}

/**
 * The subscription the store already holds for `handle`'s tier, for a wallet
 * that has none open (Home's "Claim again"): connects, restores, reads, and
 * disconnects. Null when the store holds none or has no billing in this build;
 * throws when the store could not be reached.
 */
export async function findHandlePurchase(handle: string): Promise<HandlePurchase | null> {
  const iap = loadIap()
  if (!iap) return null
  await iap.initConnection()
  try {
    return await restoredPurchaseFor(iap, handle)
  } finally {
    await Promise.resolve(iap.endConnection()).catch(() => {})
  }
}

function toHandlePurchase(purchase: Purchase, handle: string, billing: Billing): HandlePurchase {
  return {
    handle,
    billing,
    productId: purchase.productId,
    transactionId: purchase.id,
    token: purchase.purchaseToken ?? null,
    store: Platform.OS === 'ios' ? 'app-store' : 'google-play',
    raw: purchase
  }
}
