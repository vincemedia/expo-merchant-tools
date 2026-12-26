// Printed and shared artwork: src/print, src/art, src/tour.
//
// Mounted at `print.` in src/i18n/en.ts, so a key here is read as
// appT('print.<path>'). See the house rules at the top of src/i18n/en.ts.
//
// A string with `\n` in it is set on that many lines of a drawing (a printed
// note, a label, a hint on the tour) where the words cannot wrap by
// themselves: a translation moves the breaks to suit its own words.
// A string with `<b>…</b>` is a sentence with a bold part (the printed page
// is HTML, so the tag is kept as it is there).
export const print = {
  /** Shared by the printed notes, pages and labels: src/print. */
  recoveryPhrase: 'Recovery phrase',
  sliceTitle: 'Key slice {{n}} of {{total}}',
  printId: 'Print ID {{id}}',
  defaultWalletName: 'Wallet {{n}}',

  /** The design picker's cards: src/print/document.ts, src/print/designs.ts. */
  designs: {
    minimal: { name: 'Minimal', blurb: 'White and clean, easy on ink' },
    satoshi: { name: 'Satoshi', blurb: 'The original gold coin on a sunburst' },
    classic: { name: 'Classic', blurb: 'The tri-fold paper wallet, in warm yellow' },
    banknote: { name: 'Banknote', blurb: 'Woven bands and a rosette, like a note' },
    dragon: { name: 'Dragon', blurb: 'A great engraved dragon behind it all' },
    certificate: { name: 'Certificate', blurb: 'A framed certificate with a medallion' },
    plain: { name: 'Full page', blurb: 'A whole page each, with the most to read' }
  },

  /** The tri-fold note's drawing: src/print/designs.ts. */
  note: {
    walletId: 'WALLET ID',
    payInCheck: 'Pay in & check',
    sliceSafe: 'Safe to show. Scanning it pays this\nwallet; it can’t spend from it.',
    seedSafe: 'Safe to show. It can’t spend.',
    derivation: 'DERIVATION · BIP39, NO PASSPHRASE',
    wallet: 'Wallet',
    keys: 'Keys',
    privileged: 'Privileged',
    moreWallets: "+{{rest}} more: m/0'/n' and m/1'/n', n = 0–{{last}}",
    phraseEyebrow: 'RECOVERY PHRASE · {{n}} WORDS',
    scanOrType: 'Scan to\nrestore, or\ntype the\n{{n}} words.',
    keepFolded: 'Keep\nfolded.',
    neverPhotograph: 'Never\nphotograph.',
    sliceEyebrow: 'KEY SLICE {{n}} OF {{total}}',
    scanThisAndOne: 'Scan this and one other slice to restore.',
    sliceWord: 'Key slice',
    ofTotal: 'of {{total}}',
    sliceSub: 'Any two of three bring your wallet back',
    seedSub: 'Every wallet on your phone, folded inside',
    label: 'LABEL',
    toRestore: 'To restore',
    restoreSlice: 'Open BSV Wallet, tap Sign in, then\nScan key slices, and scan any two.',
    restoreSeed: 'Open BSV Wallet, tap Sign in, then\ntype or scan your {{n}} words.',
    private: 'PRIVATE',
    footSlice: 'Slice {{n}} of {{total}}',
    footSeed: 'Seed phrase backup'
  },

  /** The printed page around the notes, and the plain design: src/print/document.ts. */
  page: {
    foldCover: 'Cover',
    foldPublic: 'Public',
    foldPrivate: 'Private',
    foldPrivateSmall: 'private',
    foldInside: 'inside',
    foldLabelIt: 'Label it',
    foldAndKeep: 'and keep',
    foldItSafe: 'it safe',
    cutHeading: 'Cut it out, fold it, label it',
    cut1: 'Cut along the solid lines, all the way to the edges of the paper.',
    cut2: 'Fold the <b>right</b> third in, over the middle, at the dashed marks: the private part is now inside.',
    cut3: 'Fold the <b>left</b> third back, behind the middle, so the cover faces out.',
    cut4Slice: 'Write a label on the cover in plain words, and keep it apart from your other slices.',
    cut4Seed: 'Write a label on the cover in plain words, and keep it somewhere only you can reach.',
    keepSlice:
      'This page holds your key slice {{n}} of {{total}}. Anyone with two slices can take your money: keep it like cash, and never photograph or upload it. Throw the offcuts away.',
    keepSeed:
      'This page holds your recovery phrase. Anyone with it can take your money: keep it like cash, and never photograph or upload it. Throw the offcuts away.',
    printed: 'Printed {{date}}',
    kindSlice: 'Key slice backup · bsvwallet.app',
    kindSeed: 'Recovery phrase backup · bsvwallet.app',
    ledeSlice: 'Any {{needed}} of your {{total}} slices bring your wallet back. One on its own can’t.',
    ledePrintId: '<b>Print ID {{id}}</b>. Only slices with the same Print ID work together.',
    scanToRestore: 'Scan to restore',
    scanThisCode: 'Scan this code, and one other slice, in BSV Wallet.',
    sliceCode: 'Slice code',
    walletIdTitle: 'Wallet ID',
    walletNoteSlice:
      'The same on every print of this wallet. It can’t spend: scanning it pays this wallet. To match slices, use the Print ID.',
    walletNoteSeed: 'Safe to show: scanning it pays this wallet. It can’t spend.',
    bringSlice: 'Bring your wallet back',
    bringSeed: 'Bring your wallets back',
    getApp: 'Get BSV Wallet on any phone and open it.',
    stepSignInSlice: 'Tap <b>Sign in</b>, then <b>Scan key slices</b>.',
    stepScanSlices: 'Scan any {{needed}} of your {{total}} slices.',
    comesBackLegacy:
      'Your everyday balance comes back. These are older slices. With two of them, one of your vault’s YubiKeys and its PIN, your vault can be opened too, so keep them safe.',
    comesBack: 'Your wallet comes back, with its balance and history.',
    stepSignInSeed: 'Tap <b>Sign in</b>, then type the {{n}} words or scan the code.',
    walletsComeBack: 'Your wallets come back, with their balances and history.',
    keepSafe: 'Keep it safe',
    keepSlice1: 'Keep each slice in a different place.',
    keepSlice2: 'Two slices together can spend your money: keep this page as safe as cash.',
    keepSlice3: 'Never photograph, scan or upload it.',
    keepSlice4: 'Give one to someone you trust, and tell them what it’s for.',
    keepSlice5: 'Once a year, check you can still find two.',
    ledeSeed: 'These {{n}} words are every wallet on your phone. Anyone who has them can take your money.',
    codeTitle: 'The same words, as a code',
    codeNote: 'Scan it in BSV Wallet instead of typing the words. It’s as private as the words themselves.',
    derivationTitle: 'Derivation · BIP39 seed, no passphrase · BIP32 hardened paths',
    colWallet: 'Wallet',
    colKeys: 'Keys',
    colPrivileged: 'Privileged key',
    keepSeed1: 'Keep this page somewhere only you can reach, like a safe.',
    keepSeed2: 'Never photograph, scan or upload it, or type the words into a website.',
    keepSeed3: 'No one from BSV Wallet will ever ask for them.',
    keepSeed4: 'Once a year, check you can still find it.',
    footSeed: 'Recovery phrase · {{n}} words',
    labelName: 'Label',
    labelHint:
      'Where it lives or who has it, in plain words: “Desk drawer”, “Sam”. Nothing that says crypto or wallet.',
    numberWords: { zero: 'zero', one: 'one', two: 'two', three: 'three' }
  },

  /** What a label for a label printer says: src/print/labelPlan.ts, src/print/LabelView.tsx. */
  labels: {
    neverPhotograph: 'Never photograph',
    wordsRange: 'Words {{from}}–{{to}}',
    theWords: 'The {{n}} words',
    phraseQrTitle: 'The phrase as a QR code',
    phraseQrSub: 'Scan to restore all {{n}} words',
    acceptedTitle: 'BitcoinSV Accepted Here',
    walletsTitle: 'Wallets on this phrase',
    goesWith: 'Recovery phrase · {{part}}',
    sliceBig: 'Slice\n{{n}} of {{total}}',
    sliceSub: 'Any two bring your wallet back',
    wordsHead: 'WORDS {{from}}–{{to}} OF {{total}}',
    phraseHead: 'RECOVERY PHRASE',
    set: 'SET {{set}}',
    setPart: 'SET {{set}} · {{part}}',
    orPay: 'or pay <b>{{handle}}</b>',
    walletsNote: 'The phrase ({{goesWith}}) restores every one · Safe to share: no keys here',
    colWallet: 'WALLET',
    colKeys: 'KEYS',
    colPrivileged: 'PRIVILEGED',
    moreWallets: "+{{rest}} more: m/0'/n' and m/1'/n'",
    seedNote: 'BIP39 seed, no passphrase',
    seedNoteTag: 'BIP39 seed, no passphrase · “{{tag}}”',
    size62: '62 mm roll'
  },

  /** Choosing a design and making labels: src/print/DesignSheet.tsx, LabelPrinterPanel.tsx, StickerSheet.tsx. */
  sheet: {
    chooseDesign: 'Choose a design',
    labelPrinter: 'Print on label printer',
    descLabelsSlice: 'A 50 × 30 mm label for each slice, in black and white.',
    descLabelsSeed: 'Two 50 × 30 mm labels for your phrase, in black and white, and any stickers you add.',
    descDesignsSlice:
      'Each slice prints on its own page, to cut out and fold. Every design prints well in black ink alone.',
    descDesignsSeed:
      'Your phrase prints on one page, to cut out and fold. Every design prints well in black ink alone.',
    advanced: 'Advanced options',
    advancedInfo:
      'Add labels: a name for each page, printed where you’d write one by hand. Print on label printer: 50 × 30 mm black-and-white images for thermal printers like Niimbot.',
    addCustomLabel: 'Add custom label',
    addLabels: 'Add labels',
    customBlurb: 'Your own text, like “piggy bank”',
    labelsBlurbSlice: 'Printed on each slice, where you’d write one by hand',
    labelsBlurbSeed: 'Printed on the page, where you’d write one by hand',
    labelsHint: 'Plain words, like “Desk drawer” or “Sam”: nothing that says crypto or wallet.',
    labelPrinterBlurb: '50 × 30 mm labels in black and white, for thermal printers like Niimbot',
    acceptedSticker: 'Accepted here sticker',
    acceptedBlurb: 'A QR code anyone can scan to pay you. Safe to share.',
    shopName: 'Shop name (optional)',
    walletsSticker: 'Wallets sticker',
    walletsBlurb: 'Every wallet this phrase restores, with its paths. Safe to share.',
    introSlice:
      'A label for each slice, as an image to print at <site>labelprint.bsvb.net</site> or from your label printer’s app.',
    introSeed:
      'The words, then the QR code, as images to print at <site>labelprint.bsvb.net</site> or from your label printer’s app.',
    printSlices: 'Print my 3 slices',
    printPhrase: 'Print my phrase',
    labelFor: 'Label',
    labelForSlice: 'Label for slice {{n}}',
    yourLabels: 'Your labels',
    makeLabels: 'Make labels',
    labelsFailed: 'The labels couldn’t be made. Try again.',
    printThem: 'Print them at <site>labelprint.bsvb.net</site> or from your label printer’s app.',
    printIt: 'Print it at <site>labelprint.bsvb.net</site> or from your label printer’s app.',
    labelsSecret:
      'Every label shows the same Print ID. Only labels with the same Print ID work together. The images are deleted from this phone when you close this.',
    sizeHeading: 'SIZE',
    moreSizes: 'More sizes',
    yourSticker: 'Your sticker',
    makeSticker: 'Make sticker',
    stickerIntro: 'Print it at <site>labelprint.bsvb.net</site>'
  },

  /** Print again, and slices that do not belong together: src/print/sliceCopy.ts. */
  slice: {
    printAgainTitle: 'Print a new set?',
    printAgainBody:
      'A new print makes a new set with a new Print ID. Pages from the old print will not work with the new ones. Destroy the old pages once the new ones are safe.',
    printAgainGo: 'Print a new set',
    scanHint: 'Use slices with the same Print ID.',
    walletHere:
      'That is a key slice, and this phone already has a wallet. A slice never replaces it. To restore from your slices, back this wallet up, then forget it in Settings › Forget wallet.',
    mixedSet:
      'Those slices don’t make a wallet together. They are probably from different prints. Check that every slice shows the same Print ID.',
    duplicate: 'You’ve scanned that slice already. Scan another one.',
    printMismatch: 'These slices are from different prints and do not combine. Use slices with the same Print ID.',
    differentWallet: 'That slice is from a different wallet.'
  },

  /** The pictures in the intro and the empty screens: src/art. */
  art: {
    backedUp: 'Backed up',
    email: 'Email',
    ads: 'Ads',
    phoneNumber: 'Phone number',
    tracking: 'Tracking',
    idScan: 'ID scan',
    onlyYouHold: 'Only you\nhold the key',
    yourMoney: 'Your money',
    yourData: 'Your data',
    nothingShared: 'Nothing shared',
    tapAndPay: 'Tap and pay',
    underOneCent: 'Under 1¢ fees',
    safeForSavings: 'Safe for savings',
    paid: 'Paid',
    savings: 'Savings',
    storedSafely: 'Stored safely',
    onlyYouCanOpen: 'Only you can open it',
    unlocked: 'Unlocked',
    unlocking: 'Unlocking…',
    getPaid: 'Get paid',
    paidByCard: 'Paid by card',
    paidWithBsv: 'Paid with Bitcoin SV',
    connectWallet: 'Connect wallet',
    tapHere: 'Tap here',
    slicesJoined: 'Key slices joined into your key',
    slicesScanned: '{{n}} of {{total}} key slices scanned',
    keyWhole: 'Your key is whole again'
  },

  /** The Home tour and its video: src/tour. */
  tour: {
    yourWallets: 'Your wallets',
    signIn: 'Sign in',
    findAnything: 'Find anything',
    getHelp: 'Get help',
    payAndGetPaid: 'Pay & get paid',
    searchFilter: 'Search & filter\npayments',
    yourPeople: 'Your people',
    addWallet: 'Add a wallet',
    homeTour: 'Tour of the Home screen',
    skip: 'Skip',
    stepOf: 'Step {{n}} of {{total}}',
    video: 'Tour video',
    loadingVideo: 'Loading the video',
    expandVideo: 'Expand tour video',
    closeVideo: 'Close tour video',
    hideSubtitles: 'Hide subtitles',
    showSubtitles: 'Show subtitles',
    minimise: 'Minimise to picture in picture',
    reviewsLater: 'Reviews open once BSV Wallet is in the store',
    enjoying: 'Enjoying BSV Wallet?',
    rate: 'Rate BSV Wallet',
    reviewBody: 'A review helps other people find it, and tells us what to make better.',
    fiveStars: 'Five stars',
    leaveReview: 'Leave a review',
    watchAgain: 'Watch again'
  }
} as const
