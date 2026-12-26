// "Restore from a transaction ID": the exit for a marker address whose history is too large to read. The person
// looks the address up in a block explorer and pastes the transaction IDs here. At most 50 per restore (the
// toolbox's VAULT_TXID_RESTORE_MAX).
import { appT } from '../i18n'

export const TXID_MAX = 50

// Read when asked, never at import: a constant here would be fixed in the start-up language.
export const TXID_COPY = {
  get title() {
    return appT('vault.txid.title')
  },
  get body() {
    return appT('vault.txid.body')
  },
  get label() {
    return appT('vault.txid.label')
  },
  get placeholder() {
    return appT('vault.txid.placeholder')
  },
  get explorer() {
    return appT('vault.txid.explorer')
  },
  get button() {
    return appT('vault.txid.button')
  },
  get none() {
    return appT('vault.txid.none')
  },
  invalid: (count: number) => appT('vault.txid.invalid', { count }),
  get tooMany() {
    return appT('vault.txid.tooMany', { max: TXID_MAX })
  }
}

export type TxidParse =
  | { ok: true; txids: string[] }
  | { ok: false; reason: 'none' | 'invalid' | 'too-many'; invalid: string[]; message: string }

/** Split on spaces, commas and new lines; lower-case; drop repeats; check each is 64 hex characters. */
export function parseTxids(text: string): TxidParse {
  const tokens = text
    .split(/[\s,;]+/)
    .map(t => t.trim())
    .filter(Boolean)
  if (tokens.length === 0) return { ok: false, reason: 'none', invalid: [], message: TXID_COPY.none }
  const invalid = tokens.filter(t => !/^[0-9a-fA-F]{64}$/.test(t))
  if (invalid.length > 0) {
    return { ok: false, reason: 'invalid', invalid, message: TXID_COPY.invalid(invalid.length) }
  }
  const txids = [...new Set(tokens.map(t => t.toLowerCase()))]
  if (txids.length > TXID_MAX) return { ok: false, reason: 'too-many', invalid: [], message: TXID_COPY.tooMany }
  return { ok: true, txids }
}

/** A link a person can open for a marker address. Only base58 characters pass; anything else gives no link. */
export function explorerUrl(address: string): string | null {
  return /^[1-9A-HJ-NP-Za-km-z]{25,40}$/.test(address) ? `https://whatsonchain.com/address/${address}` : null
}
