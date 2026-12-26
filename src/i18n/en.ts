// The app's own English, as the source text every other language is made
// from. Organised by the thing it talks about, not by the file it is used in,
// so a translator reads a subject rather than a tour of the codebase.
//
// House rules, which the English already follows and a translation should:
//   - a claim about money is a claim, not reassurance. "Nothing has been
//     spent" is only ever said where the cause guarantees it.
//   - say what happened, then what to do. No em dashes (see the session's
//     copy pass), no naming of internal machinery.
//   - the chrome is narrow: these are read in bands, pills and rows about
//     forty-five characters wide, so short is a requirement and not a style.
//
// The migration is deliberately partial — what is in here is the "what went
// wrong with your money" vocabulary, the words that carry the most weight and
// the ones with the most tests behind them. __tests__/i18nCoverage.test.ts
// tracks the rest and stops it growing.
import { screens } from './en/screens'
import { print } from './en/print'
import { backup } from './en/backup'
import { prefs } from './en/prefs'
import { vault } from './en/vault'
import { vaultPqc } from './en/vaultPqc'
import { home } from './en/home'
import { activity } from './en/activity'
import { pay } from './en/pay'

export const en = {
  /**
   * Words used on many screens, so they are translated once and read the
   * same everywhere. Use these before adding an area key for the same word.
   */
  common: {
    continue: 'Continue',
    notNow: 'Not now',
    cancel: 'Cancel',
    done: 'Done',
    close: 'Close',
    save: 'Save',
    back: 'Back',
    next: 'Next',
    ok: 'OK',
    tryAgain: 'Try again',
    copy: 'Copy',
    copied: 'Copied',
    share: 'Share',
    edit: 'Edit',
    remove: 'Remove',
    delete: 'Delete',
    retry: 'Retry',
    learnMore: 'Learn more',
    settings: 'Settings',
    openSettings: 'Open Settings',
    yes: 'Yes',
    no: 'No'
  },

  /** A payment that did not go through: src/pay/failureCopy.ts. */
  failure: {
    funds: {
      title: 'Not enough {{asset}}',
      shortfall: 'You need {{amount}} {{asset}} more, network fee included. Nothing left your wallet.',
      balance: 'Your {{asset}} balance doesn’t cover this payment and its fee. Nothing left your wallet.'
    },
    networkPermission: {
      title: 'Local Network is off',
      body: 'BSV Wallet needs it to reach their phone. Nothing left your wallet.'
    },
    wrongNetwork: { title: 'Different network' },
    declined: { title: 'They didn’t accept it' },
    unsaved: {
      title: 'Not saved yet',
      body: 'The payment reached this phone but isn’t in the wallet. Save it before handing anything over.'
    },
    unverified: {
      title: 'They couldn’t verify it',
      body: 'Their phone needs the internet to check it. Once they’re online, scan their code again. Nothing left your wallet.'
    },
    tooLarge: { title: 'Too big for a code' },
    // no cause was given, so no claim about the money: see the rule in
    // src/pay/failureCopy.ts
    unknown: { title: 'Payment failed', body: 'It didn’t go through. Check Activity before you try again.' }
  },

  /** Sending a payment again: src/activity/paymentHelp.ts. */
  resend: {
    noRecord: 'This payment can’t be sent again: this wallet has no record of how it was made.',
    noRecipient: 'This payment can’t be sent again: it doesn’t say who it was for.',
    noTransaction: 'The transaction couldn’t be found to send again. Try once you’re online.',
    noMessageBox: 'Sending it again needs setup finished in Settings › Advanced.',
    notReady: 'Your wallet isn’t ready yet. Try again in a moment.'
  },

  /** Payments waiting on the person: src/activity/stuck.ts, src/home/NeedsYou.tsx. */
  stuck: {
    what: {
      undelivered: 'Never handed over',
      refused: 'The network wouldn’t take it',
      inFlight: 'Still on its way to the network',
      held: 'Held until you check it'
    },
    fix: { resend: 'Send it again', check: 'Check it' },
    // `many` is only used for two or more, but a language may still need its
    // `one` form there (Russian says 21 in the singular)
    title: {
      one: 'A payment needs you',
      many_one: '{{count}} payment needs you',
      many_other: '{{count}} payments need you'
    },
    body: {
      mixed: 'They didn’t finish. Open them to see what each one needs.',
      undeliveredOne: 'It never reached them. Nothing has been spent.',
      undeliveredMany: 'They never reached anyone. Nothing has been spent.',
      refusedOne: 'The network wouldn’t take it.',
      refusedMany: 'The network wouldn’t take them.',
      inFlightOne: 'It hasn’t reached the network yet.',
      inFlightMany: 'They haven’t reached the network yet.',
      heldOne: 'It’s waiting for you to check it.',
      heldMany: 'They’re waiting for you to check them.'
    },
    sheet: { title: 'Needs you', lead: 'Each one opens where you can put it right.' }
  },

  /** Settings: app/settings.tsx. */
  settings: {
    searchAtBottom: {
      label: 'Search at bottom',
      // one row on a phone: the longest description on this screen that
      // stays on one is 44 characters, so this stays under it
      description: 'Move Home’s bar within thumb reach'
    },
    /**
     * The sub-screens Settings leads to. Each title is used twice now — on
     * the screen's own header, and on the column that screen becomes beside
     * Settings on a window with room — so it lives here rather than as the
     * same literal in two files.
     */
    panes: {
      profile: 'Your profile',
      handles: 'Handles',
      signIns: 'Sign-ins',
      connectedSites: 'Connected sites',
      appIcon: 'App icon'
    },
    /**
     * That second column, before anything has been chosen for it: the four
     * things people most often open Settings to do (src/settings/QuickTiles).
     */
    quick: {
      heading: 'Quick settings',
      backUp: { title: 'Back up this wallet', body: 'Twelve words that can bring it all back.' },
      backedUp: { title: 'Your backup', body: 'Check the words, or make a new backup.' },
      currency: { title: 'Display currency', body: 'The money your balance is counted in.' },
      theme: { title: 'Dark mode', body: 'Follow the phone, or pick light or dark.' },
      export: { title: 'Export for accounting', body: 'Your payments as a CSV or a PDF.' }
    }
  },

  /** Getting paid: app/receive.tsx. */
  receive: {
    nearbyHint: 'They scan this code and pay phone to phone, over Wi-Fi or Bluetooth. No internet needed.',
    /** The third way down, and the sheet behind its (i). */
    legacy: {
      label: 'Deposit address',
      helpLabel: 'About deposit addresses',
      lead: 'A plain BSV address, the kind every wallet understands and exchanges pay out to.',
      offLabel: 'Not available right now. {{why}}',
      offToken: 'An address takes BSV only, not {{ticker}}.',
      offNetwork: 'This network has no address rail, so nothing could be swept from one.',
      reasonsLabel: 'WHY IT ISN’T THE FIRST CHOICE',
      reasons: {
        chain:
          'An address is a script on the chain. Everything paid to it can be read together, where a link settles somewhere new each time.',
        amount: 'It can’t carry an amount, so you have to say the amount yourself.',
        sweep:
          'What lands on it arrives by sweep rather than straight into your balance, so it shows up a little later.'
      },
      kept: 'It is still here because an older wallet or an exchange may understand nothing else. When that is what you’re being paid from, this is the way.'
    }
  },

  /** Why a nearby radio gave up: src/pay/RadioHelpSheet.tsx. */
  radio: {
    helpLabel: 'Why this isn’t available',
    title: '{{radio}} isn’t being used',
    wifi: 'Wi-Fi',
    bluetooth: 'Bluetooth',
    lead: 'This is the direct hop between the two phones, not your internet connection. A nearby payment never needs one.',
    outcome:
      'Nothing is lost. The code on screen carries the whole payment on its own. The payer scans it with their camera, and it takes a few seconds longer.',
    reasonsLabel: 'USUALLY ONE OF THESE',
    wifiReasons: {
      off: 'Wi-Fi is switched off, or the phone is in airplane mode.',
      denied: 'This phone wasn’t allowed to reach devices around it.',
      range: 'The two phones can’t see each other over Wi-Fi where you’re standing.'
    },
    bluetoothReasons: {
      off: 'Bluetooth is switched off.',
      denied: 'This phone wasn’t allowed to use it.',
      busy: 'The phone’s Bluetooth is busy or unavailable just now.'
    }
  },

  /**
   * Making the first wallet, and the one thing it cannot do without:
   * app/welcome.tsx, app/index.tsx, src/onboarding/CreatingWallet.tsx.
   *
   * `why` is the whole point said in one line. The technical truth is that
   * the wallet downloads block headers so it can verify the merkle proofs on
   * incoming and outgoing transactions; nobody needs those words to act on
   * it, and "check that payments are real" is the same fact in theirs.
   */
  firstWallet: {
    creating: 'Creating wallet',
    offlineTitle: 'Connect to the internet',
    why: 'Your wallet needs to connect once, so it can check that payments are real.',
    /** on the button that would have made the wallet */
    blocked: 'You’ll be able to create your wallet as soon as you’re online.',
    /** on Home, where the wallet exists but has never reached the network */
    homeBlocked: 'Connect to the internet to finish setting up. Pay and Get paid will work as soon as you do.'
  },

  /** Adding one: app/contacts/add.tsx and src/contacts/scanContact.ts. */
  addContact: {
    scan: 'Scan their code',
    show: 'Show my code',
    scanHint: 'Point at their contact code',
    /** The sheet with your own code in it. */
    mine: {
      title: 'Your contact code',
      lead: 'They scan this to add you. It pays you too, so the same code works on a counter.',
      noHandle: 'You haven’t claimed a handle yet, so they’ll name you themselves.',
      copy: 'Copy link',
      copied: 'Your contact link is on the clipboard'
    },
    /** Scanned something the wallet knows, that isn't a person. */
    wrongTill: 'That’s a payment request, not a person.',
    wrongNearby: 'That’s a nearby payment code, not a person.',
    wrongSignIn: 'That’s a website sign-in code, not a person.',
    wrongAddress: 'That’s a Bitcoin address. An address is a place to send coins, not somebody.',
    wrongUnknown: 'That isn’t a code this wallet can read.',
    /** Scanned someone you already have. */
    already: '{{name}} is already in your contacts',
    open: 'Open them',
    searching: 'Looking them up…'
  },

  /** A contact's page: app/contacts/[key].tsx. */
  contact: {
    gone: 'This contact isn’t in your contacts any more.',
    noPayments: 'No payments between you yet.'
  },

  // one file per area, so each can be written on its own
  screens,
  print,
  backup,
  prefs,
  vault,
  vaultPqc,
  home,
  activity,
  pay
} as const
