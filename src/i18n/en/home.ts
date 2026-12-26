// Home, handles and shared UI: src/home, src/handles, src/ui.
//
// Mounted at `home.` in src/i18n/en.ts, so a key here is read as
// appT('home.<path>'). See the house rules at the top of src/i18n/en.ts.
export const home = {
  /** The big cards for a new wallet: src/home/HomeCards.tsx. */
  cards: {
    tour: {
      title: 'Take the tour',
      body: 'A quick look at what everything on this screen does. Takes twenty seconds.',
      cta: 'Show me around'
    },
    seed: {
      title: 'Save your seed',
      body: 'If you lose your phone, a backup is the only way to get your money back. It takes a minute.',
      cta: 'Back up now'
    },
    sync: {
      title: 'Keep your history, anywhere',
      body: 'BSV Wallet Sync keeps an encrypted copy of all your wallets and payments. Sync is off, so new payments aren’t being saved. Turn it back on to keep your history safe.',
      cta: 'Turn on Sync'
    },
    browser: {
      title: 'Use this wallet in {{browser}}',
      bodyIos:
        'Turn on the Safari extension and a page can ask this wallet to pay. It still asks you first, every time.',
      bodyAndroid:
        'A page in Chrome can ask this wallet to pay. Nothing to turn on, and it still asks you first, every time.',
      ctaIos: 'Show me how',
      ctaAndroid: 'How it works'
    }
  },

  /** The small cards: src/home/SmallCards.tsx. */
  smallCards: {
    spoken: '{{title}}. {{body}}. {{action}}',
    hide: 'Hide {{title}}',
    tour: { title: 'Take the tour', body: 'What everything here does', action: 'Start' },
    seed: { title: 'Save your seed', body: 'Your only way back in', action: 'Back up' },
    sync: { title: 'Turn on Sync', body: 'Your history on any phone', action: 'Turn on' },
    browser: {
      title: 'Use in {{browser}}',
      bodyIos: 'Turn the extension on',
      bodyAndroid: 'Pay on the web',
      actionIos: 'Set up',
      actionAndroid: 'See how'
    }
  },

  /** The stack's controls: src/home/CardStack.tsx. */
  stack: {
    showCard: 'Show card {{n}} of {{total}}',
    previous: 'Previous card',
    next: 'Next card',
    position: 'Card {{n}} of {{total}}'
  },

  /** Back up your keys, from the bottom: src/home/BackupNudge.tsx. */
  backupNudge: {
    title: 'Back up your keys',
    body: 'There’s money in your wallet now. Write down your recovery phrase, so you can get it back if you lose this phone.',
    cta: 'Back up now'
  },

  /** The checklist for a new wallet: src/home/SetupChecklist.tsx. */
  checklist: {
    title: 'Get set up',
    progress: '{{done}} of {{total}}',
    hide: 'Hide the checklist',
    again: 'Again'
  },

  /** The phone removed the wallet key: src/home/WalletKeyLost.tsx. */
  keyLost: {
    title: 'Your phone removed the wallet key',
    body: 'Your Face ID or fingerprint changed, so this phone threw away the key that protects your wallet. Your money is safe. To open the wallet again, restore it with your recovery phrase or two key slices. Vault savings also need one of your YubiKeys.',
    button: 'Restore my wallet',
    confirmTitle: 'Restore this wallet?',
    confirmBody:
      'This clears the wallet from this phone. Next you need your recovery phrase or two key slices. Without them, the wallet can’t be brought back.',
    confirmGo: 'Clear and restore',
    failed: 'The wallet couldn’t be cleared from this phone. Try again.'
  },

  /** One asset on Home: src/home/CoinRow.tsx. */
  coinRow: {
    loading: 'Loading',
    loadingLabel: '{{name}}, loading',
    hiddenLabel: '{{name}}, balance hidden',
    label: '{{name}}, {{own}}',
    labelWorth: '{{name}}, {{own}}, {{worth}}'
  },

  /** The balance hero: src/home/BalanceHero.tsx. */
  balance: {
    label: 'TOTAL BALANCE',
    spokenHidden: 'Total balance, hidden',
    spoken: 'Total balance, {{amount}}',
    hint: 'Shows it in {{unit}}',
    show: 'Show balances',
    hide: 'Hide balances',
    usDollars: 'US dollars'
  },

  /** Home's top bar: src/home/TopBar.tsx. */
  topBar: {
    wallets: 'Your wallets',
    scan: 'Scan to sign in',
    searchLabel: 'Search contacts, transactions and more',
    search: 'Search anything',
    help: 'Help & support'
  },

  /** The wallet switcher and making a wallet: src/home/WalletSwitcher.tsx, Wallets.tsx, useWalletList.ts. */
  wallets: {
    subscriptionNotMade: 'The new wallet couldn’t be made, so your subscription wasn’t confirmed. Try again.',
    numbered: 'Wallet {{n}}',
    switched: 'Switched to {{name}}',
    open: '{{name}}, open',
    tapToOpen: 'Tap to open',
    edit: 'Edit {{name}}',
    import: 'Import wallet',
    create: 'Create new wallet',
    ready: 'Your new wallet is ready. @{{handle}} is being claimed.',
    notMade: 'The new wallet couldn’t be made. Try again.'
  },

  /** Handles: src/handles. */
  handles: {
    notGranted: '@{{handle}} wasn’t granted, so your subscription wasn’t confirmed. {{why}}',
    notGrantedRetry: '@{{handle}} wasn’t granted, so your subscription wasn’t confirmed. Try again.',
    /** Home's card for a handle that needs attention: LapseCard.tsx. */
    lapseCard: {
      noHandle: {
        title: 'Your subscription pays for no handle',
        bodyOld:
          '@{{old}} was released, and {{store}} has since taken a payment for it. You can claim it again while it is still held.',
        bodyNone:
          'Your {{store}} subscription is paid, but this wallet has no handle for it. Open it in {{store}} to end or change it.',
        claimAgain: 'Claim @{{old}} again',
        manage: 'Manage subscription'
      },
      problem: {
        title: '@{{handle}} needs a payment',
        bodyDateFallback:
          'Update your payment details in {{store}} by {{date}} to keep it. After that it is released and this wallet becomes @{{fallback}}.',
        bodyDate:
          'Update your payment details in {{store}} by {{date}} to keep it. After that it is released and this wallet becomes a free handle.',
        bodyFallback:
          'Update your payment details in {{store}} to keep it. After that it is released and this wallet becomes @{{fallback}}.',
        body: 'Update your payment details in {{store}} to keep it. After that it is released and this wallet becomes a free handle.',
        action: 'Update payment'
      },
      ending: {
        titleDate: '@{{handle}} ends on {{date}}',
        titleSoon: '@{{handle}} ends soon',
        bodyFallback:
          'It is yours until then. Renew in {{store}} to keep it; after that this wallet becomes @{{fallback}}.',
        body: 'It is yours until then. Renew in {{store}} to keep it; after that this wallet becomes a free handle.',
        action: 'Renew subscription'
      }
    },

    /** Said once after a release: ReleasedNotice.tsx. */
    released: {
      title: '@{{handle}} was released',
      bodyNowUntil:
        'Its subscription ended. This wallet is now @{{now}}. Until {{until}} only you can buy @{{handle}} back.',
      bodyNow: 'Its subscription ended. This wallet is now @{{now}}. Only you can buy @{{handle}} back for now.',
      bodyUntil: 'Its subscription ended. Until {{until}} only you can buy @{{handle}} back.',
      body: 'Its subscription ended. Only you can buy @{{handle}} back for now.',
      buyBack: 'Buy @{{handle}} back',
      gotIt: 'Got it'
    },

    /** The push, the toast and Home: lapseText.ts. */
    lapse: {
      soon: 'soon',
      renew: '{{handle}} is yours until {{date}}. Renew in {{store}} to keep it.',
      payment: '{{handle}} needs a payment. Update your payment details in {{store}} by {{date}} to keep it.',
      reminder: '{{handle}} is released on {{date}}.',
      releasedFallback:
        '{{handle}} was released. This wallet is now @{{fallback}}. You can buy {{handle}} back until {{date}}.',
      released: '{{handle}} was released. You can buy {{handle}} back until {{date}}.'
    },

    /** Settings → Handles pill: status.ts. */
    pill: {
      free: 'Free',
      paidRenews: 'Paid, renews {{date}}',
      paid: 'Paid',
      endsOn: 'Ends {{date}}',
      ending: 'Ending',
      problem: 'Payment problem'
    },

    /** The yearly plan's badge at checkout: store.ts. */
    deal: {
      monthsFree: '{{months}} months free',
      save: 'Save {{percent}}%'
    },

    /** What this device says before asking the registry: rules.ts. */
    rules: {
      typeHandle: 'Type a handle',
      atMost: 'At most {{max}} characters',
      characters: 'Letters, numbers, . _ and - only',
      edges: 'Start and end with a letter or number',
      needsLetter: 'Needs at least one letter',
      notAllowed: "That handle isn't allowed",
      reserved: 'That handle is reserved',
      looksFree: 'That looks like a free handle. Reroll for one, or pick another name.'
    },

    /** The handle field: HandleField.tsx. */
    field: {
      label: 'HANDLE',
      input: 'Handle',
      taken: 'Already taken',
      tooSimilar: 'Too close to a handle someone has',
      cooldown: 'Recently released; try again later',
      notAvailable: 'Not available',
      suggest: 'Try @{{suggestion}}',
      current: 'That’s your handle now',
      checking: 'Checking…',
      freeOrOwn: 'Free handle · or type your own',
      freeOrOwnNoRerolls: 'Free handle · or type your own · no more rerolls',
      noRerolls: 'No more rerolls',
      tapDice: 'Tap the dice for another',
      paid: '<b>Paid handle</b> · monthly or yearly through {{store}}, 2 months free yearly',
      rerollFree: 'New free handle ({{left}} left)',
      reroll: 'New handle ({{left}} left)'
    },

    /** Get a handle / Change handle: HandleSheet.tsx. */
    sheet: {
      changeTo: 'Change to @{{handle}}?',
      change: 'Change handle',
      get: 'Get a handle',
      nowChange: 'You’re @{{was}} now. People pay you by your handle.',
      nowPaid: 'What people pay you by. A free one, or your own.',
      now: 'What people pay you by.',
      letGo:
        '<b>@{{was}}</b> stops being yours, and payments to it won’t reach you. For {{days}} days nobody else can take it, so you can change back; after that anyone can.',
      renewing: 'Its {{store}} subscription keeps renewing until you cancel it in <link>Manage subscriptions</link>.',
      continueSubscribe: 'Continue to subscribe',
      changeButton: 'Change to @{{handle}}',
      getButton: 'Get @{{handle}}',
      claiming: 'Claiming…',
      changeInstead: 'Change to @{{handle}} instead',
      getInstead: 'Get @{{handle}} instead',
      nowYours: 'You’re @{{name}} now',
      yours: '@{{name}} is yours',
      beingClaimed: '@{{name}} is being claimed',
      letGoToast: 'This wallet’s handle was let go. Pick a new one.'
    },

    /** Claiming with a subscription the store already holds: claimAgain.ts. */
    claimAgain: {
      checking: 'Checking {{store}} for your subscription',
      yoursAgain: '@{{handle}} is yours again',
      storeUnreachable: '{{store}} couldn’t be reached. Try again.',
      notClaimed: '@{{handle}} couldn’t be claimed'
    },

    /** What the claim did, in words: claim.ts, useProfileHandle.ts. */
    claim: {
      keptNamed: '@{{lost}} went to someone else first, so you’re still @{{current}}.',
      keptUnnamed: 'The new handle went to someone else first, so you’re still @{{current}}.',
      pending: 'The registry didn’t answer yet. It’s tried again when you open the app.',
      notRestored:
        '@{{lost}} wasn’t restored. It was let go for the change, and the registry wouldn’t take it back, so this wallet has no handle now. Nothing you paid for is lost: try again.',
      unavailable: 'Handles aren’t available in this build yet.',
      clockAhead: 'This phone’s clock is ahead. Check the date and time, then try again.',
      sameHandle: 'That’s already your handle.',
      invalidHandle: 'That handle isn’t allowed.',
      failed: 'The handle couldn’t be claimed. Check your connection and try again.',
      idle: 'Nothing was sent. Try again.'
    },

    /** The registry's refusals, for people: claim.ts. */
    refused: {
      taken: 'Someone else has that handle.',
      tooSimilar: 'That’s too close to a handle someone already has.',
      cooldown: 'That handle was let go recently, and is held for {{days}} days.',
      reserved: 'That handle is reserved.',
      keyHasHandle: 'This wallet already has a handle.',
      purchaseRequired: 'That handle needs a subscription.',
      purchaseInactive: 'That subscription isn’t active: it has ended, is on hold, or is still being confirmed.',
      purchaseInvalid: 'The store couldn’t confirm that subscription.',
      tierMismatch: 'That subscription is for a handle of a different length.',
      purchaseUsed: 'That subscription already pays for another handle.',
      fallbackUnavailable: 'A free handle to fall back on couldn’t be set aside. Try again.',
      storeUnavailable: 'The store couldn’t be reached to confirm the subscription. Try again in a moment.',
      said: 'The registry said no: {{description}}',
      other: 'The registry turned that handle down.'
    }
  },

  /** Shared UI: src/ui. */
  ui: {
    offline: { title: 'No connection', note: 'Payments you make now will send when you’re back' },
    undo: 'Undo',
    about: 'About {{about}}',
    calendar: {
      from: 'From',
      to: 'To',
      pickDay: 'Pick a day',
      thenLast: 'Then the last',
      previousMonth: 'Previous month',
      nextMonth: 'Next month',
      weekdays: { mon: 'M', tue: 'T', wed: 'W', thu: 'T', fri: 'F', sat: 'S', sun: 'S' }
    }
  }
} as const
