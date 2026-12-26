// Activity, contacts and coins: app/activity, src/activity, app/contacts, src/contacts, app/coins.
//
// Mounted at `activity.` in src/i18n/en.ts, so a key here is read as
// appT('activity.<path>'). See the house rules at the top of src/i18n/en.ts.
export const activity = {
  /** Used on more than one screen here. */
  getPaid: 'Get paid',

  /** The address book: app/contacts/index.tsx. */
  contactsList: {
    title: 'Contacts',
    info: 'Your people, in one place. Tap someone to pay them or see your history together. *Star* your favourites to keep them close.',
    add: 'Add contact',
    select: 'Select contacts',
    searchPlaceholder: 'Search contacts or @handles',
    search: 'Search contacts',
    tabFavourites: 'Favourites',
    tabAll: 'All contacts',
    deleted: '{{name}} deleted',
    deletedMany: '{{count}} contacts deleted',
    starredBatch_one: '{{count}} contact added to favourites',
    starredBatch_other: '{{count}} contacts added to favourites',
    unstarredBatch_one: '{{count}} contact removed from favourites',
    unstarredBatch_other: '{{count}} contacts removed from favourites',
    tapToSelect: 'Tap contacts to select them',
    selected: '{{count}} selected',
    selectNone: 'Select none',
    selectAll: 'Select all',
    unstar: 'Unstar',
    favourite: 'Favourite',
    deleteCount: 'Delete {{count}}?',
    identityKey: 'Identity key · {{key}}',
    addedToFavourites: '{{name}} added to favourites',
    removedFromFavourites: '{{name}} removed from favourites',
    keep: 'Keep contact',
    pay: 'Pay {{name}}',
    rename: 'Rename {{name}}',
    addToFavourites: 'Add {{name}} to favourites',
    removeFromFavourites: 'Remove {{name}} from favourites',
    deleteNamed: 'Delete {{name}}',
    renamed: 'Contact renamed',
    renamedNow: 'Now shown as {{name}}.',
    nameReset: 'Name reset to {{name}}',
    renameTitle: 'Rename contact',
    renameHint: 'Only you see this name.',
    nameLabel: 'Name',
    reset: 'Reset to {{name}}'
  },

  /** One contact: app/contacts/[key].tsx. */
  contactPage: {
    title: 'Contact',
    newKey: '{{handle}} has a new key',
    newKeyBodyOwner:
      '{{name}} now goes by {{owner}}. Confirm the change with {{first}} before you pay. Send will ask what to do.',
    newKeyBody: 'Confirm the change with {{first}} before you pay. Send will ask what to do.',
    send: 'Send',
    request: 'Request',
    youSent: 'You sent',
    youReceived: 'You received',
    /** The text shared when there is no message box; {{link}} is the pay link. */
    shareRequest: 'Please pay me {{amount}} BSV with BSV Wallet: {{link}}',
    requestFailed: 'The request couldn’t be sent. Try again in a moment.',
    sentTitle: 'Request sent',
    sentBody: '{{name}} just got a notification. You’ll find the request in your activity until it’s paid.',
    requestFrom: 'Request from {{name}}',
    getsItInWallet: '{{name}} gets it in their BSV Wallet.',
    getsALink: 'They’ll get a link that pays you this amount.',
    amountLabel: 'Request amount in BSV',
    notePlaceholder: 'What’s it for? (optional)',
    noteLabel: 'Note',
    sending: 'Sending…',
    requestAmount: 'Request {{amount}} BSV',
    enterAmount: 'Enter an amount'
  },

  /** Adding a contact: app/contacts/add.tsx. */
  addPage: {
    title: 'Add contact',
    submit: 'Add contact',
    addHandle: 'Add {{handle}}',
    noHandle: 'No one has that handle.',
    noHandles: 'Handles aren’t available in this build yet.',
    directoryDown: 'The handle directory couldn’t be reached. Check your connection.',
    keyNotAccepted: 'The new key couldn’t be accepted. Try again in a moment.',
    added: '{{name}} added to contacts',
    addFailed: 'They couldn’t be added. Try again in a moment.',
    namePlaceholder: 'Name',
    labelPlaceholder: 'Label (optional)',
    newKeyNotice: 'This handle has a new key. Confirm it with the person before you add it.',
    adding: 'Adding…',
    addWithNewKey: 'Add with the new key',
    handlePlaceholder: '@handle',
    searchLabel: 'Search handles',
    inContacts: '{{handle}} · in your contacts'
  },

  /** Contacts with nothing to list: src/contacts/ContactsEmpty.tsx. */
  contactsEmpty: {
    addFailed: 'Could not add that contact',
    starFailed: 'Could not star that contact',
    noMatch: 'No contacts match “{{query}}”',
    noFavourites: 'No favourites yet. Star a contact to pin them here.',
    noneWithLast: 'No contacts yet. Add whoever paid you last, or find someone by their @handle.',
    none: 'No contacts yet. Add someone by their @handle.',
    star: 'Star {{name}}',
    starRecent: 'Star {{name}}, who paid you recently',
    seeAll: 'See all contacts',
    addLast: 'Add {{name}}, who sent your last received payment',
    addAContact: 'Add a contact'
  },

  /** Before paying a handle whose key changed: src/contacts/KeyChangedSheet.tsx. */
  keyChanged: {
    title: '{{name}} has a new key',
    goesBy: '{{name}} now goes by {{owner}}',
    bodySaved:
      '{{handle}} now belongs to a different key than the one you saved. It may be a new wallet, or someone else who took the handle. Confirm the change with {{name}} before you pay.',
    bodySeen:
      '{{handle}} now belongs to a different key than the one this phone last saw. It may be a new wallet, or someone else who took the handle. Confirm the change with {{name}} before you pay.',
    cancel: 'Cancel payment',
    payOwner: 'Pay {{name}} at {{owner}}',
    useAndUpdate: 'Use the new key and update contact',
    use: 'Use the new key'
  },

  /** One coin: app/coins/[id].tsx. */
  coin: {
    switchLabel: '{{name}}. Switch currency',
    balanceHidden: '{{name}}, balance hidden',
    balance: '{{name}}, {{amount}}',
    dockedSwitch: '{{name}}, {{amount}}. Switch currency',
    switchTitle: 'Switch currency',
    about: 'About {{ticker}}',
    issuedBy: 'Issued by',
    ticker: 'Ticker',
    idCopied: 'Asset ID copied',
    copyId: 'Copy asset ID',
    assetId: 'Asset ID',
    seeOnChain: 'See it on WhatsOnChain',
    pausedBy: '{{ticker}} is issued and can be paused by {{issuer}}. Your BSV is never affected.',
    pausedByIssuer: '{{ticker}} is issued and can be paused by its issuer. Your BSV is never affected.',
    emptyTitle: 'No {{ticker}} activity yet',
    emptyBody: 'Get paid in {{coin}}. Every move shows up here.'
  },

  /** The timeline: app/activity/index.tsx. */
  list: {
    title: 'Activity',
    info: 'Every payment in and out, in one tidy timeline. *Search* anything you half remember: a name, a note, even “coffee”. Tap any payment for the full story.',
    menu: 'Activity settings',
    searchPlaceholder: 'Search payments, people, settings',
    search: 'Search payments',
    filters: 'Filters',
    filtersOn: 'Filters, {{count}} on',
    all: 'All',
    received: 'Received',
    sent: 'Sent',
    pending: 'Pending',
    requested: 'Requested',
    openRequests: 'Open requests',
    noMatch: 'No payments match “{{query}}”.',
    /** Completes "Nothing under {{filter}} yet" when more than one filter is on. */
    theseFilters: 'these filters',
    errorTitle: 'Your activity couldn’t be read',
    errorBody: 'Check your connection and try again in a moment.',
    noneTitle: 'No activity yet',
    noneBody: 'Payments will show up here, newest first.',
    searchTitle: 'No matches for “{{query}}”',
    searchBody: 'Try a name, a note, an amount or part of an address.',
    filterTitle: 'Nothing under {{filter}} yet',
    filterBody: 'Try another filter, or see everything.',
    clearSearch: 'Clear search',
    showAll: 'Show all',
    loading: 'Loading activity'
  },

  /** One payment: app/activity/[id].tsx. */
  payment: {
    gone: 'This payment isn’t in your activity any more.',
    more: 'More',
    menuTitle: 'Payment',
    txid: 'Transaction ID',
    txidCopied: 'Transaction ID copied',
    copyTxid: 'Copy transaction ID',
    viewExplorer: 'View on WhatsOnChain',
    viewExplorerLabel: 'View this transaction on WhatsOnChain',
    share: 'Share this payment',
    makingPicture: 'Making the picture…',
    downloadReceipt: 'Download receipt (PDF)',
    receiptFailed: 'The receipt couldn’t be made. Try again.',
    checkStatus: 'Check payment status',
    checking: 'Checking…',
    confirmed: 'Confirmed on the network.',
    networkPending: 'The network has it, not confirmed yet.',
    networkMissing: 'The network doesn’t have this payment. Send it to them again, or cancel it.',
    checkFailed: 'Its status couldn’t be checked. Try again when you’re online.',
    showCodeAgain: 'Show the payment code again',
    codeTitle: 'Show the payment code',
    codeHint: 'They scan it on the request they showed you, if it’s still open on their phone.',
    codeClosed:
      'If they’ve closed that request, the code can’t be read any more. Send it to them again instead: it goes to their wallet over the internet.',
    sendAgain: 'Send it to them again',
    sending: 'Sending…',
    sentAgain: 'Sent to them again',
    sentAgainNote: 'If they already had it, nothing changes.',
    sendAgainFailed: 'It couldn’t be sent again. Try again in a moment.',
    removeFromContacts: 'Remove from contacts',
    removedFromContacts: '{{name}} removed from contacts',
    addToContacts: 'Add to contacts',
    labelHint: 'Add a label if you like, so you’ll recognise them next time.',
    labelPlaceholder: 'Label (optional)',
    identifier: 'Identifier · {{key}}',
    cancelPayment: 'Cancel payment',
    cancelling: 'Cancelling…',
    keepIt: 'Keep it',
    working: 'Working…',
    retrySending: 'Retry sending',
    cancelUncheckedTitle: 'Cancel without checking?',
    cancelUncheckedBody:
      'You’re offline, so whether the other person already sent this payment can’t be checked. If they did, cancelling won’t stop it.',
    cancelled: 'Payment cancelled. The money is back in your wallet.',
    alreadySent: 'It was already sent, so it can’t be cancelled.',
    notFound: 'This payment couldn’t be found to cancel.',
    keptOffline: 'Kept. Try again when you’re online.',
    cancelFailed: 'The payment couldn’t be cancelled. Try again in a moment.',
    cancelThisTitle: 'Cancel this payment?',
    cancelThisBody: 'The wallet checks the network first. If the payment already went through, it can’t be cancelled.',
    category: 'Category',
    received: 'Payment received',
    sent: 'Payment sent',
    receivedSeeAll: 'Payment received. See all of them',
    sentSeeAll: 'Payment sent. See all of them',
    from: 'From',
    to: 'To',
    fromIdentifier: 'From identifier',
    toIdentifier: 'To identifier',
    fromAddress: 'From address',
    toAddress: 'To address',
    senderSays: 'Sender says',
    paidWith: 'Paid with',
    note: 'Note',
    openTheirPage: '{{name}}, open their page',
    addHandleToContacts: 'Add {{handle}} to contacts',
    bitcoinOnly: 'Show bitcoin only',
    identifierCopied: 'Identifier copied',
    addressCopied: 'Address copied',
    addIdentifier: 'Add this identifier to contacts',
    addAddress: 'Add this address to contacts',
    copyIdentifier: 'Copy identifier',
    copyAddress: 'Copy address'
  },

  /** The filter sheet and what a search finds: src/activity/ActivityExtras.tsx, src/activity/filters.ts. */
  filters: {
    noMatch: 'No payments match',
    show_one: 'Show {{count}} payment',
    show_other: 'Show {{count}} payments',
    reset: 'Reset filters',
    when: 'When',
    timeRange: 'Time range',
    rangeAll: 'All time',
    rangeToday: 'Today',
    range7d: 'Last 7 days',
    range30d: 'Last 30 days',
    rangeYear: 'This year',
    rangeCustom: 'Custom range',
    currency: 'Currency',
    showHeading: 'Show',
    stateCompleted: 'Completed',
    stateCompletedHint: 'Payments that are settled',
    statePending: 'Pending',
    statePendingHint: 'Not settled yet',
    stateUnpaid: 'Unpaid requests',
    stateUnpaidHint: 'Money you asked for that hasn’t come in',
    statePaid: 'Paid requests',
    statePaidHint: 'Requests that were paid',
    people: 'People',
    yourWallets: 'Your wallets',
    payments: 'Payments',
    thisWallet: 'this wallet'
  },

  /** The Activity header's menu: src/activity/ActivityExtras.tsx. */
  menu: {
    export: 'Export for accounting',
    help: 'Help & support'
  },

  /** The picture of a payment: src/activity/PaymentCard.tsx. */
  card: {
    from: 'from',
    to: 'to',
    note: '“{{note}}”',
    failed: 'The picture couldn’t be made. Try again.'
  },

  /** The PDF receipt: src/activity/receipt.ts. */
  receipt: {
    title: 'Receipt',
    pageTitle: 'Receipt {{number}}',
    address: 'Address',
    identityKey: 'Identity key',
    fromKey: 'From identity key',
    toKey: 'To identity key',
    rateToday: "1 BSV = {{rate}} at today's rate",
    rateOn: '1 BSV = {{rate}} on {{date}}',
    date: 'Date',
    reference: 'Reference',
    network: 'Network',
    networkFee: 'Network fee',
    status: 'Status',
    receivedFrom: 'Received from',
    paidFrom: 'Paid from',
    receivedInto: 'Received into',
    paidTo: 'Paid to',
    verifyTitle: 'Verify this payment on the blockchain',
    verifyBody: 'Anyone can check it against the public record. No account needed.',
    madeOn: "Made on this phone by BSV Wallet on {{date}}, from this wallet's own record of the payment.",
    balanceFee:
      'The amount is the change in this wallet’s balance; the network fee beside it is what the network charged to carry the payment.',
    balance: 'The amount is the change in this wallet’s balance.',
    rateMoneyLeads:
      'The figure in money is a conversion at the rate named above; the bitcoin amount beside it is the exact one the blockchain records.',
    rateCoinLeads: 'Bitcoin figures are exact; the figure in money is a conversion at the rate named above.',
    proof: 'No signature is needed: the transaction named above is the proof, and anyone can check it.'
  },

  /** Day headings and times: src/activity/format.ts. */
  days: {
    today: 'Today',
    yesterday: 'Yesterday',
    earlier: 'Earlier',
    /** "Jul 26, 2026 at 6:05 PM" */
    when: '{{date}} at {{time}}'
  },

  /** A payment row's own words: src/activity/items.ts. */
  items: {
    saysFrom: 'Says it’s from {{address}}'
  }
} as const
