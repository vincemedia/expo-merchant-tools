// The Vault, the in-app browser, sign-in requests and connections: src/vault,
// app/vault, src/browser, src/requests, app/requests, app/auth, src/connections,
// src/safariBridge.
//
// Mounted at `vault.` in src/i18n/en.ts, so a key here is read as
// appT('vault.<path>'). See the house rules at the top of src/i18n/en.ts.
export const vault = {
  /** The screen's own name, shown as a header and read out by its info button. */
  title: 'Vault',
  /** Said on the Vault pages and in the move sheet. */
  firstWalletOnly: 'The vault is on the first wallet on this phone only.',

  /** The Vault page: app/vault/index.tsx. */
  page: {
    setupInfo:
      'Your vault keeps savings behind your YubiKeys. Nothing moves out without one of them held to your phone and a touch on its contact.',
    overviewInfo: 'Savings kept apart from everyday spending. Moving money in or out needs one of your YubiKeys.',
    backUpFirst: 'Back up this wallet first. Its recovery phrase is what brings a vault back.',
    connectTitle: 'Connect your YubiKeys',
    connectBody:
      'Your vault opens with a YubiKey. You set up two, one to use and a spare, so keep them somewhere safe.',
    whatsAYubiKey: 'What’s a YubiKey?',
    aboutKeyDescription: 'A small hardware key that proves it’s really you.',
    seeYubikeys: 'See YubiKeys at yubico.com',
    setUp: 'Set up your vault',
    restoreExisting: 'Restore a vault you already have',
    inYourVault: 'IN YOUR VAULT',
    inYourVaultHidden: 'In your vault, hidden',
    inYourVaultAmount: 'In your vault, {{amount}} BSV',
    protectedBy: 'Protected by your YubiKeys',
    recentMoves: 'RECENT MOVES',
    keysAndRecovery: 'Keys and recovery',
    moveIn: 'Move money in',
    takeOut: 'Take money out',
    movedToVault: 'Moved to Vault',
    movedToSpending: 'Moved to spending'
  },

  /** The terms both kinds of vault share, and the choice between them: src/vault/ChooseKind.tsx. */
  choose: {
    terms: 'A vault locks money to your own YubiKeys. Any one of them opens it.',
    title: 'Choose your protection',
    body: 'You make this choice once for this vault.',
    how: 'How it protects you',
    limit: 'What to know',
    use: 'Using it',
    pick: 'Choose it if',
    ecdsa: {
      name: 'ECDSA with a YubiKey',
      line: 'The key never leaves your YubiKey.',
      what: 'What is ECDSA?',
      how: 'ECDSA is the kind of signature that protects most digital money today. Your YubiKey holds the key and never gives it out. Your phone sends it the payment, and the YubiKey sends back a signature. Malware on your phone has no key to steal.',
      limit:
        'A powerful enough quantum computer, or a flaw nobody has made public, could one day break ECDSA. No one is known to be able to do that today.',
      use: 'You enter the key’s PIN and touch the key each time you take money out. You can add or replace keys later.',
      pick: 'You care most about the key staying off your phone.'
    },
    pqc: {
      name: 'Post-quantum',
      line: 'Built to stay safe from quantum computers.',
      what: 'What is post-quantum cryptography?',
      how: 'It is cryptography made to hold up against quantum computers. This vault adds a second signature, built on hashing, to the usual one. Money moves only with both, so breaking ECDSA alone does not open the vault.',
      limit:
        'Your phone makes this signature, not the YubiKey. Secrets are in the phone’s memory for a moment, at setup and each time you take money out. Malware on your phone at that moment could copy them.',
      use: 'One tap of a key takes money out, with no PIN. You choose the keys at setup and can’t add or replace one later. Setup also erases what is in each key’s touch slots.',
      pick: 'You worry more about ECDSA being broken than about malware on your phone.'
    },
    restoreTitle: 'Which vault do you want back?'
  },

  /** What the Vault page tells a person about a YubiKey: src/vault/aboutKey.ts. */
  aboutKey: {
    money: {
      h: 'A key for your money',
      p: 'A YubiKey is a small device made by Yubico, about the size of a house key. It plugs into USB-C or taps against your phone (NFC). On an iPhone only the tap works, so choose keys with NFC if you may ever use one. There’s no battery and nothing to charge.'
    },
    opens: {
      h: 'How it opens your vault',
      p: 'Hold it to the back of your phone or plug it in, enter its PIN, then touch the gold contact when it blinks. That touch is the approval: without the key in your hand, the vault stays shut.'
    },
    safer: {
      h: 'Why it’s safer',
      p: 'The secret inside can’t be copied, phished or read by an app. Even someone with your phone and passcode can’t open the vault without the key.'
    },
    which: {
      h: 'Which one to get',
      p: 'Choose a YubiKey 5 with NFC. A key that only plugs into USB-C does not work on an iPhone. You set up two, so losing one never locks you out: keep the spare somewhere safe.'
    }
  },

  /** Whether this wallet may set up a Vault: src/vault/vaultEligibility.ts. */
  eligibility: {
    noMnemonic:
      'A vault needs a wallet made from a recovery phrase. This wallet was restored from a key, so it can’t have one.',
    unknown: 'Couldn’t check this wallet. Try again.'
  },

  /** What a chain scan tells the person: src/vault/scanView.ts, src/vault/ScanResultView.tsx. */
  scan: {
    button: 'Scan the blockchain for deposits',
    scanning: 'Scanning the blockchain…',
    again: 'Scan again',
    noneTitle: 'No vault found',
    noneBody: 'The blockchain shows no vault deposits for this wallet.',
    apartTitle_one: '1 vault was found but not restored',
    apartTitle_other: '{{count}} vaults were found but not restored',
    apartBody: 'They are set apart below. Nothing was restored from them.',
    unreachableTitle_one: '1 deposit was found that your keys cannot open',
    unreachableTitle_other: '{{count}} deposits were found that your keys cannot open',
    unreachableBody: 'They belong to an earlier setup. Nothing was restored from them.',
    pendingTitle_one: '1 deposit is waiting to confirm',
    pendingTitle_other: '{{count}} deposits are waiting to confirm',
    pendingBody: 'Scan again in a few minutes, once it has confirmed.',
    foundTitle_one: 'Found 1 deposit',
    foundTitle_other: 'Found {{count}} deposits',
    foundBody: 'They are back in your vault. Check your keys before you move money in.',
    incompleteTitle_one: 'Couldn’t check 1 place on the blockchain',
    incompleteTitle_other: 'Couldn’t check {{count}} places on the blockchain',
    incompleteBody: 'Some deposits may not show yet. Nothing was changed. Scan again in a moment.',
    groupsConflict: 'Vaults that fit this wallet',
    groupsApart: 'Set apart. These were not restored.',
    conflictTitle: 'More than one vault fits this wallet',
    conflictBody:
      'Nothing was restored. Restore with one of your keys, so the vault that key opens is the one you get back.',
    needsKeyTitle: 'Vault found',
    needsKeyBody: 'Tap one of its keys to restore it.',
    groupsNeedKey: 'Found on the blockchain. Nothing was restored yet.',
    unreachable_one: '1 deposit was found that none of your keys can open. It belongs to an earlier setup.',
    unreachable_other:
      '{{count}} deposits were found that none of your keys can open. They belong to an earlier setup.',
    ignoredSmall_one: '1 very small payment to your vault address was ignored.',
    ignoredSmall_other: '{{count}} very small payments to your vault address were ignored.',
    // a title and its body (and a third line), read as one run of sentences on the Vault page
    twoSentences: '{{first}}. {{second}}',
    threeSentences: '{{first}}. {{second}} {{third}}',
    // a vault's date: "14 Nov 2026"
    date: '{{day}} {{month}} {{year}}',
    months: {
      jan: 'Jan',
      feb: 'Feb',
      mar: 'Mar',
      apr: 'Apr',
      may: 'May',
      jun: 'Jun',
      jul: 'Jul',
      aug: 'Aug',
      sep: 'Sep',
      oct: 'Oct',
      nov: 'Nov',
      dec: 'Dec'
    },
    groupDeposits_one: '1 deposit, made {{created}}',
    groupDeposits_other: '{{count}} deposits, made {{created}}',
    groupKeys: 'Keys: {{names}}'
  },

  /** How far a scan is: src/vault/scanProgress.ts. */
  progress: {
    checked_one: 'Checked 1 place · {{percent}}%',
    checked_other: 'Checked {{count}} places · {{percent}}%'
  },

  /** Set up with or without a scan: src/vault/setupScan.ts. */
  setupScan: {
    checking: 'Checking the blockchain for your vault…',
    slow: 'A scan can take several minutes. Keep the app open while it runs.',
    // the lines above as one, for the message while a scan runs
    checkingSlow:
      'Checking the blockchain for your vault… A scan can take several minutes. Keep the app open while it runs.',
    scanningSlow: 'Scanning the blockchain… A scan can take several minutes. Keep the app open while it runs.',
    lastScan: 'Last scan: {{when}}',
    restore: 'Restore your vault',
    setUpAnyway: 'Set up a new vault anyway',
    anywayTitle: 'Set up without a full check?',
    anywayBody:
      'We couldn’t check the whole blockchain. If you already have a vault, restore it first. A second vault does not move the money in the first.',
    anywayGo: 'Set up anyway',
    anywayBack: 'Scan again',
    notScannedTitle: 'Set up without a scan?',
    notScannedBody:
      'The blockchain was not checked for an earlier vault. If you already have a vault, restore it first. A second vault does not move the money in the first.',
    notScannedBack: 'Scan first',
    oldScanTitle: 'Set up without a new scan?',
    oldScanBody:
      'The blockchain was last checked on {{when}}. If you made a vault after that, restore it first. A second vault does not move the money in the first.'
  },

  /** Restoring a vault: src/vault/restoreCopy.ts, app/vault/restore.tsx. */
  restore: {
    title: 'Restore your vault',
    intro: 'Your recovery phrase finds your vault on the blockchain. One of your YubiKeys restores it.',
    withKey: 'Restore with a key',
    withKeyBody: 'Hold one of your keys to the phone. The vault that key opens is the one you get back.',
    withKeyTxids: 'Restore from these IDs',
    withKeyTxidsBody: 'Hold one of your keys to the phone. It restores the deposits in those transactions.',
    pinLabel: 'Key PIN',
    useThisOne: 'Use this one',
    restored_one: 'Restored 1 deposit',
    restored_other: 'Restored {{count}} deposits',
    keyChecked: 'Key checked. Your vault is ready.',
    forgetTitle: 'Forget this setup on this phone',
    forgetBody:
      'This removes the vault from this phone only. Your funds stay on the blockchain and a new scan finds them.',
    forgetConfirm: 'Forget',
    forgetDone: 'Setup forgotten on this phone',
    // what the person must do while a key restore runs
    phaseScanning: 'Scanning the blockchain…',
    phaseConnecting: 'Hold your key to the phone.',
    phaseCheckingPin: 'Reading your key…',
    phaseTouch: 'Touch the gold contact on your key when it blinks.'
  },

  /** Restore from a transaction ID: src/vault/txidInput.ts. */
  txid: {
    title: 'Restore from a transaction ID',
    body: 'If the scan can’t read an address, look it up in a block explorer. Paste the ID of each transaction that paid it.',
    label: 'Transaction IDs',
    placeholder: 'One ID per line',
    explorer: 'Look up this address',
    button: 'Restore from these IDs',
    none: 'Paste at least one transaction ID.',
    invalid_one: '1 of those is not a transaction ID. An ID has 64 letters and numbers.',
    invalid_other: '{{count}} of those are not transaction IDs. An ID has 64 letters and numbers.',
    tooMany: 'Use at most {{max}} IDs at a time.'
  },

  /** Which keys are checked on this phone, and what that allows: src/vault/keyStatus.ts. */
  key: {
    checked: 'Checked',
    notChecked: 'Not checked on this phone',
    checkKey: 'Check key',
    checkOneFirst: 'Check one of your keys first. Only a checked key can sign.',
    uncheckedNotice:
      'These keys haven’t been checked on this phone: {{names}}. Check each one before you move money in, or remove it.',
    discardBody: 'The key stays on the YubiKey. You can add it again.',
    fullBody:
      'The vault locks to at most five keys. Remove a key you no longer use. The new key is activated at the same time.',
    stagedStatus: 'Not active yet',
    activateRelock: 'Activate (needs a re-lock)',
    activateEmpty: 'Confirm with one of your keys',
    discardStaged: 'Remove this key',
    activatedToast: 'The new key is active.',
    activateBody: 'The new key can open this vault only after this step.',
    activateWait: 'Checking what the vault holds…',
    dropTitle: 'Leave out unchecked keys?',
    dropBody:
      'These keys haven’t been checked on this phone: {{names}}. The money left in the vault will no longer open with them.',
    dropCheckFirst: 'Check keys first',
    blockedBody: 'A new lock needs two checked keys. Withdraw everything, or add a new key.',
    depositBody: 'Check these keys before you move money in: {{names}}.',
    continueWithout: 'Continue without them',
    checkAnother: 'Check another key',
    addKey: 'Add a key',
    withdrawAll: 'Withdraw everything',
    removeBalanceUnknown: 'The vault’s balance isn’t known yet. Try again in a moment.',
    removeNeedsChecked:
      'Removing this key would leave fewer than two keys checked on this phone. Check another key first, then remove this one.'
  },

  /** Resetting or replacing a key's Vault slot: src/vault/resetGate.ts. */
  reset: {
    affirm: 'Any funds in a vault that uses this key are lost for good if you reset it.',
    checking: 'Checking the blockchain for a vault this key opens…',
    fundsTitle: 'This key opens a vault',
    fundsBody_one:
      '1 deposit ({{amount}}) can be opened with this key. Restore the vault instead of resetting the key.',
    fundsBody_other:
      '{{count}} deposits ({{amount}}) can be opened with this key. Restore the vault instead of resetting the key.',
    restore: 'Restore this vault',
    unknownTitle: 'Couldn’t check the blockchain',
    unknownBody:
      'The key was not changed. Try again. If you reset it without checking, any vault it opens is lost for good.',
    resetAnyway: 'Reset anyway'
  },

  /** Keys and recovery: app/vault/keys.tsx. */
  keys: {
    info: 'The *YubiKeys* that open your vault. Keep at least *two*, so losing one never locks you out. Your recovery phrase brings the vault back to a new phone, but only these keys open it.',
    addKey: 'Add a key',
    tapToForget: 'Tap to forget them',
    tapToRelock: 'Tap to re-lock',
    rowAdded: '{{status}} · added {{date}}',
    rowTap: '{{status}} · tap for choices',
    exportData: 'Export wallet data',
    disableTitle: 'Disable vault',
    disableSub: 'Once it’s empty. Forgets these keys on this phone.',
    renameTitle: 'Rename key',
    keyName: 'Key name',
    proveTitle: 'Prove this key',
    recovery: 'Recovery',
    relockTitle: 'Re-lock your vault',
    activateTitle: 'Activate the new key',
    activateNow: 'Activate now',
    relockNow: 'Re-lock now'
  },

  /** Moving money in and out: src/vault/VaultMoveSheet.tsx. */
  move: {
    title: 'Move money',
    intoVault: 'Into vault',
    outOfVault: 'Out of vault',
    spending: 'SPENDING',
    vault: 'VAULT',
    amountLabel: 'Amount in BSV',
    spendingBalance: 'Spending: {{amount}}',
    vaultBalance: 'In your vault: {{amount}}',
    all: 'All',
    limits: 'At least {{min}} BSV. The network fee is about {{fee}} BSV.',
    keyToTap: 'KEY YOU’LL TAP',
    keyBeingRemoved: 'A key is being removed. Finish that in Keys and recovery first.',
    mainnetOnly: 'Money goes into the vault on mainnet only.',
    waiting: 'Waiting for your key…',
    moveIn: 'Move {{amount}} BSV into vault',
    enterAmount: 'Enter an amount',
    takeAllOut: 'Take everything out',
    takeOut: 'Take {{amount}} BSV out',
    movedIn: 'Moved {{amount}} BSV into your vault',
    movedOut: 'Moved {{amount}} BSV to spending'
  },

  /** How to use this wallet from the phone's browser: src/browser. */
  browser: {
    title: 'Use this wallet in {{browser}}',
    blurbIos: 'Two switches, once. After that any page in Safari can ask this wallet to pay.',
    blurbAndroid: 'Nothing to set up. A page in Chrome can ask this wallet to pay, and you answer here.',
    safariStep1:
      'Follow the clip to <ui>Settings › Apps › Safari › Extensions</ui>, and switch on <ui>BSV Wallet</ui>.',
    safariStep2:
      'Open it and set <ui>Allow Access</ui> to <ui>Always Allow</ui>. Until you do, Safari keeps the wallet hidden from every page.',
    chromeFlow:
      'On a site that takes BSV, choose to pay with this wallet. Chrome hands it over, you approve the request here, and you come straight back.',
    chromeNotify:
      'The first time, Android asks whether this wallet may notify you. That is how it tells you a page is waiting while you are in Chrome. Decline and the request simply waits until you next open the wallet.',
    chromeVersion:
      'Needs Chrome 142 or newer. Android cannot vouch for which site you are really on, so every request shows as unverified, as it does in the clip. Read it before you approve.',
    assure: 'A page can only ask. You approve it here.'
  },

  /** Payment requests: src/requests, app/requests/[id].tsx. */
  requests: {
    callsThemselves: 'Calls themselves “{{name}}”',
    notInContacts: '{{name}} · not in your contacts',
    failed: 'That didn’t go through. Try again in a moment.',
    youRequested: 'You requested from {{who}}',
    requestsYou: '{{who}} requests',
    rowLabel: '{{title}}, {{amount}}, {{subtitle}}',
    // the short state under a request in Activity
    rowStatus: {
      pending: 'Waiting',
      paid: 'Paid',
      declined: 'Declined',
      cancelled: 'Cancelled'
    },
    // the detail screen
    header: 'Request',
    pill: {
      pending: 'Awaiting payment',
      paid: 'Paid',
      declined: 'Declined',
      cancelled: 'Cancelled'
    },
    state: {
      pendingOut: 'Waiting for them to pay',
      pendingIn: 'Waiting for you to pay',
      paidOut: 'Paid',
      paidIn: 'You paid this',
      declinedOut: 'They declined it',
      declinedIn: 'You declined it',
      cancelledOut: 'You cancelled it',
      cancelledIn: 'They cancelled it'
    },
    amountStatus: '{{amount}}, {{status}}',
    claimedPaid: 'They say they’ve paid: not arrived yet',
    factStatus: 'Status',
    factAsked: 'Asked',
    factPaid: 'Paid',
    factClosed: 'Closed',
    factNote: 'Note',
    pay: 'Pay {{amount}}',
    decline: 'Decline',
    remind: 'Remind {{name}}',
    cancelRequest: 'Cancel request',
    declinedToast: '{{name}} will see you declined',
    remindedToast: '{{name}} got a reminder',
    cancelledToast: 'Request cancelled',
    // a request or pay link arriving
    sentPayLink: '{{who}} sent their pay link',
    tapToPay: 'Tap to pay them',
    requestsAmount: '{{who}} requests {{amount}}',
    tapToPayOrDecline: 'Tap to pay or decline it'
  },

  /** Sending a request or your pay link: src/requests/ShareRequestSheet.tsx. */
  share: {
    titleRequest: 'Send request',
    titleLink: 'Send your link',
    description: 'They’ll get it in their BSV Wallet.',
    onePaymentOf: 'One payment of',
    anyAmount: 'Pay me any amount',
    searchPlaceholder: 'Name or @handle',
    searchLabel: 'Search contacts',
    noMatch: 'No one matches “{{query}}”.',
    noContacts: 'No contacts yet. Add someone by their @handle in Contacts.',
    them: 'them',
    pickPeople: 'Pick people',
    sendToOne: 'Send to {{name}}',
    sendToMany: 'Send to {{count}} people',
    sentRequest: 'Request sent to {{who}}',
    sentLink: 'Link sent to {{who}}',
    andOthers_one: '{{first}} and {{count}} other',
    andOthers_other: '{{first}} and {{count}} others',
    missed: '{{missed}} didn’t go through. Try them again.',
    findInActivity: 'You’ll find it in your activity until it’s paid.'
  }
} as const
