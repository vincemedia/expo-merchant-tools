// Settings rows, feedback, notifications, config, sign-in, receive: src/settings,
// src/feedback, src/notify, src/config, src/signin, src/receive.
//
// Mounted at `prefs.` in src/i18n/en.ts, so a key here is read as
// appT('prefs.<path>'). See the house rules at the top of src/i18n/en.ts.
export const prefs = {
  /** Payment arrived: src/notify/PaymentAlerts.tsx. */
  paidToast: {
    named: '{{name}} paid you',
    anon: 'You got paid',
    justNow: 'Arrived just now',
    withNote: '“{{note}}” · Arrived just now',
    inActivity: 'It’s in your activity now'
  },
  /** Asking for notifications: src/notify/NotifyPrompt.tsx. */
  notifyPrompt: {
    title: 'Notifications',
    heading: 'Get notified when you’re paid',
    body: 'Next, your phone will ask to allow notifications. This lets BSV Wallet tell you the moment a payment arrives, even when the app is closed.'
  },
  /** Why BSV Wallet: src/settings/AboutSheet.tsx. */
  about: {
    title: 'Why BSV Wallet',
    heading: 'Money that moves like a message.',
    sub: 'Faster and cheaper than paying by credit card, and only you hold it.',
    foundOdd: 'Found something odd?',
    versus: {
      cost: { value: '<1¢', label: 'per payment', rival: 'Credit cards:', rivalValue: '3% + 30¢' },
      speed: { value: 'Seconds', label: 'to settle', rival: 'Credit cards:', rivalValue: 'days' },
      details: { value: '0', label: 'personal details', rival: 'Others:', rivalValue: 'email, ID' }
    },
    reasons: {
      instant: { title: 'Instant, like cash', body: 'Money arrives in seconds, any time, anywhere.' },
      cheap: { title: 'Keep more of your money', body: 'Under a cent a payment, not a credit card’s 3% + 30¢.' },
      handle: { title: 'No crypto skills needed', body: 'Pay a handle like @john, not a long address.' },
      yours: { title: 'Yours, and only yours', body: 'No email, phone or ID. Only you hold the keys.' },
      locked: { title: 'Locked to you', body: 'Your phone’s Face ID or passcode guards the keys.' },
      alerts: { title: 'Always in the know', body: 'An alert for every payment, the moment it lands.' }
    }
  },
  /** Help & support: src/settings/HelpSheet.tsx. */
  help: {
    title: 'Help & support',
    description: 'Answers to what people ask most.',
    quickHeading: 'QUICK ANSWERS',
    feedbackTitle: 'Send feedback',
    feedbackBody: 'Tell the team what’s working and what isn’t',
    foundOdd: 'Found something odd?',
    payments: {
      q: 'How long do payments take?',
      a: 'Payments between BSV Wallet users arrive in seconds, any time of day. Activity shows each one’s real status until it’s settled.'
    },
    fees: {
      q: 'What are the fees?',
      a: 'BSV Wallet doesn’t charge you to send or receive. Each payment carries a small network fee, usually well under a cent.'
    },
    safe: {
      q: 'Is my money safe?',
      a: 'Only you hold the keys to your wallet. They’re on this phone, behind its Face ID or passcode, and your recovery phrase or key slices bring them back on another. BSV Wallet can’t see or move your money.'
    },
    newPhone: {
      q: 'How do I move to a new phone?',
      a: 'On the new phone, tap “Used BSV Wallet before? Sign in”, then enter your recovery phrase or scan two of your key slices. Sync brings back your payments and contacts.'
    },
    wrongPerson: {
      q: 'I sent money to the wrong person',
      a: 'Payments can’t be reversed once they’re sent, so ask the person to send it back. A payment still waiting to send can be cancelled from its details in Activity.'
    },
    yubikey: {
      q: 'Which YubiKeys work with my vault?',
      a: 'Use YubiKeys that work by NFC, which you tap on the back of the phone. An iPhone can only read a YubiKey by NFC. A key that only plugs into USB-C works on Android but cannot open your vault on an iPhone. If you might ever use an iPhone, set up at least one NFC key.'
    }
  },
  /** Forgetting every wallet: src/settings/ForgetWalletSheet.tsx. */
  forget: {
    title: 'Are you sure?',
    questionAll: 'Forget all {{total}} wallets on this device?',
    questionOne: 'Forget this wallet on this device?',
    points: {
      safe: { title: 'Your money stays safe.', body: 'It’s on the blockchain, not this phone.' },
      phrase: {
        title: 'The recovery phrase is the only way back.',
        body: 'Its 12 words (or two of its key slices) restore it on any phone, with every wallet made from it.'
      },
      startOver: { title: 'You’ll start over.', body: 'The app returns to the welcome screen.' }
    },
    notBackedUp: 'This wallet isn’t backed up.',
    notBackedUpBody: 'Without its recovery phrase, the money is gone.',
    backUpNow: 'Back up now',
    confirmAll: 'I have backed up the recovery phrase these wallets share',
    confirmOne: 'I have backed up this wallet’s recovery phrase',
    buttonAll: 'Forget all wallets',
    buttonOne: 'Forget wallet',
    toastAll: 'All wallets forgotten on this device',
    toastAllBody: 'Bring them back any time with the recovery phrase.',
    toastOne: 'Wallet forgotten on this device',
    toastOneBody: 'Bring it back any time with the recovery phrase.',
    failed: 'The wallet couldn’t be fully removed from this phone. Try again.'
  },
  /** Forgetting one wallet: src/settings/RemoveWalletSheet.tsx. */
  remove: {
    titleBlocked: '{{name}} can’t be forgotten yet',
    titleAsk: 'Forget {{name}}?',
    body: '{{name}} will be taken off this phone, and your other wallets stay. It holds nothing, and your recovery phrase can bring it back.',
    handleNote: 'Its handle {{handle}} will be released. No one else can claim it for 30 days; after that anyone can.',
    button: 'Forget {{name}}',
    toast: '{{name}} forgotten on this device',
    toastBody: 'Your recovery phrase can bring it back.',
    problem: {
      funds: 'It still holds money or stablecoins. Send them to another wallet first.',
      pending: 'A payment is still going through, or waiting to be sent or credited. Try again once it has settled.',
      network:
        'It also holds money or unfinished payments on another network. Switch it to that network, empty it there, then try again.',
      check: 'This wallet couldn’t be checked, so nothing was removed. Try again.',
      offline: 'Connect to the internet to forget a wallet.',
      handle:
        'Its handle couldn’t be released, or a change to it is still finishing. Check your connection and try again. Nothing was removed.',
      failed: 'This wallet couldn’t be forgotten. Try again.'
    }
  },
  /** Picking the display currency: src/settings/CurrencySheet.tsx. */
  currency: {
    titleAsking: 'Which money?',
    descriptionAsking:
      'Receipts and statements convert bitcoin at the rate of the day. Pick the money you keep your books in. Settings can change it later.',
    title: 'Display currency',
    description: 'Your total balance and conversions are shown in this currency.',
    toast: 'Totals now shown in {{code}}',
    rowLabel: '{{name}}, {{code}}',
    thisPhone: 'This phone · {{code}}'
  },
  /** Export for accounting: src/settings/ExportSheet.tsx, exportSelect.ts, useExport.ts. */
  export: {
    title: 'Export for accounting',
    description: 'This wallet’s payments, as a file to share.',
    headingPeriod: 'PERIOD',
    headingPayments: 'PAYMENTS',
    headingAmounts: 'AMOUNTS',
    headingFormat: 'FORMAT',
    headingRecent: 'RECENT',
    periods: { last30: 'Last 30 days', thisYear: 'This year', allTime: 'All time', custom: 'Custom range' },
    types: { all: 'All payments', received: 'Received', sent: 'Sent' },
    formats: {
      csv: { label: 'Spreadsheet (CSV)', hint: 'Opens in Excel, Numbers or Google Sheets' },
      pdf: { label: 'Statement (PDF)', hint: 'To read, print or send on' }
    },
    inCurrency: 'In {{code}}',
    inMoney: 'In money',
    inBsv: 'In BSV',
    preparing: 'Preparing…',
    counting: 'Counting…',
    nothing: 'Nothing to export',
    exportCount_one: 'Export {{count}} payment',
    exportCount_other: 'Export {{count}} payments',
    ready: 'Export ready',
    saved_one: '{{count}} payment saved as {{format}}.',
    saved_other: '{{count}} payments saved as {{format}}.',
    setsAgain: 'Sets these again',
    showBitcoinOnly: 'Show bitcoin only',
    range: '{{from}} – {{to}}',
    start: 'Start',
    today: 'today',
    recentLine_one: '{{wallet}} · {{count}} payment · {{when}}',
    recentLine_other: '{{wallet}} · {{count}} payments · {{when}}',
    none: 'There are no payments to export',
    failed: 'The export couldn’t be made. Try again.'
  },
  /** The PDF statement and the CSV: src/settings/statement.ts, statementRows.ts, transactionsCsv.ts. */
  statement: {
    documentTitle: 'BSV Wallet statement',
    kind: 'Account statement',
    wallet: 'Wallet',
    period: 'Period',
    network: 'Network',
    networkMain: 'Bitcoin SV mainnet',
    networkTest: 'Bitcoin SV testnet',
    made: 'Made {{date}}',
    received: 'Received',
    sent: 'Sent',
    net: 'Net',
    balanceToday: 'Balance today',
    running: 'Account statement · {{wallet}} · {{period}}',
    thisWallet: 'This wallet',
    columnDate: 'Date',
    columnPayment: 'Payment',
    columnCounterparty: 'Counterparty',
    columnStatus: 'Status',
    fee: 'fee {{amount}}',
    netForPeriod: 'Net for the period',
    paymentCount_one: '{{count}} payment',
    paymentCount_other: '{{count}} payments',
    theStart: 'the start',
    today: 'today',
    range: '{{from}} – {{to}}',
    paymentSent: 'Payment sent',
    paymentReceived: 'Payment received',
    footMade: "Made on this phone by BSV Wallet on {{date}} from this wallet's own record.",
    footPublic:
      'Every payment here is on the public blockchain: the identifier under each one is its transaction, which anyone can look up.',
    footRateToday:
      'Figures in {{currency}} use the rate this phone recorded when a payment was made, and today’s rate where it kept none.',
    footRateEach: 'Figures in {{currency}} are converted at the rate this phone recorded when each payment was made.',
    footBitcoin: 'The bitcoin figure beside each amount is the exact one the blockchain records.',
    footPending: 'Payments still on their way are included and marked.',
    csv: {
      date: 'Date',
      direction: 'Direction',
      description: 'Description',
      counterparty: 'Counterparty',
      counterpartyId: 'Counterparty ID',
      feeSatoshis: 'Fee (satoshis)',
      status: 'Status',
      transactionId: 'Transaction ID',
      received: 'Received',
      sent: 'Sent'
    }
  },
  /** Settings → Advanced: src/settings/AdvancedSection.tsx. */
  advanced: {
    title: 'Advanced',
    description: 'Network, broadcasting and developer tools',
    network: 'Network',
    switching: 'Switching…',
    arc: 'ARC endpoint',
    messageBox: 'Message box server',
    off: 'Off',
    configured: 'Configured',
    autoSpend: 'Auto-spend limit',
    trust: 'Trust network',
    check: 'Check wallet',
    storage: 'Storage',
    checking: 'Checking…',
    importData: 'Import wallet data',
    importing: 'Importing…',
    fromExport: 'From an export',
    debugging: 'Debugging',
    debuggingValue: 'Logs and tasks',
    onNetwork: 'On {{network}} now',
    switchFailed: 'The network didn’t change. Try again.',
    importFailed: 'That file didn’t import.',
    networkDescription: 'Testnet and teratest coins have no value: for trying payments out.',
    arcDescription: 'Where {{network}} transactions are broadcast.',
    needsToken: 'Needs a token',
    customUrl: 'Custom URL',
    apiToken: 'API token',
    optional: 'Optional',
    apply: 'Apply',
    resetDefault: 'Reset to default',
    tokenAgain: 'Enter the API token again for the new endpoint',
    saveFailed: 'That didn’t save. Try again.',
    resetFailed: 'That didn’t reset. Try again.',
    boxDescription: 'Needed to send and receive payments to a handle.',
    serverUrl: 'Server URL',
    useDefault: 'Use the default',
    useNone: 'Use no server',
    spendDescription: 'A connected site can spend up to this much at a time without asking you. 0 turns it off.',
    amount: 'Amount ({{unit}})',
    zeroAmount: '0 {{unit}}'
  },
  /** The icon's name in the list: src/settings/appIcons.ts. */
  appIcons: { dragon: 'Dragon' },
  /** The note to the team: src/feedback/FeedbackHost.tsx. */
  feedback: {
    topics: {
      payments: 'Payments',
      speed: 'Speed',
      design: 'Design',
      missing: 'Something’s missing',
      other: 'Other'
    },
    thanks: 'Thank you!',
    ratingsLater: 'Ratings open once BSV Wallet is in the store.',
    enjoying: 'Enjoying BSV Wallet?',
    askBody: 'Tell us what you think. Your feedback makes BSV Wallet better.',
    love: 'I love it',
    dislike: 'I don’t like it',
    thanksNote: 'Thanks for your feedback',
    thanksNoteBody: 'It goes straight to our team.',
    saveFailed: 'Couldn’t save that',
    saveFailedBody: 'Try again in a moment.',
    titleHelp: 'Send feedback',
    titlePrompt: 'Sorry to hear that',
    bodyHelp: 'What’s working, and what isn’t? It goes straight to our team.',
    bodyPrompt: 'What isn’t working for you? It goes straight to our team.',
    placeholder: 'Tell us more (optional)',
    moreLabel: 'Tell us more',
    send: 'Send feedback'
  },
  /** Reading a sign-in code: src/signin/code.ts. */
  signin: {
    notCode: 'That isn’t a sign-in code.',
    expired: 'This code has expired. Ask the website for a new one.',
    cantUseWhy: 'This code can’t be used: {{reason}}',
    cantUse: 'This code can’t be used.'
  },
  /** The legacy address: src/receive/AddressSheet.tsx. */
  address: {
    title: 'Your BSV address',
    description: 'For a wallet or service that can’t use your pay link.',
    makeFailed: 'Your address couldn’t be made. Try again.',
    testnetWarn: 'Testnet address: don’t send mainnet coins here',
    brought: '{{amount}} brought into your wallet',
    nothingNew: 'Nothing new at this address yet',
    checkFailed: 'The address couldn’t be checked right now. Try again in a moment.',
    copiedTest: 'Address copied. Testnet only, no mainnet coins',
    copied: 'Address copied',
    qrLabel: 'QR code. Tap to copy your address, {{address}}',
    copyLabel: 'Copy your address, {{address}}',
    note: 'BSV only. Payments arrive on their own. This address stays the same, so you can share it once and use it again. Older addresses still work.',
    noteTest:
      'A testnet address. BSV only. Payments arrive on their own. This address stays the same, so you can share it once and use it again. Older addresses still work.',
    receivedHere: '{{amount}} received here',
    checking: 'Checking…',
    checkNow: 'Check for payments now'
  },
  /** What the setup recording shows, for a screen reader: src/config/setupClips.ts. */
  setupClip: {
    ios: 'A recording of the walk through Settings to Apps to Safari to Extensions, each row ringed as it is tapped',
    android:
      'A recording of a page in Chrome being paid from this wallet: the page asks, the wallet shows what is being requested, you approve, and the browser comes back'
  }
} as const
