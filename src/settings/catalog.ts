// Every row of Settings, once.
//
// A row used to be written down in three places: the row itself in
// app/settings.tsx, again in that file's ROW_SECTION so search knew where to
// scroll, and a third time in the search index. Nothing broke when one was
// forgotten, so rows drifted out of search quietly -- Denomination, Live
// payments, the look for an old wallet's money and the browser guide were
// all on screen and unfindable. This is the one list; the rest derive from it, so a
// row added here is searchable by being here.
import { BROWSER, BROWSER_GUIDE_TITLE } from '../browser/name'
import { appT } from '../i18n'

export interface SettingsEntry {
  /** as the row is labelled, and what search lights up */
  label: string
  /** the heading it sits under, which is what search scrolls to */
  section: string
  /** what someone might type looking for it */
  words: string
  /** a screen of its own rather than a row in Settings */
  to?: string
  /** only in a development build */
  dev?: boolean
}

export const SETTINGS_ENTRIES: SettingsEntry[] = [
  {
    label: 'Your profile',
    section: 'Account',
    words: 'profile name picture avatar photo me handle username paymail at',
    to: '/profile'
  },
  { label: 'Handles', section: 'Account', words: 'handles wallets free bought handle username paymail' },
  { label: 'Sign-ins', section: 'Account', words: 'sign in login websites connected apps sites web3' },
  {
    label: 'Connected sites',
    section: 'Account',
    words: 'connected sites allowance monthly spending permissions apps remove'
  },

  { label: 'Backups', section: 'Backups', words: 'backup recovery phrase seed slices sync' },
  {
    label: 'Sweep money from an old wallet',
    section: 'Backups',
    words: 'old coins older wallet money find rescan recover sweep import'
  },
  {
    label: 'Dark mode',
    section: 'Appearance',
    words: 'dark theme night appearance light automatic system follows phone'
  },
  { label: 'App icon', section: 'Appearance', words: 'icon logo home screen dragon satoshi original' },
  { label: 'Display currency', section: 'Appearance', words: 'currency dollar pound euro fiat' },
  { label: 'Denomination', section: 'Appearance', words: 'denomination satoshis sats bsv units amounts' },
  { label: 'Hide balances', section: 'Appearance', words: 'hide privacy balances amounts' },
  { label: 'Vault button', section: 'Appearance', words: 'vault yubikey savings' },

  { label: 'Payment alerts', section: 'Notifications & sounds', words: 'alerts notifications toast' },
  { label: 'Sounds', section: 'Notifications & sounds', words: 'sound sounds tone' },
  { label: 'Phone notifications', section: 'Notifications & sounds', words: 'notifications push permission' },
  {
    label: 'Live payments',
    section: 'Notifications & sounds',
    words: 'live payments direct receive straight to phone nearby'
  },

  { label: 'Export for accounting', section: 'Data', words: 'export csv pdf accounting tax statement' },

  { label: 'Help & support', section: 'Support', words: 'help support question' },
  { label: 'Why BSV Wallet', section: 'Support', words: 'about why version' },
  { label: BROWSER_GUIDE_TITLE, section: 'Support', words: 'browser chrome safari extension web pay in browser' },
  { label: 'Take the tour', section: 'Support', words: 'tour guide intro' },

  { label: 'Advanced', section: 'Advanced', words: 'advanced developer tools network broadcast' },
  { label: 'Network', section: 'Advanced', words: 'network testnet mainnet teratest advanced developer', dev: true },
  { label: 'ARC endpoint', section: 'Advanced', words: 'arc broadcast endpoint token advanced developer', dev: true },
  { label: 'Message box server', section: 'Advanced', words: 'message box server advanced developer', dev: true },
  {
    label: 'Auto-spend limit',
    section: 'Advanced',
    words: 'auto spend approve threshold limit advanced developer',
    dev: true
  },
  { label: 'Trust network', section: 'Advanced', words: 'trust certifiers identity advanced developer', dev: true },
  { label: 'Check wallet', section: 'Advanced', words: 'check troubleshoot fix advanced developer', dev: true },
  { label: 'Storage', section: 'Advanced', words: 'storage database space reclaim advanced developer', dev: true },
  { label: 'Import wallet data', section: 'Advanced', words: 'import database restore advanced developer', dev: true },
  { label: 'Debugging', section: 'Advanced', words: 'debug logs tasks monitor advanced developer', dev: true },

  // its own screen: Forget wallet lives on the profile, where it says which wallet it means
  { label: 'Forget wallet', section: 'Account', words: 'forget delete remove wallet', to: '/profile' }
]

/** Which section a row sits in, for the scroll search makes to reach it. */
export const ROW_SECTION: Record<string, string> = Object.fromEntries(
  SETTINGS_ENTRIES.filter(e => !e.to).map(e => [e.label, e.section])
)

/** The rows search may offer, in this build. */
export const searchableSettings = (): SettingsEntry[] => SETTINGS_ENTRIES.filter(e => !e.dev || __DEV__)

/**
 * What a search for a Settings row is told, in English (src/settings/catalog.ts), and the words the
 * row and its section wear now. A search lands on a row by its label and on a section by its title,
 * so the two have to be read in the language they are drawn in.
 */
export const ROW_KEYS: Record<string, string> = {
  'Your profile': 'settings.panes.profile',
  Handles: 'settings.panes.handles',
  'Sign-ins': 'settings.panes.signIns',
  'Connected sites': 'settings.panes.connectedSites',
  Backups: 'screens.settings.rows.backups',
  'Sweep money from an old wallet': 'screens.settings.rows.sweep',
  'Dark mode': 'screens.settings.rows.darkMode',
  'App icon': 'settings.panes.appIcon',
  'Display currency': 'screens.settings.rows.displayCurrency',
  Denomination: 'screens.settings.rows.denomination',
  'Hide balances': 'screens.settings.rows.hideBalances',
  'Vault button': 'screens.settings.rows.vaultButton',
  'Search at bottom': 'settings.searchAtBottom.label',
  'Payment alerts': 'screens.settings.rows.paymentAlerts',
  Sounds: 'screens.settings.rows.sounds',
  'Phone notifications': 'screens.settings.rows.phoneNotifications',
  'Live payments': 'screens.settings.rows.livePayments',
  'Export for accounting': 'screens.settings.rows.export',
  'Help & support': 'screens.settings.rows.help',
  'Why BSV Wallet': 'screens.settings.rows.why',
  'Take the tour': 'screens.settings.rows.tour',
  [BROWSER_GUIDE_TITLE]: 'vault.browser.title',
  Advanced: 'screens.settings.sections.advanced',
  'Forget wallet': 'screens.profile.forget'
}
export const SECTION_KEYS: Record<string, string> = {
  Account: 'screens.settings.sections.account',
  Backups: 'screens.settings.sections.backups',
  Appearance: 'screens.settings.sections.appearance',
  'Notifications & sounds': 'screens.settings.sections.notifications',
  Data: 'screens.settings.sections.data',
  Support: 'screens.settings.sections.support',
  Advanced: 'screens.settings.sections.advanced'
}

/**
 * A row as it reads in the app's language. Its English label stays its id:
 * search, the `?row=` landing and ROW_SECTION all key on it. A development
 * row has no key and reads in English.
 */
export const rowLabel = (label: string): string =>
  ROW_KEYS[label] ? appT(ROW_KEYS[label], { browser: BROWSER }) : label
