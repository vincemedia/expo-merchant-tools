// The top-level app screens that are not about paying (app/settings, app/welcome,
// app/index, app/profile, app/sign-in and the rest), plus src/links, src/nav, src/push,
// src/net and src/theme.
//
// Mounted at `screens.` in src/i18n/en.ts, so a key here is read as
// appT('screens.<path>'). See the house rules at the top of src/i18n/en.ts.
export const screens = {
  /** Settings: app/settings.tsx. (The pane titles are in `settings.panes`, in en.ts.) */
  settings: {
    title: 'Settings',
    info: 'Your *handle* and *backups* sit at the top, then how the app looks, sounds and alerts you. Further down: a CSV or PDF export for your accountant, help, and last, *Advanced*: which network you’re on and the tools for developers.',
    yourWallet: 'Your wallet',
    testnetNoPrice: 'Testnet coins have no price, so totals stay in BSV',
    saveFailed: 'That didn’t save. Try again.',
    sections: {
      account: 'Account',
      backups: 'Backups',
      appearance: 'Appearance',
      notifications: 'Notifications & sounds',
      data: 'Data',
      support: 'Support',
      advanced: 'Advanced'
    },
    rows: {
      handlesValue: '{{count}} in use',
      connectedSitesValue: 'Sites using your wallet',
      backups: 'Backups',
      backupsSummary: '{{sync}} · {{backup}}',
      syncOff: 'Sync off',
      syncOn: 'Sync on',
      syncNoSeed: 'Sync not available',
      backedUp: 'Backed up',
      notBackedUp: 'Not backed up',
      sweep: 'Sweep money from an old wallet',
      darkMode: 'Dark mode',
      displayCurrency: 'Display currency',
      testnetValue: 'BSV (testnet)',
      denomination: 'Denomination',
      hideBalances: 'Hide balances',
      hideBalancesHint: 'Show •••• instead of amounts',
      vaultButton: 'Vault button',
      vaultButtonHint: 'Show Vault in your quick actions',
      paymentAlerts: 'Payment alerts',
      paymentAlertsHint: 'When money arrives or leaves',
      sounds: 'Sounds',
      soundsHint: 'Play a sound when money comes in or goes out',
      phoneNotifications: 'Phone notifications',
      notifyOn: 'On',
      notifyOff: 'Off',
      notifyNotSet: 'Not set',
      livePayments: 'Live payments',
      livePaymentsHint: 'Get paid directly while Receive is open',
      export: 'Export for accounting',
      exportValue: 'CSV or PDF',
      help: 'Help & support',
      why: 'Why BSV Wallet',
      tour: 'Take the tour'
    },
    theme: {
      system: 'Automatic',
      light: 'Light',
      dark: 'Dark'
    },
    toast: {
      balancesHidden: 'Balances hidden',
      balancesHiddenBody: 'Amounts show as •••• until you look again.',
      balancesVisible: 'Balances visible',
      balancesVisibleBody: 'Amounts are shown across the app.',
      alertsOn: 'Payment alerts on',
      alertsOnBody: 'You’ll know the moment money arrives.',
      alertsOff: 'Payment alerts off',
      alertsOffBody: 'You won’t be told when payments arrive.',
      liveOn: 'Live payments on',
      liveOnBody: 'People can pay you directly while Receive is open.',
      liveOff: 'Live payments off',
      liveOffBody: 'Payments still reach you. They arrive when you next open the app.',
      amountsIn: 'Amounts now shown in {{unit}}'
    },
    denomination: {
      description:
        'Whether bitcoin amounts are written in BSV or in satoshis. One BSV is 100 million of them, so only the figures change, never the money.'
    },
    signIns: {
      count_one: '{{count}} website',
      count_other: '{{count}} websites',
      none: 'None'
    }
  },

  /** Onboarding: app/welcome.tsx. */
  welcome: {
    skip: 'Skip',
    screenDot: 'Screen {{n}}',
    settingUp: 'Setting up your wallet',
    gotIt: 'Got it',
    signInPrompt: 'Used BSV Wallet before? <b>Sign in</b>',
    why: {
      easy: {
        title: 'No crypto skills needed',
        body: 'It works like any payment app. Tap, pay, done.'
      },
      fees: {
        title: 'More bang for your buck',
        body: 'Bitcoin SV costs under a cent, however much you send. Cards take about 3% + 30¢.'
      },
      data: {
        title: "We don't want your data",
        body: 'No email, phone number or ID. Nothing to leak or sell, and only you can open your wallet.'
      }
    },
    fees: {
      heading: 'FEES ON A $6 BOX OF EGGS',
      card: 'Card',
      bsv: 'Bitcoin SV',
      cardFee: '47¢',
      bsvFee: 'under 1¢'
    },
    error: {
      refused: 'This phone wouldn’t store the wallet’s key. Try again.',
      failed: 'Couldn’t create the wallet. Try again.',
      notPurchased: 'Your wallet couldn’t be made, so your subscription wasn’t confirmed. Try again.'
    },
    claim: {
      pending: 'Your wallet is ready. @{{handle}} isn’t confirmed yet ({{reason}}); it’ll be tried again.',
      refused: 'Your wallet is ready, but @{{handle}} couldn’t be claimed: {{reason}}.'
    }
  },

  /** Home: app/index.tsx. */
  home: {
    pay: 'Pay',
    getPaid: 'Get paid',
    vault: 'Vault',
    backUp: 'Back up this wallet',
    tour: 'Take the tour',
    recentActivity: 'Recent activity',
    contacts: 'Contacts',
    seeAll: 'See all activity',
    openFailed: {
      title: 'Couldn’t open your wallet',
      body: 'It’s still on this phone. Unlock it to carry on.',
      historyPending: 'Your history didn’t come back from Sync yet.',
      withoutHistory: 'Continue without history'
    }
  },

  /** Your profile: app/profile.tsx. */
  profile: {
    info: 'This is you, as your friends see you. Your *photo* and *@handle*. Make it lovely.',
    editPicture: 'Edit picture',
    copied: '{{handle}} copied',
    copyHandle: 'Copy {{handle}}',
    pending: 'Still being confirmed. It’s tried again when you open the app.',
    changeHandle: 'Change handle',
    getHandle: 'Get a handle',
    handleValue: 'Free, or your own',
    payCode: 'Your pay code',
    payCodeValue: 'Get paid',
    security: 'Security',
    backupPhrase: 'Backup phrase',
    backedUp: 'Backed up',
    notBackedUp: 'Not backed up',
    vault: 'Vault',
    yourData: 'Your data',
    export: 'Export transactions',
    exportValue: 'CSV or PDF',
    forgetThis: 'Forget this wallet',
    forget: 'Forget wallet',
    photoTitle: 'Profile photo',
    imageUpdated: 'Image updated',
    avatarUpdated: 'Avatar updated',
    walletN: 'Wallet {{n}}'
  },

  /** Scan to sign in: app/sign-in.tsx. */
  signIn: {
    title: 'Sign in',
    scanTitle: 'Scan to sign in',
    scanInfo:
      'Signing in to a website? Scan the QR code it shows and your wallet proves it’s you. *No password*, and *no access to your money*.',
    scanHeading: 'Scan a website’s sign-in code',
    scanBody: 'Websites that work with BSV wallets show a code to sign in with. No password needed.',
    whatIs: 'What is Sign in with Web3?',
    openCamera: 'Open camera',
    cameraHint: 'Point at the sign-in code on the website',
    signedIn: 'Signed in to {{domain}}',
    youAre: 'You’re in as <b>{{name}}</b>.\nYou can go back to the website now.',
    you: 'you',
    scanAnother: 'Scan another code',
    notSignedIn: 'Not signed in',
    scanAgain: 'Scan again',
    wantsIn: '{{domain}} wants you to sign in',
    signingInAs: 'SIGNING IN AS',
    thisWallet: 'This wallet',
    willGet: '{{domain}} WILL GET',
    getsIdentity: 'Your public identity, and only what you choose to share',
    getsProof: 'Proof it’s really you, signed by your wallet',
    getsSpend: 'It can spend up to {{amount}} BSV a time ({{daily}} a day) without asking; more always asks you',
    getsNothing: 'No payments without asking you first',
    signing: 'Signing…',
    noAnswer: 'The website didn’t answer. Try a fresh code.',
    didntWork: 'Signing in didn’t work.',
    aboutTitle: 'Sign in with Web3',
    aboutLead: 'Like “Sign in with Google”, except you own the key.',
    about: {
      noPassword: {
        h: 'No password, just your wallet',
        p: 'Instead of making yet another account with a password, you prove who you are with your wallet. It’s the same idea as “Sign in with Google”, but no big company sits in the middle. You own the key.'
      },
      how: {
        h: 'How it works',
        p: 'The website shows a QR code with a one-time puzzle in it. Your wallet solves it by signing it with your identity key, a secret that never leaves your phone. The site checks the signature against your public key. If it matches, it knows it’s you.'
      },
      brc: {
        h: 'So what’s BRC-100?',
        p: 'It’s the open rulebook that lets any BSV app talk to any BSV wallet the same way: asking who you are, asking for a signature, and only getting what you say yes to. Think of it like USB-C, but for wallets and apps.'
      },
      gets: {
        h: 'What the site gets, and what it doesn’t',
        p: 'It gets your public identity and whatever you choose to share. It never gets your recovery phrase, and it can only spend what you allow: the sign-in screen says how much, if anything, it may without asking.'
      },
      safer: {
        h: 'Why it’s safer',
        p: 'There’s no password to leak, guess or reuse. Fake sites have nothing to steal, and you see exactly who’s asking every single time. Plus, one identity works across every app that supports it.'
      }
    }
  },

  /** Settings → Sign-ins: app/sign-ins.tsx. */
  signIns: {
    signedOut: 'Signed out of {{site}}',
    signedOutBody: 'They can’t see your wallet any more.',
    signedOutAll_one: 'Signed out of {{count}} website',
    signedOutAll_other: 'Signed out of {{count}} websites',
    signedOutAllBody_one: 'It can’t see your wallet any more.',
    signedOutAllBody_other: 'They can’t see your wallet any more.',
    emptyTitle: 'No sign-ins yet',
    emptyBody: 'Websites you sign in to with your wallet show up here, so you can sign out of them.',
    connectedNow: 'Connected now',
    signedInWhen: 'Signed in {{when}}',
    signOutOf: 'Sign out of {{site}}',
    signOut: 'Sign out',
    signOutAll: 'Sign out of all websites',
    signInToSite: 'Sign in to a website'
  },

  /** Settings → Connected sites: app/connected-sites.tsx. (The title is `settings.panes.connectedSites`.) */
  connectedSites: {
    emptyTitle: 'No connected sites',
    emptyBody: 'Sites you let use or spend from your wallet show up here. You can remove their access at any time.',
    error: 'Couldn’t load connected sites.',
    notVerified: 'Not verified',
    monthly: 'Up to {{amount}} BSV each month, until you remove it',
    spent: '{{amount}} BSV spent this month',
    noSpending: 'Can use your wallet. No spending allowance.',
    count_one: '{{count}} permission',
    count_other: '{{count}} permissions',
    removeLabel: 'Remove {{site}}',
    confirmTitle: 'Remove {{site}}?',
    confirmBody: 'It loses all access to your wallet, including its monthly spending. It can ask again.',
    removed: '{{site}} removed',
    partial: 'Some of {{site}}’s access is still there. Try again.',
    failed: 'Couldn’t remove {{site}}. Try again.'
  },

  /** Settings → Handles: app/handles.tsx. (The title is `settings.panes.handles`.) */
  handles: {
    infoPaid: 'Every wallet has a free *handle*: what people pay you by. Tap one to copy it.',
    info: 'Every wallet has a *handle*: what people pay you by. Tap one to copy it.',
    inUse: 'IN USE',
    copied: '{{handle}} copied',
    thisWallet: 'this wallet',
    copyThisWallet: '{{handle}}, this wallet. Copy',
    copyHandle: '{{handle}}. Copy',
    noHandleLabel: 'Wallet {{n}}, no handle yet',
    noHandle: 'No handle yet',
    free: 'Free',
    paid: 'Paid',
    owned: 'OWNED',
    oneEach: 'One handle for each wallet',
    ownedBody:
      'Each bought handle has its own subscription. Moving a bought handle to another wallet isn’t available yet.'
  },
  /** Choosing the app icon: app/app-icon.tsx. */
  appIcon: {
    refused: 'This phone didn’t let the icon change',
    unsupported: 'This build of the app can’t change its home-screen icon.',
    devKeeps: 'Your home screen keeps the icon it has: a development build needs it to start the app.',
    shown: 'Your home screen shows it too.'
  }
} as const
