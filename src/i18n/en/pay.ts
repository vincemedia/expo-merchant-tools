// Paying and getting paid: app/send.tsx, app/pay.tsx, app/receive.tsx, src/pay,
// src/state and src/onboarding.
//
// Mounted at `pay.` in src/i18n/en.ts, so a key here is read as
// appT('pay.<path>'). See the house rules at the top of src/i18n/en.ts.
export const pay = {
  /** The amount's unit, said by the button beside the field: Pay, Get paid. */
  amount: {
    switchTo: 'Switch the amount to {{unit}}',
    currency: 'Currency: {{unit}}'
  },

  /** Pay: app/send.tsx. */
  send: {
    title: 'Pay',
    about:
      'Pick someone, tap in an amount, and off it goes. Money lands in *seconds* and the fee is *less than a cent*.',
    scanHint: 'Opens the camera to scan their code',
    searchPlaceholder: 'Name, @handle or address',
    whoToPay: 'Who to pay',
    pasteLabel: 'Paste what you copied',
    paste: 'Paste',
    payThisAddress: 'Pay this address',
    contacts: 'CONTACTS',
    yourPeople: 'YOUR PEOPLE',
    onWallet: 'ON BSV WALLET',
    onNetwork: 'ON THE NETWORK',
    checking: 'Checking this address…',
    noOne: 'No one by that name or handle.',
    hint: 'Type someone’s @handle, or paste their pay link or address.',
    /** the line under a name: a key or an address cut short */
    identityKey: 'Identity key · {{key}}',
    addressDetail: 'Address · {{address}}',
    badgeKey: '{{badge}} · {{key}}',
    otherNetwork: 'A {{theirs}} address. This wallet is on {{ours}}.',
    badAddress: 'That address isn’t valid. Check it and try again.',
    badLink: 'That isn’t a link BSV Wallet can pay.',
    keyUnverified: 'Couldn’t check this person’s saved key. Try again.',
    notSaved: 'That couldn’t be saved. Try again.',
    /** how much */
    payName: 'Pay {{name}}',
    amountIn: 'Amount in {{unit}}',
    payAmount: 'Pay {{amount}}',
    available: 'Available: {{available}}',
    sendAllLabel: 'Available: {{available}}. Send it all',
    chooseCurrency: 'Choose currency',
    wrongCoin: 'Not the coin they asked for',
    tokenNotHeld: 'This request is for a token this wallet doesn’t hold. You can still pay them in BSV.',
    from: 'From: <b>{{name}}</b>',
    fromLabel: 'From {{name}}. Change wallet',
    enterAmount: 'Enter an amount',
    notEnough: 'Not enough balance',
    review: 'Review payment',
    payFrom: 'Pay from',
    payFromLead: 'The wallet this payment comes out of.',
    payingFrom: 'Paying from {{name}}',
    /** review */
    confirmTitle: 'Send Payment',
    send: 'Send Payment',
    you: 'You',
    everything: 'Everything',
    aboutLessFee: 'About {{amount}}, less the network fee',
    paidFrom: 'Paid from your {{ticker}} balance',
    descriptionPlaceholder: 'Description:',
    description: 'Description',
    fee: 'Wallet fee',
    feeValue: '< 1 cent',
    total: 'Total',
    wholeBalance: 'Your whole balance',
    arrives: 'Arrives',
    arrivesLive: 'Live, if they’re on Receive',
    arrivesSeconds: 'In seconds',
    arrivesAccepted: 'As soon as their wallet accepts it',
    arrivesNetwork: 'Once the network has it',
    deliveredTo: 'Delivered to',
    differentNetwork: 'Different network',
    mayBeSent: 'May have been sent',
    notSent: 'Not sent',
    notSentYet: 'Not sent yet',
    /** done */
    payment: 'Payment',
    sentTo: 'Sent to {{name}}',
    sentToLine: 'Sent to {{name}}.',
    payAgain: 'Pay again',
    downloadReceipt: 'Download receipt',
    receiptFailed: 'The receipt couldn’t be made. Try again.',
    /** what is said when a payment is made: src/pay/useSendPayment.ts */
    pendingRow:
      'A payment to this address may already be on its way. Open it in Activity to retry or cancel. Don’t pay again.',
    noTokensToAddress: 'Tokens can’t be sent to this address. Send BSV instead.',
    earlierPaymentsCheck: 'Couldn’t check your earlier payments. Nothing was sent. Try again.',
    sentToWallet: 'Sent to their wallet. It’s theirs in seconds.',
    sentWaitsNamed: 'Sent. {{name}} will get it when they next open their wallet.',
    sentWaits: 'Sent. They will get it when they next open their wallet.'
  },

  /** A legacy paymail recipient: src/pay/paymailRecipient.ts. */
  paymail: {
    unreachableAddress: 'Couldn’t reach this address. Check your connection.',
    unsecured: 'This address isn’t on a secured domain, so the wallet can’t pay it.',
    noCapabilities: 'This address can’t receive from this wallet.',
    notSentFallback: 'Not sent. Try again.',
    maybeSentGeneric: 'This payment may have been sent. Open it in Activity to check. Don’t pay again.',
    maybeSentUnclear:
      'Their wallet didn’t answer clearly, so it may have been sent. The wallet keeps trying. Open it in Activity to retry or cancel. Don’t pay again.',
    notSent: {
      sendAllUnsupported: 'Pick an amount. This address can’t take “send all”.',
      invalidPaymail: 'That address isn’t valid. Check it and try again.',
      unreachable: 'Couldn’t reach their wallet. Nothing was sent.',
      refused: 'Their wallet turned the payment down. Nothing was sent.',
      invalidDestination: 'Their wallet gave bad payment details. Nothing was sent.',
      mintFailed: 'The payment couldn’t be made. Nothing was sent.',
      invalidAmount: 'Enter a valid amount.',
      recipientRefused: 'Their wallet refused the payment. Your money is unlocked.'
    },
    maybeSent: {
      alreadyDelivered: 'Their wallet already has this payment, so it can’t be cancelled. The wallet is finishing it.',
      abortFailed:
        'Their wallet refused the payment, but your money isn’t unlocked yet. The wallet keeps trying. Open it in Activity to retry or cancel.'
    },
    sentNote: 'Sent to their wallet. They have it now.',
    broadcastPendingNote: 'Their wallet has it. The wallet is still telling the network.'
  },

  /** Retry or cancel an unsent paymail payment: src/pay/paymailRowActions.ts. */
  paymailRow: {
    cancelled: 'Payment cancelled. The money is back in your wallet.',
    alreadySent: 'It was already sent, so it can’t be cancelled.',
    statusUnavailable: 'Couldn’t check the network, so the payment was kept. Try again in a moment.',
    abortFailed: 'Cancel didn’t work yet, so the payment was kept. The wallet keeps trying.',
    cancelGeneric: 'The payment couldn’t be cancelled. Try again in a moment.',
    retried: 'Tried again. The status updates in a moment.',
    refused: 'Their wallet refused this payment, so trying again won’t help. Cancel it to get the money back.',
    rowGone: 'This payment has already changed. Check its status in Activity.',
    retryGeneric: 'The payment couldn’t be retried. Try again in a moment.'
  },

  /** Scan & pay: app/pay.tsx. */
  scan: {
    title: 'Scan & pay',
    hint: 'Point at the code on their screen or the till',
    cantPay: 'That code isn’t one BSV Wallet can pay.',
    badRequest: 'Invalid or expired merchant payment request.'
  },

  /** Before the phone asks for Bluetooth and Wi-Fi: src/pay/NearbyExplainer.tsx. */
  explainer: {
    titlePay: 'Pay by holding your phone near',
    titleReceive: 'Get paid by holding your phone near',
    lead: 'Your phone will ask for two kinds of access next. Here’s what each one is for.',
    bluetooth: {
      name: 'Bluetooth connectivity',
      why: 'Carries the payment to the phone beside you.'
    },
    wifi: {
      name: 'Wi-Fi connectivity',
      why: 'Carries it over the local network, not the internet.'
    },
    notePay: 'Only used while Scan & pay is open. Nothing is paid without you confirming it.',
    noteReceive: 'Only used while Nearby is open, and only to reach the phone in front of you.'
  },

  /** Paying a phone beside you: src/pay/NearbyConfirm.tsx, src/pay/NearbyPayScreens.tsx. */
  nearby: {
    title: 'Pay nearby',
    amountIn: 'Amount in {{unit}}',
    sendAllLabel: 'Available: {{available}}. Send it all',
    paidFromAll: 'Paid from your BSV balance · <u>{{available}} available</u>',
    paidFrom: 'Paid from your {{ticker}} balance · {{available}} available',
    descriptionPlaceholder: 'Description:',
    description: 'Description',
    fee: 'Wallet fee',
    feeValue: '< 1 cent',
    total: 'Total',
    arrives: 'Arrives',
    arrivesValue: 'In seconds, phone to phone',
    send: 'Send Payment',
    sending: 'Sending',
    sendingToPhone: 'Sending to their phone…',
    showCode: 'Show this code',
    letThemScan: 'Let {{name}} scan it to take <b>{{amount}}</b>',
    holdSteady: 'Hold it steady: the code plays through a few frames.',
    theyScanned: 'Done, they’ve scanned it',
    payment: 'Payment',
    toName: 'to {{name}}',
    toThem: 'to them',
    figureTo: '{{figure}} to {{name}}',
    trySaving: 'Try saving again',
    showCodeInstead: 'Show a code instead',
    checkWallet: 'Check your wallet',
    received: 'Payment received',
    fromName: 'from {{name}}',
    notCredited: 'Not in your wallet yet. Check Activity before handing anything over.',
    creditedOffline: 'In your wallet. Received offline, so it goes to the network once you’re online.',
    credited: 'In your wallet.',
    crediting: 'Adding it to your wallet…'
  },

  /** The card that turns over once a payment is done: src/pay/FlipCard.tsx. */
  flipCard: { hint: 'Turn the card over' },

  /** Get paid: app/receive.tsx. The legacy address and the radio help are in `receive` and `radio`. */
  receive: {
    title: 'Receive',
    nearby: 'Nearby',
    nearbyHint: 'Phone to phone, no internet needed',
    remoteTitle: 'Request by code or link',
    remote: 'Share payment code or link',
    remoteHint: 'Anyone can pay it, any time',
    remoteOffline: 'Needs an internet connection',
    about:
      'Set an amount if you want one, then choose how: *nearby* for someone next to you, a *link* for anyone anywhere, or a plain *BSV address* for another wallet.',
    more: 'More',
    amountOptional: 'Requested amount in {{unit}} (optional)',
    amountIn: 'Requested amount in {{unit}}',
    chooseCurrency: 'Choose currency',
    notePlaceholder: 'Add a note (optional)',
    note: 'Note (optional)',
    atZero: 'At 0, they choose how much',
    cantReceive: '{{ticker}} can’t be received here yet. {{why}}',
    details: 'YOUR DETAILS',
    detailName: 'Name',
    detailHandle: 'Handle',
    notClaimed: 'Not claimed yet',
    detailCurrency: 'Currency',
    copyHandle: 'Copy your handle, {{handle}}',
    doneAmount: 'Done changing the amount',
    changeAmount: '{{summary}}. Change the amount',
    tellAmount: 'Tell them the amount: {{amount}}. An address can’t carry it.',
    requesting: 'Requesting {{amount}}',
    anyAmount: 'Any amount',
    handleCopied: '{{handle}} copied',
    payLinkCopied: 'Pay link copied',
    linkCopied: 'Link copied',
    qrCopyHandle: 'QR code. Tap to copy {{handle}}',
    qrCopyLink: 'QR code. Tap to copy your pay link',
    linkOne: 'Link for one payment',
    linkAny: 'Link to pay you any amount',
    copyLink: 'Copy your pay link',
    copyLinkHint: 'Long press to share it',
    sendRequest: 'Send this request to people',
    sendLink: 'Send your link to people',
    send: 'Send',
    shareOther: 'Share the link another way',
    foot: 'Payments arrive in seconds and cost the sender under a cent.',
    menuTitle: 'Get paid',
    sticker: 'Print an Accepted here sticker',
    stickerHint: 'For a shop’s counter, on a label printer'
  },

  /** The animal and colour you pick for a new wallet: src/onboarding/AvatarPicker.tsx. */
  avatar: {
    notImage: "That file isn't an image",
    upload: 'Upload image',
    choose: 'Choose the {{name}}',
    background: 'BACKGROUND'
  },

  /** Making the wallet: src/onboarding/CreateWalletSheet.tsx. */
  newWallet: {
    title: 'New wallet',
    image: 'IMAGE',
    creating: 'Creating…',
    create: 'Create wallet',
    continueToSubscribe: 'Continue to subscribe'
  },

  /** Paying for a handle: src/onboarding/HandleCheckout.tsx. */
  checkout: {
    title: 'Get @{{handle}}',
    length_one: '{{count}} character · yours for as long as you keep it',
    length_other: '{{count}} characters · yours for as long as you keep it',
    handleTerms: 'Handle terms',
    shortVersion: 'The short version.',
    terms: {
      store: 'Paid through {{store}}, monthly or yearly. A year costs about ten months.',
      renews:
        'Renews automatically until you cancel it, at least 24 hours before the period ends, in your {{account}} settings. The handle stays yours until the paid period ends.',
      lapse:
        'If a payment fails or you cancel, you have 14 days to renew. After that @{{handle}} is released and this wallet becomes @{{fallback}}.',
      buyBack: 'For 14 more days only you can buy @{{handle}} back. After that anyone can.',
      released: 'Payments to a released handle no longer reach you.',
      move: 'Move a handle between your wallets, or release it, in Settings → Handles.',
      withdrawn: "Handles that impersonate someone or break the law can be withdrawn. Refunds are {{store}}'s to give."
    },
    owned:
      'Your {{account}} already pays for <b>@{{handle}}</b>, so nothing more is charged. Use that subscription for this wallet.',
    useMine: 'Use my @{{handle}} subscription',
    useFree: 'Use @{{fallback}} for free',
    allInUse:
      'Your {{account}} already pays for as many handles as it can at once, so nothing was charged. Cancel one in Manage subscriptions when it has ended, or start with your free handle, <b>@{{fallback}}</b>, and get @{{handle}} later.',
    notSelling:
      '{{store}} isn’t selling handles here yet, so nothing was charged. You can start with your free handle, <b>@{{fallback}}</b>, and get @{{handle}} later.',
    createAs: 'Create wallet as @{{fallback}}',
    billing: 'Billing',
    monthly: 'Monthly',
    yearly: 'Yearly',
    priceMonth: '{{price}} a month',
    priceYear: '{{price}} a year',
    perMonthBilledYearly: '{{price}} a month, billed yearly',
    perMo: 'mo',
    perYr: 'yr',
    maybeOwned:
      'Your {{account}} has an older handle subscription. If it is for @{{handle}}, tap Restore purchases instead of subscribing again.',
    waiting: 'Waiting for {{store}}…',
    settingUp: 'Setting up @{{handle}}…',
    checking: 'Checking {{store}}…',
    granting: 'Setting up @{{handle}} now. Keep this open, it takes a few seconds.',
    grantingBought: 'Subscription received. Setting up @{{handle}} now. Keep this open, it takes a few seconds.',
    subscribe: 'Subscribe',
    subscribeMonth: 'Subscribe for {{price}} a month',
    subscribeYear: 'Subscribe for {{price}} a year',
    renews:
      'Renews automatically until you cancel. Cancel at least 24 hours before it renews, in <a>Manage subscriptions</a>.',
    renewsMonth:
      'Renews automatically: {{price}} every month, charged to your {{account}}, until you cancel. Cancel at least 24 hours before it renews, in <a>Manage subscriptions</a>.',
    renewsYear:
      'Renews automatically: {{price}} every year, charged to your {{account}}, until you cancel. Cancel at least 24 hours before it renews, in <a>Manage subscriptions</a>.',
    termsOfUse: 'Terms of Use',
    privacyPolicy: 'Privacy Policy',
    restore: 'Restore purchases',
    purchaseFailed: 'The purchase didn’t go through. You haven’t been charged.',
    setupFailed: 'Couldn’t set up the handle. You haven’t been charged again.',
    storeUnreachable: '{{store}} couldn’t be reached. Try again.',
    noSubscription: 'No subscription for @{{handle}} in {{store}}'
  },

  /** Claiming the handle once the wallet exists: src/state/useFirstWallet.ts. */
  firstWallet: {
    isYours: '@{{handle}} is yours',
    notClaimed: '@{{handle}} couldn’t be claimed: {{reason}}',
    stillConfirming: 'still confirming',
    noHandlesYet: 'handles aren’t available in this build yet'
  },

  /** The line under a coin: src/state/useAssets.ts. */
  assets: {
    pegMarket: 'Price moves with the market',
    pegDollar: '1 {{ticker}} = $1.00',
    pegIssuedBy: 'Issued by {{issuer}}',
    pegIssuedByAnon: 'Issued by its issuer'
  },

  /** The phone's own prompt before the recovery material opens: src/state/useBackup.ts. */
  backup: {
    showPhrase: 'Show your recovery phrase',
    printSlices: 'Print your key slices',
    deleteCopy: 'Delete your synced copy'
  }
} as const
