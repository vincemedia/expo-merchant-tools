// The handle a wallet claimed under an earlier paymail domain.
//
// The registry keeps one row per bare handle, whatever domain its certificate
// names, so a key that claimed `name@deggen.com` still holds `name` after the
// build moved to another domain: a new claim is refused with
// ERR_KEY_HAS_HANDLE. The toolbox drops a certificate for another domain, and
// the registry in production serves no /handleStatus (./status), so nothing
// told the wallet which handle it holds: Profile showed none and could not
// get one.
//
// The reverse lookup (GET /api/identityKey/{key}) answers the bare handle with
// the certificate this key signed. The wallet stores it under this build's
// domain, so it shows and can be changed (a release is matched by the bare
// handle). A generated handle is free on every domain, so it is certified
// again there and its paymail resolves on the new domain too. A custom handle
// was free on the old domain only: it is not certified again, because on this
// domain a custom handle is paid for. It stays the wallet's until the person
// changes it.
import { verifyProfileCertificate } from '@bsv/expo-wallet-toolbox/core/identity/handleRegistry/profileCert'
import { DISPLAY_NAME_KV_KEY, HANDLE_KV_KEY } from '@bsv/expo-wallet-toolbox/core/identity/handleRegistry/profileKeys'
import { PENDING_JOURNAL_KEY, updateProfile, type RegistrationDeps } from '@bsv/expo-wallet-toolbox/core/identity/handleRegistry/registration'
import { fetchWithTimeout } from '@bsv/expo-wallet-toolbox/core/identity/handleRegistry/resolver'
import { parsePaymail } from '@bsv/expo-wallet-toolbox/core/identity/handleRegistry/rules'
import { settleResult } from './claim'
import { isGeneratedPattern } from './generator'
import { registerOnce, type RegisterGenerated } from './status'

export type OwnHandle = { kind: 'found'; handle: string; domain: string; displayName?: string } | { kind: 'none' } | { kind: 'failed' }

/** The handle the registry holds for `identityKey`, under whatever domain its certificate names. Never throws. */
export async function lookupOwnHandle(fetchImpl: typeof fetch, registryUrl: string, identityKey: string): Promise<OwnHandle> {
  const key = identityKey.trim().toLowerCase()
  try {
    const res = await fetchWithTimeout(fetchImpl, `${registryUrl.replace(/\/+$/, '')}/api/identityKey/${key}`, { headers: { accept: 'application/json' } })
    if (res.status === 404) return { kind: 'none' }
    if (!res.ok) return { kind: 'failed' }
    const body = (await res.json()) as { fields?: { paymail?: unknown } } | undefined
    const paymail = body?.fields?.paymail
    const parsed = typeof paymail === 'string' ? parsePaymail(paymail) : null
    if (!parsed) return { kind: 'failed' }
    // the certificate's own domain: only the signature and the key are checked here
    const profile = await verifyProfileCertificate(body, { domain: parsed.domain, identityKey: key })
    if (!profile) return { kind: 'failed' }
    return { kind: 'found', handle: profile.handle, domain: profile.domain, ...(profile.displayName ? { displayName: profile.displayName } : {}) }
  } catch {
    return { kind: 'failed' }
  }
}

/** Keys this run has already certified again: once per wallet, not on every foreground. */
const recertifiedFor = new Set<string>()
/** Test-only. */
export const resetRecoveredForTests = () => recertifiedFor.clear()

export type Recovered = 'same' | 'corrected' | 'recertified' | 'registered' | 'skipped'

/**
 * Make the stored handle the one the registry holds for this key, under
 * `domain`. A generated handle certified under another domain is certified
 * again under this one; a custom handle is not (it needs a subscription
 * here). Either way the handle is stored, so it shows and can be changed.
 *
 * When the registry says the key holds no handle (a 404: the row was released
 * or deleted, or a claim never landed), the stored handle is cleared and the
 * wallet gets a new generated handle, as a new wallet does (`register`, once
 * per wallet per run: ./status registerOnce).
 *
 * Nothing changes when the lookup fails, a claim is in flight
 * (`claimPending`, an open journal), or the stored handle changed since
 * `startedWith` was read.
 */
export async function recoverHandle(
  deps: RegistrationDeps,
  ctx: {
    fetchImpl: typeof fetch
    registryUrl: string
    domain: string
    key: string
    /** the stored handle when the lookup was started */
    startedWith: string | undefined
    /** a claim of this wallet's is still waiting to be sent */
    claimPending: boolean
    /** the stored handle changed to this paymail, or null for none */
    onHandle: (paymail: string | null) => void
    /** registers a new generated handle */
    register: RegisterGenerated
  }
): Promise<Recovered> {
  const kv = deps.storage
  const own = await lookupOwnHandle(ctx.fetchImpl, ctx.registryUrl, ctx.key)
  if (own.kind === 'failed') return 'skipped'
  const stored = await kv.getKeyValue(HANDLE_KV_KEY).catch(() => undefined)
  if ((stored || '') !== (ctx.startedWith || '')) return 'skipped'
  if (own.kind === 'none') {
    // a claim not yet landed is also "none" to the registry
    const open = await kv.getKeyValue(PENDING_JOURNAL_KEY).catch(() => undefined)
    if (open || ctx.claimPending) return 'skipped'
    if (stored) {
      await kv.setKeyValue(HANDLE_KV_KEY, '').catch(() => {})
      ctx.onHandle(null)
    }
    return (await registerOnce(ctx.key, ctx.register)) ? 'registered' : 'same'
  }
  const domain = ctx.domain.trim().toLowerCase()
  const paymail = `${own.handle}@${domain}`

  if (own.domain === domain) {
    if (stored === paymail) return 'same'
    await kv.setKeyValue(HANDLE_KV_KEY, paymail).catch(() => {})
    ctx.onHandle(paymail)
    return 'corrected'
  }

  const journal = await kv.getKeyValue(PENDING_JOURNAL_KEY).catch(() => undefined)
  if (journal || ctx.claimPending) return 'skipped'
  const displayName = own.displayName ?? (await kv.getKeyValue(DISPLAY_NAME_KV_KEY).catch(() => undefined)) ?? undefined
  if (isGeneratedPattern(own.handle) && !recertifiedFor.has(ctx.key)) {
    recertifiedFor.add(ctx.key)
    const result = await updateProfile(deps, { paymail, displayName }).catch(() => null)
    const settled = result ? await settleResult(kv, result, displayName) : null
    if (settled?.kind === 'claimed') {
      if (displayName) await kv.setKeyValue(DISPLAY_NAME_KV_KEY, displayName).catch(() => {})
      ctx.onHandle(settled.paymail)
      return 'recertified'
    }
  }
  await kv.setKeyValue(HANDLE_KV_KEY, paymail).catch(() => {})
  ctx.onHandle(paymail)
  return 'corrected'
}
