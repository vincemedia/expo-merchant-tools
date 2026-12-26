// Backups, Sync and restore: src/backup, src/sync, src/restore.
//
// Mounted at `backup.` in src/i18n/en.ts, so a key here is read as
// appT('backup.<path>'). See the house rules at the top of src/i18n/en.ts.
export const backup = {
  /** "Phrase or slices?": src/backup/BackupExplainer.tsx. */
  explainer: {
    title: 'Phrase or slices?',
    description: 'Two ways to keep your key. Either opens your wallet; keeping both is safer.',
    good: 'Good',
    watchOut: 'Watch out',
    pickIf: 'Pick this if ',
    seed: {
      tab: 'Phrase',
      what: '12 words in a set order. Type them into BSV Wallet on a new phone and they open your wallet; your wallet data comes back with them.',
      pro1: 'One thing to keep safe, nothing to hand out',
      pro2: 'Quick to type in on a new phone',
      pro3: 'The standard: other wallets understand it too',
      con1: 'Whoever finds the paper can take everything',
      con2: 'Lose it along with your phone and the money’s gone',
      best: 'you have one safe place for a piece of paper, like a safe at home.'
    },
    slices: {
      tab: 'Slices',
      what: 'Your key cut into three slices. Any two open your wallet; one on its own is useless.',
      pro1: 'No single place holds everything',
      pro2: 'Losing one slice is fine',
      pro3: 'A thief who finds one slice gets nothing',
      con1: 'Three things to store, in three places',
      con2: 'Restoring needs two of them to hand',
      best: 'you’d rather not trust one place, or want someone you trust to help you recover.'
    }
  },

  /** The briefing before a key is shown: src/backup/briefing.ts, BriefingCard.tsx. */
  briefing: {
    understand: 'I understand',
    availableSoon: '{{label}} (available in a moment)',
    progress: '{{n}} of {{total}}',
    revealPhrase: 'Reveal your recovery phrase',
    revealSlices: 'Reveal your key slices',
    hold: 'Press and hold to reveal',
    private: {
      title: 'Is your screen private?',
      body: 'Be somewhere private, on your own phone. No cameras, no screen sharing, and no one helping you.',
      button: 'My screen is private',
      promise: 'Keep your screen private'
    },
    what: {
      titlePhrase: 'What is a recovery phrase?',
      titleSlices: 'What are key slices?',
      bodyPhrase:
        '12 words that are your wallet. Whoever has them can open it and everything in it. Protect them like money.',
      bodySlices:
        'Your wallet’s key, split in three. Any two of them open your wallet and everything in it. Protect them like money.',
      promisePhrase: 'Protect your phrase',
      promiseSlices: 'Protect your slices'
    },
    take: {
      title: 'Anyone with it can take your money',
      bodyPhrase:
        'If someone gets your recovery phrase, they can move everything out of your wallet. Nobody can stop it or undo it.',
      bodySlices:
        'If someone gets your key slices, they can move everything out of your wallet. Nobody can stop it or undo it.'
    },
    share: {
      title: 'Never share it',
      bodyPhrase:
        'Not with friends, family, or anyone saying they’re support. BSV Wallet will never ask for your recovery phrase.',
      bodySlices:
        'Not with friends, family, or anyone saying they’re support. BSV Wallet will never ask for your key slices.',
      promise: 'Never share it'
    },
    write: {
      title: 'Write it down',
      bodyPhrase: 'On paper. Don’t take a screenshot, and don’t save it on your phone or computer.',
      bodySlices:
        'Each slice on its own paper, kept in different places. Don’t take screenshots or save them digitally.',
      promise: 'Write it down, not digitally'
    },
    lose: {
      title: 'Don’t lose it',
      bodyPhrase:
        'Your recovery phrase is the way back if you lose this phone. Lose both, and your money is gone for good: nobody can recover it. Changing your Face ID or fingerprint also removes the wallet key from this phone. Then only your recovery phrase brings the wallet back.',
      bodySlices:
        'Your key slices are the way back if you lose this phone. Lose both, and your money is gone for good: nobody can recover it. Changing your Face ID or fingerprint also removes the wallet key from this phone. Then only your key slices bring the wallet back.',
      promise: 'Don’t lose it'
    },
    ready: {
      title: 'Ready?',
      bodyPhrase: 'You know what your recovery phrase is, the risks, and how to keep it safe.',
      bodySlices: 'You know what your key slices are, the risks, and how to keep them safe.',
      button: 'Let’s go'
    }
  },

  /** The words drawn inside the briefing's pictures: src/backup/BriefingArt.tsx. */
  art: {
    recoveryPhrase: 'Recovery phrase',
    cameras: 'Cameras',
    screenSharing: 'Screen sharing',
    someoneHelping: 'Someone helping',
    totalBalance: 'Total balance',
    sentToSomeone: 'Sent to someone else',
    someoneElse: 'Someone else',
    support: '“Support”',
    scamMessage: 'Hi! To check your wallet, please send me your 12 words.',
    scam: 'SCAM',
    friends: 'Friends',
    family: 'Family',
    screenshot: 'Screenshot',
    notesApp: 'Notes app',
    cloud: 'Cloud',
    wallet: 'Wallet',
    walletBack: 'Wallet back',
    private: 'Private',
    writtenDown: 'Written down',
    neverShared: 'Never shared'
  },

  /** The recovery phrase's pieces: src/backup/PhraseParts.tsx. */
  phraseParts: {
    say: 'Say "{{word}}"',
    writingLabel: 'Writing mode, words {{from}} to {{to}}',
    writingWords: 'Words {{from}}–{{to}} of 12',
    closeWriting: 'Close writing mode',
    wroteAll: 'Done, I wrote all 12',
    nextFour: 'Next 4 words',
    largeLabel: 'Recovery phrase, large',
    yourPhrase: 'Your recovery phrase',
    prevTip: 'Previous tip',
    nextTip: 'Next tip',
    tipOf: 'Tip {{n}} of {{total}}'
  },

  /** Encrypt & sync: src/backup/EncryptSync.tsx. */
  encrypt: {
    title: 'Encrypt & sync',
    pm: 'Password manager',
    cloud: 'Cloud storage',
    protect: 'Protect the backup',
    connect: 'Connect',
    connectTo: 'Connect {{name}}',
    connecting: 'Connecting…',
    connectingTo: 'Connecting to {{name}}…',
    intro:
      'We lock your backup with a password, then save it to an app you already use. They can’t read it. Only you can.',
    savedPm: 'Saved as a secure note, next to your passwords.',
    savedCloud: 'Saved as a small encrypted file in your drive.',
    pickPassword: 'Pick a password to lock your backup, so {{name}} can’t read it. Don’t lose it: we can’t reset it.',
    pickPasswordAnon: 'Pick a password to lock your backup, so they can’t read it. Don’t lose it: we can’t reset it.',
    password: 'Password',
    repeatPassword: 'Repeat password',
    hidePassword: 'Hide password',
    showPassword: 'Show password',
    passwordHint: 'At least 8 characters. Longer is stronger.',
    strength1: 'Too short',
    strength2: 'Okay',
    strength3: 'Good',
    strength4: 'Strong',
    mismatch: 'The passwords don’t match.',
    unavailable: 'Not available yet',
    unavailableBody:
      'Saving to {{name}} comes in a later update. Nothing was saved. Your phrase or key slices back this wallet up today.',
    approve: 'You’ll approve access in {{name}}. It opens in a moment.',
    pointScope: 'BSV Wallet can only add and read its own backup in {{name}}, nothing else.',
    pointPassword: 'Your backup password never leaves this phone.',
    syncNotice: 'BSV Wallet Sync already keeps an encrypted copy of your payments and contacts for you.',
    otherWay: 'Back up another way',
    info: {
      pm: {
        title: 'What is a password manager?',
        description: 'A safe for all your passwords.',
        h1: 'One app, all your passwords',
        p1: 'It remembers every password for you and fills them in, so you only need to remember one: the password that opens it.',
        h2: 'Locked tight',
        p2: 'Everything inside is locked before it leaves your phone. Even the company that makes it can’t look inside.',
        h3: 'Why it’s good for your backup',
        p3: 'Your backup sits next to your passwords, on every device you use. Get a new phone, sign in, and it’s there.'
      },
      cloud: {
        title: 'What is cloud storage?',
        description: 'Your files, kept online.',
        h1: 'Files that follow you',
        p1: 'It keeps your files on the internet instead of only on your phone, so they’re still there if your phone is lost or broken.',
        h2: 'You probably have it already',
        p2: 'iPhones come with iCloud Drive and Android phones with Google Drive. Dropbox works on both.',
        h3: 'Why it’s good for your backup',
        p3: 'We lock your backup with your password first, so the file in your drive is useless to anyone else. Only you can open it.'
      }
    }
  },

  /** BSV Wallet Sync: src/sync/SyncSheet.tsx. */
  sync: {
    title: 'BSV Wallet Sync',
    justNow: 'just now',
    minAgo: '{{n}} min ago',
    hourAgo: '{{n}} h ago',
    dayAgo: '{{n}} d ago',
    line: {
      unavailable: 'Not available in this build',
      noSeed: 'Not available: this wallet has no recovery phrase',
      off: 'Off. New payments aren’t being saved.',
      syncing: 'Syncing…',
      offline: 'Waiting for a connection',
      failed: 'Couldn’t sync. Trying again soon.',
      syncedAt: 'Up to date, {{ago}}',
      synced: 'Up to date',
      waiting: 'Starting…'
    },
    on: 'Sync is on',
    off: 'Sync is off',
    offDetail: 'New payments aren’t saved now. Your synced copy stays until you delete it.',
    turnOffTitle: 'Turn off Sync?',
    turnOffBody:
      'Your recovery phrase brings your money back, but not everything: without Sync, some of this wallet’s history and the details it needs to spend change can’t be restored on a new phone.',
    turnOff: 'Turn off',
    keysUnreadable: 'Your wallet’s keys couldn’t be read. Unlock your wallet and try again.',
    deleted: 'Your synced copy was deleted.',
    nothingToDelete: 'There was nothing to delete.',
    deleteFailed: 'Your synced copy couldn’t be deleted. Check your connection and try again.',
    deleteTitle: 'Delete your synced copy?',
    deleteBody:
      'This deletes everything Sync has saved for this wallet and turns Sync off. Your money stays in your wallet.',
    heroTitle: 'Never lose your history',
    heroBody:
      'Sync keeps an encrypted copy of this wallet’s payments, notes and contacts. Get a new phone or reinstall, restore with your recovery phrase or slices, and it all comes back.',
    pointEncrypted: 'End-to-end encrypted with your wallet’s own key. Only your phrase or slices open it.',
    pointFree: 'Free, and on unless you turn it off',
    pointDelete: 'Turn it off and delete it anytime',
    thisWallet: 'Sync this wallet',
    now: 'Sync now',
    planLabel: 'Plan: Free.',
    plan: 'Plan',
    free: 'Free',
    deleting: 'Deleting…',
    deleteCopy: 'Delete synced copy'
  },

  /** What a finished sweep is told as: src/restore/importRoute.ts. */
  sweep: {
    failed:
      'A step failed part-way. Check Activity first, then look again: anything still on the old key is found again.',
    none: 'Nothing moved. The coins are still on the old key, so you can try again.',
    partial: 'Only part of it moved. The rest is still on the old key: look again to bring in what’s left.',
    busy: 'The network was busy. Wait a minute before you look again.',
    tokens_one:
      '{{count}} one-satoshi output looks like a token and stayed where it was. Keep the old key to reach it.',
    tokens_other:
      '{{count}} one-satoshi outputs look like tokens and stayed where they were. Keep the old key to reach them.',
    dust_one: '{{count}} coin was worth less than the fee to move it, and stayed.',
    dust_other: '{{count}} coins were worth less than the fee to move them, and stayed.',
    other_one: '{{count}} output isn’t a plain payment and stayed. Keep the old key.',
    other_other: '{{count}} outputs aren’t a plain payment and stayed. Keep the old key.'
  },

  /** Import's history restore: src/restore/historyRestore.ts. */
  history: {
    failedTitle: 'History not restored',
    failedBody:
      'Sync couldn’t bring back your wallet’s payments and balance. Try again, or open the wallet without them. Without them the wallet may look empty here, but your money is still on the blockchain.',
    skip: 'Continue without history',
    stillFailed: 'Sync still isn’t answering. Try again in a minute.',
    skipped:
      'Your wallet is open, without its history. Your balance and past payments may be missing here. Your money is still on the blockchain.',
    restored: 'Your payments and contacts came back from Sync.',
    restoredUnchecked:
      'Your history came back from Sync, though its newest part couldn’t be checked. It will catch up.',
    noBackup: 'There was no Sync history for this wallet, so it starts fresh.',
    noSeed: 'This wallet has no recovery phrase, so it has no Sync history. It starts fresh.',
    pending: 'Its history may still be on its way. Check your balance and payments in a moment.'
  },

  /** Back up this wallet: src/backup/BackupSheet.tsx. */
  sheet: {
    titleAck: 'Back up',
    titleSlices: 'Key slices',
    titlePhrase: 'Recovery phrase',
    titleVerify: 'Check your backup',
    titleYourSlices: 'Your key slices',
    titleCheckSlices: 'Check your slices',
    titleDone: 'Backup',
    cantConfirm: 'Couldn’t confirm it’s you. Try again when you’re ready.',
    notRecorded: 'Your backup couldn’t be recorded. Check your connection and try again.',
    printCancelled: 'Printing was cancelled. Nothing was saved.',
    cantSplit: 'This wallet’s 24-word phrase can’t be split into slices. Back it up with the phrase instead.',
    twoThings: 'Back up two things',
    needsBoth: 'A new phone needs both.',
    partKey: '1 · YOUR KEY',
    keyLine: 'Opens your wallet. Keep one, or both to be safer. Only you can.',
    showPhrase: 'Show my phrase',
    showSlices: 'Show my slices',
    partData: '2 · YOUR WALLET DATA',
    dataLine: 'Your payments and contacts, which your key alone can’t bring back.',
    onByDefault: 'On by default',
    syncOff: 'Off: turn it on, or keep your own copy below',
    exporting: 'Exporting…',
    export: 'Export a copy',
    exportNote: 'Not encrypted, so keep it somewhere private. Settings › Advanced puts it back.',
    confirming: 'Confirming it’s you…',
    hexIntro:
      'This wallet was restored from a key, so its key is what you write down. Copy it carefully, four characters at a time.',
    wordsIntro: 'Write them down four at a time. Tap the words to see them large.',
    showLarge: 'Show all words large',
    hideAgain: 'Hide again',
    copyPhrase: 'Copy recovery phrase',
    printPhrase: 'Print recovery phrase',
    print: 'Print',
    keepingSafe: 'Keeping it safe',
    writtenIt: 'I’ve written it down',
    writeFour: 'Write them down, 4 at a time',
    pickWords: 'Pick the right words to prove you securely saved your phrase.',
    wordNum: 'Word #{{n}}',
    notWord: 'That’s not word #{{n}}. Check your paper.',
    saving: 'Saving…',
    confirm: 'Confirm backup',
    slicesIntro:
      'Your key, split in three. Any two bring this wallet back.\nEach slice prints as a QR code on its own page.',
    sliceOf: 'Slice {{n}} of 3',
    keepingThemSafe: 'Keeping them safe',
    printSlices: 'Print my 3 slices',
    checkPages:
      'Check the pages before you go on: three slices, each with its QR code. Scanning any two brings this wallet back.',
    allPrinted: 'All 3 slices printed. I’ll keep them in different places.',
    printAgain: 'Print again',
    backedUp: 'Wallet backed up',
    doneSlices: 'Keep each slice in a different place. Any two bring the wallet back.',
    donePhrase: 'Keep your paper somewhere safe. You can see the words again here any time.',
    thisWallet: 'This wallet',
    whereToKeep: 'Where to keep it',
    // lines shown one at a time, under the words
    keepSafe1: 'Check nobody can see your screen, not even over your shoulder or on a camera behind you.',
    keepSafe2: 'Never type them into a website or app, or share them.',
    keepSafe3: 'No one from BSV Wallet will ever ask for them.',
    keepSafe4: 'Don’t take a screenshot. Photos can be accidentally shared.',
    keepSafe5: 'Copied words sit on your clipboard, where other apps can read them. Paper is safer.',
    // a suggested home for each slice
    slicePlace1: 'Keep this one: Paper, at home',
    slicePlace2: 'Keep this one: A password manager',
    slicePlace3: 'Keep this one: Someone you trust',
    // where to keep the slices, and the paper
    sliceHint1: 'Give one to someone you trust, and tell them what it’s for.',
    sliceHint2: 'Don’t keep a slice with your phone, or in your wallet or bag.',
    sliceHint3: 'Plain labels only: nothing that says "crypto" or "wallet".',
    sliceHint4: 'Check once a year that you can still find at least two.',
    storeHint1: 'Keep the paper somewhere only you can reach, like a locked drawer or a safe.',
    storeHint2: 'Don’t keep it with your phone, or in your wallet or bag.',
    storeHint3: 'Write a second copy and keep it somewhere else, in case of fire or flood.',
    storeHint4: 'Don’t label it "crypto" or "wallet". Plain paper gets less attention.',
    storeHint5: 'Never type it into your phone or computer, not even into notes.',
    storeHint6: 'Tell someone you trust where it is, but not what it says.'
  },
  /** Sign in on a new phone, and money from an old wallet: src/restore/ImportWalletSheet.tsx. */
  import: {
    title: 'Import wallet',
    titleDone: 'Wallet imported',
    titleOld: 'Money from an old wallet',
    ownBackup:
      'That is a BSV Wallet backup, and this phone already has a wallet. Import never replaces a wallet. To restore that backup, back this wallet up, then forget it in Settings › Forget wallet.',
    electrumSeed:
      'These words are in ElectrumSV’s own format, which BSV Wallet can’t read. In that wallet, send the coins to your BSV Wallet address, or export a private key and import the key here.',
    unrecognised: 'That isn’t a recovery phrase or private key BSV Wallet recognises. Check the words and their order.',
    // what the pasted text looks like
    looksKey: 'A private key',
    looksPhrase: 'A {{n}}-word phrase',
    looksSlice: 'A key slice',
    looksSlices: '{{n}} key slices',
    // the kinds of thing it takes
    kind: {
      w12: '12-word phrase',
      w24: '24-word phrase',
      key: 'Private key',
      slices: 'Key slices'
    },
    example: {
      w12: 'Show an example 12-word phrase',
      w24: 'Show an example 24-word phrase',
      key: 'Show an example private key'
    },
    scanYourSlices: 'Scan your key slices',
    tapToTry: '{{label}} · tap to try',
    // what the empty field cycles through
    watermarkW12: 'Paste your 12 words…',
    watermarkW24: '…or your 24 words…',
    watermarkKey: '…or a private key…',
    watermarkSlices: '…or scan two key slices',
    watermarkSlicesEg: 'any two of your three QR codes',
    placeholder: '{{what}}\n\nE.g. {{typed}}',
    // the first screen
    headHere: 'Bring your coins in',
    head: 'Bring your wallet back',
    introHere:
      'Paste the recovery phrase or private key of another BSV wallet, or scan a private key’s QR code. Its coins move into the wallet on this phone. Nothing here is replaced.',
    intro:
      'Paste your recovery phrase or private key, or scan two of your three key slices or a private key’s QR code. Words or a key from another BSV wallet work too: their coins move in.',
    whatHave: 'What do you have?',
    kindOfBackup: 'Kind of backup',
    fieldLabel: 'Recovery phrase or private key',
    hideKey: 'Hide the key',
    showKey: 'Show the key',
    keepGoingHex: 'Keep going… a private key is 64 characters',
    keepGoingKey: 'Keep going… this looks like a private key',
    restoreAnyway: 'These are my BSV Wallet words: restore that wallet anyway',
    scanSlices: 'Scan key slices',
    scanQr: 'Scan a QR code',
    scanKeyHere: 'Scan the QR code of a private key from another wallet.',
    // errors and toasts
    biometricRefused: 'Your phone didn’t allow the wallet to be saved. Try again and confirm it’s you.',
    importFailed: 'The wallet couldn’t be imported. Check what you entered and try again.',
    openFailed: 'The wallet couldn’t be opened. Try again.',
    needWallet: 'Make a wallet first. Then import this key from Your wallets › Import wallet, and its coins move in.',
    noNetwork: 'A private key can’t be brought in on this network.',
    wrongNetwork:
      'That key is for {{key}}, and this wallet is on {{wallet}}. Change the network in Settings › Advanced first.',
    keyOnlyUnmovable: 'That key holds only coins that can’t be moved: tokens, or amounts smaller than the fee.',
    keyNoCoins: 'That key has no coins to bring in.',
    keyCheckFailed: 'That key couldn’t be checked right now. Nothing was changed. Check your connection and try again.',
    wordsCheckFailed:
      'Those words couldn’t be checked right now. Nothing was changed. Check your connection and try again.',
    recheckFailed: 'That couldn’t be checked right now. Try again in a minute.',
    notSlice: 'That isn’t a key slice.',
    sliceScanned: 'Slice {{n}} of {{total}} scanned. Scan another. {{hint}}',
    scanOne: 'Scan a key slice or a private key QR code. {{hint}}',
    // nothing found, or nowhere to look
    nothingLeft: 'Nothing is left to bring in',
    noCoinsFound: 'No coins found',
    wordsOnlyUnmovable:
      'These words hold only tokens, or amounts smaller than the fee to move them. Nothing was changed.',
    wordsNoCoins: 'No older wallet holds coins under these words. Nothing was changed.',
    nowhere: 'Nowhere to look',
    oldFromKey: 'This wallet was made from a private key, not from words, so no older wallet kept coins under it.',
    oldNoNetwork: 'Old coins can’t be looked for on this network.',
    nothingFound: 'Nothing found',
    oldOnlyUnmovable:
      'Only tokens, or amounts smaller than the fee to move them, are under these words in an older wallet.',
    oldNoCoins: 'No older wallet holds coins under this wallet’s words.',
    didntFinish: 'That didn’t finish',
    lookFailed: 'The look couldn’t be finished right now. Nothing was changed. Try again in a minute.',
    // looking
    looking: 'Looking for your coins',
    checkingOld: 'Checking old wallets your phrase can open.',
    foundSoFar: 'Found {{amount}} so far',
    takesMinute:
      'This can take a minute. Older wallets keep coins in many places, and each one is checked. Nothing is changed yet.',
    // the preview
    found: 'Found {{amount}}',
    yourWallet: 'your wallet',
    previewRestore:
      'These words are from another wallet. They become your wallet on this phone, and the coins they hold move into it.',
    previewKey: 'This key is from another wallet. Its coins move into {{name}}, and the key itself isn’t kept.',
    previewOld: 'An older wallet kept these coins under this wallet’s words. They move into {{name}}.',
    previewWords:
      'These words are from another wallet. Its coins move into {{name}}. Nothing on this phone is replaced.',
    from: 'From {{name}}',
    coinsFound: 'Coins found',
    feeAbout: 'Network fee, about',
    into: 'Into',
    yourPhoneWallet: 'Your wallet on this phone',
    youGet: 'You get about',
    staysKey_one:
      '{{count}} output stays where it is: tokens, or amounts smaller than the fee. Keep the old key to reach them.',
    staysKey_other:
      '{{count}} outputs stay where they are: tokens, or amounts smaller than the fee. Keep the old key to reach them.',
    staysWords_one:
      '{{count}} output stays where it is: tokens, or amounts smaller than the fee. Keep the old words to reach them.',
    staysWords_other:
      '{{count}} outputs stay where they are: tokens, or amounts smaller than the fee. Keep the old words to reach them.',
    spendsKey:
      'This spends every coin on this key. Don’t use the key again after this: a payment sent to it later doesn’t arrive in this wallet.',
    spendsWords:
      'This spends every coin on these words. Don’t use these words, or the wallet they came from, again after this: a payment sent there later doesn’t arrive in this wallet.',
    bringIn: 'Bring it in',
    // one device
    oneDevice: 'Use this wallet on one device',
    stopPhrase:
      'Stop using this recovery phrase on every other device before continuing. Once restored, use it only on this phone.',
    stopWallet:
      'Stop using this wallet on every other device before continuing. Once restored, use it only on this phone, whether you restore with words, a private key or key slices.',
    multiDevice:
      'Using the same wallet on multiple devices can cause payments and balances to stop working correctly. Keep your recovery backup safe.',
    promisePhrase: 'I will not continue using this recovery phrase on any other device.',
    promiseWallet: 'I will not continue using this wallet on any other device.',
    restore: 'Restore wallet',
    // sweeping, and how it ended
    moving: 'Moving your coins',
    keepOpen: 'Keep BSV Wallet open until this is done.',
    movedSoFar: '{{amount}} moved so far',
    onItsWay: '{{amount}} is on its way in',
    sweptNote: 'Into {{name}}. Network fee: {{fee}}. It shows in Activity, and settles like any payment.',
    lookAgain: 'Look again',
    // restoring
    restoring: 'Restoring your wallet',
    stepSlices: 'Joining your key slices',
    stepWords: 'Checking your {{n}} words',
    stepKey: 'Checking your private key',
    stepFinding: 'Finding your wallet',
    stepHistory: 'Restoring balance and history',
    stepReady: 'Wallet ready',
    historyOf: 'History {{n}} of {{total}}',
    isBack: '{{name}} is back',
    yourWalletCap: 'Your wallet',
    // the lists of paths and transactions
    syncBackup: 'Sync backup',
    syncBackupState: 'Sync backup: {{state}}',
    notBackup: 'Not a backup',
    checking: 'Checking',
    nothing: 'Nothing',
    state: {
      notBackup: 'not a backup',
      checking: 'checking',
      waiting: 'waiting'
    },
    rowState: '{{name}}, path {{path}}: {{value}}',
    foundCoins_one: 'Found {{count}} coin · {{amount}}',
    foundCoins_other: 'Found {{count}} coins · {{amount}}',
    sweeping: 'Sweeping',
    sent: 'Sent',
    failed: 'Failed',
    nothingToMove: 'Nothing to move',
    transaction: 'Transaction',
    transactionOf: 'Transaction {{n}} of {{total}}',
    coinCount_one: '{{count}} coin',
    coinCount_other: '{{count}} coins',
    lineLabel: '{{label}}: {{value}}'
  }
} as const
