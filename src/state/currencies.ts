// The currencies this wallet can show money in, and which one to put first
// when it has to ask (src/settings/CurrencySheet.tsx).
//
// Apart from the wallet, deliberately: the choosing of one is the core's own
// setting (src/state/displayCurrency.ts, which re-exports this list), but what
// the list holds and what order it is offered in are facts about currencies,
// and worth being able to read without a wallet open.
import { formatAmount } from '../ui/moneyFormat'

export interface DisplayCurrency {
  code: string
  name: string
  symbol: string
  /** the symbol after the figure ("12,00 zł"), or before ("£12.00") */
  after?: boolean
  /** minor units; none for currencies without cents in everyday use */
  decimals: number
  /** the flag-icons country (src/ui/Flag.tsx); BitcoinSV shows its own mark */
  flag?: string
}

export const DISPLAY_CURRENCIES: DisplayCurrency[] = [
  { code: 'BSV', name: 'BitcoinSV', symbol: 'BSV', decimals: 2 },
  { code: 'USD', name: 'US Dollar', symbol: '$', decimals: 2, flag: 'us' },
  { code: 'AUD', name: 'Australian Dollar', symbol: 'A$', decimals: 2, flag: 'au' },
  { code: 'BRL', name: 'Brazilian Real', symbol: 'R$', decimals: 2, flag: 'br' },
  { code: 'CAD', name: 'Canadian Dollar', symbol: 'C$', decimals: 2, flag: 'ca' },
  { code: 'CHF', name: 'Swiss Franc', symbol: 'CHF ', decimals: 2, flag: 'ch' },
  { code: 'CNY', name: 'Chinese Yuan', symbol: 'CN¥', decimals: 2, flag: 'cn' },
  { code: 'EUR', name: 'Euro', symbol: '€', decimals: 2, flag: 'eu' },
  { code: 'GBP', name: 'British Pound', symbol: '£', decimals: 2, flag: 'gb' },
  { code: 'IDR', name: 'Indonesian Rupiah', symbol: 'Rp', decimals: 0, flag: 'id' },
  { code: 'INR', name: 'Indian Rupee', symbol: '₹', decimals: 2, flag: 'in' },
  { code: 'JPY', name: 'Japanese Yen', symbol: '¥', decimals: 0, flag: 'jp' },
  { code: 'NZD', name: 'New Zealand Dollar', symbol: 'NZ$', decimals: 2, flag: 'nz' },
  { code: 'PLN', name: 'Polish Złoty', symbol: ' zł', after: true, decimals: 2, flag: 'pl' },
  { code: 'RUB', name: 'Russian Ruble', symbol: ' ₽', after: true, decimals: 2, flag: 'ru' }
]

/**
 * The currency this phone's region keeps its money in, when the app can see
 * it. expo-localization is not there under a test runner, and a phone can
 * report a currency this wallet doesn't offer, so this is a suggestion only.
 */
export function phoneCurrency(): string | null {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { getLocales } = require('expo-localization') as typeof import('expo-localization')
    return getLocales()[0]?.currencyCode ?? null
  } catch {
    return null
  }
}

/** The list, with the phone's own currency first where there is a question to answer. */
export function currencyOrder(suggest: boolean, phone = phoneCurrency()): DisplayCurrency[] {
  const first = suggest && phone ? DISPLAY_CURRENCIES.find(c => c.code === phone) : undefined
  return first ? [first, ...DISPLAY_CURRENCIES.filter(c => c !== first)] : DISPLAY_CURRENCIES
}

/**
 * A figure written in a currency: "£12.00", "12,00 zł". The sign is the
 * caller's, since what counts as negative differs by surface — an activity
 * row marks direction, a total does not.
 *
 * Here rather than beside the money components because it needs nothing but
 * the currency, and the places that need it (src/ui/Money.tsx for totals,
 * src/activity/TxRow.tsx for a row) must not drift apart.
 */
export const moneyIn = (amount: number, c: DisplayCurrency): string => {
  const abs = formatAmount(Math.abs(amount), c.decimals)
  return c.after ? `${abs}${c.symbol}` : `${c.symbol}${abs}`
}
