// The Post-quantum Vault: src/vaultPqc, app/vault/pq*.tsx.
//
// Mounted at `vaultPqc.` in src/i18n/en.ts. What a YubiKey error means comes from the toolbox (vaultErrorCopy).
export const vaultPqc = {
  title: 'Post-quantum vault',

  /** The card on the Vault page: src/vaultPqc/PqcCard.tsx. */
  card: {
    holds: '{{amount}} BSV inside',
    hidden: 'Amount hidden',
    problem: 'Needs your attention'
  },

  /** The page: app/vault/pq.tsx. */
  page: {
    info: 'Savings kept apart from everyday spending. Money leaves only with this phone and one of the vault’s YubiKeys.',
    protectedBy: 'Protected by your YubiKeys, post-quantum',
    keys: 'YUBIKEYS',
    oneKeyOnly:
      'This phone knows only the key you restored with. To use another key, forget this vault here, then restore it with that key.',
    fixedKeys: 'These keys were chosen at setup. This kind of vault can’t add or replace a key later.',
    forget: 'Forget on this phone',
    forgetTitle: 'Forget this vault on this phone?',
    forgetBody:
      'The money stays on the blockchain. To get it back here, you need your recovery phrase and one of this vault’s keys.',
    forgetDone: 'Vault forgotten on this phone',
    switchedOff: 'This version can’t add money here. You can take everything out.',
    damagedTitle: 'This vault’s record can’t be read',
    damagedBody: 'Forget it on this phone, then restore it with one of its keys. The money stays on the blockchain.'
  },

  /** Setup: app/vault/pq-setup.tsx, src/vaultPqc/usePqcSetup.ts. */
  setup: {
    title: 'Set up',
    beforeTitle: 'Before you start',
    replaces:
      'Setup replaces what is in both touch slots of each key. A key then no longer types Yubico codes for other services.',
    lostKeys:
      'The secret is only on these keys. If you lose all of them, the money in this vault is lost for good. You can’t add a key later.',
    accept: 'I understand',
    start: 'Choose keys',
    keysTitle: 'Add two to five keys',
    keysBody: 'Hold each key to the phone once, so the app can read it. Nothing is written yet.',
    readFirst: 'Read a key',
    readNext: 'Read another key',
    keyName: 'Key {{number}}',
    alreadyListed: 'That key is already in the list.',
    inUse: 'That key belongs to a Post-quantum vault already. Use another key.',
    slotTitle: 'Replace what is on this key?',
    slotBody:
      'The second touch slot of this key is in use, for example for a password or a computer login. Setup erases it for good. If this key opens a Post-quantum vault in another wallet or on another phone, it can never open that vault again.',
    slotReplace: 'Replace it',
    checkNote: 'Before it writes, the app looks for an earlier vault on the blockchain. This can take a few minutes.',
    writeTitle: 'Key {{number}} of {{total}}',
    writeBody: 'Hold one of these keys to the phone: {{names}}. Keep it still until it is done.',
    writeButton: 'I’m ready',
    saving: 'Finishing your vault. Keep the app open…',
    done: 'Your Post-quantum vault is ready',
    leaveTitle: 'Stop the setup?',
    leaveBody: 'No vault is made. Keys that were already written keep their new contents.',
    leaveStop: 'Stop',
    riskTitle: 'An earlier vault may hold money',
    riskBody:
      'The blockchain shows an earlier Post-quantum vault of this wallet, or the check could not finish. A new setup can erase the only way to open it.',
    riskRestore: 'Restore it',
    riskAnyway: 'Set up anyway',
    riskSureTitle: 'Give up the earlier vault?',
    riskSureBody: 'Any money in it can be lost for good. This can’t be undone.',
    riskSureGo: 'Give it up'
  },

  /** Hold the key: every screen that waits for a tap. */
  tap: {
    hold: 'Hold your key to the phone, or plug it in…',
    reasonWithdraw: 'Hold your key to take money out',
    reasonRefill: 'Hold your key to get ready for deposits',
    reasonRestore: 'Hold your key to restore your vault'
  },

  /** Money in and out: src/vaultPqc/PqcMoveSheet.tsx. */
  move: {
    balance: 'In this vault: {{amount}}',
    signing: 'Working. Hold your key to the phone until it is done…',
    sending: 'Moving your money…',
    refillBody: 'This vault needs one tap of a key before the next deposit.',
    refill: 'Tap a key and go on',
    finishBody: 'An earlier move did not finish. Finish it first.',
    finish: 'Finish it',
    finished: 'The earlier move is finished',
    restTitle: 'Take everything out?',
    restBody: 'Only {{amount}} BSV would stay. That is too little to lock again, so it comes out too.',
    firstTitle: 'First deposit',
    firstBody: 'Only these keys open this vault: {{names}}. If you lose all of them, the money is lost for good.',
    moreLeft_one: '{{count}} deposit is still in the vault. Take money out again to move it.',
    moreLeft_other: '{{count}} deposits are still in the vault. Take money out again to move them.',
    apart: '{{amount}} BSV could not be opened with this vault’s keys. It stays where it is.'
  },

  /** Restore: app/vault/pq-restore.tsx. */
  restore: {
    title: 'Restore',
    intro: 'Your recovery phrase finds the vault on the blockchain. One of its YubiKeys restores it.',
    look: 'Look for my vault',
    looking: 'Checking the blockchain. This can take a few minutes. Keep the app open…',
    none: 'No Post-quantum vault with money in it was found for this wallet.',
    found_one: 'Found {{count}} deposit, {{amount}} BSV. A key has not confirmed it yet.',
    found_other: 'Found {{count}} deposits, {{amount}} BSV. A key has not confirmed them yet.',
    unclear_one: '{{count}} place could not be checked. Look again to be sure.',
    unclear_other: '{{count}} places could not be checked. Look again to be sure.',
    withKey: 'Restore with a key',
    working: 'Checking the blockchain again. Then hold your key to the phone…',
    done_one: 'Restored {{count}} deposit',
    done_other: 'Restored {{count}} deposits',
    excluded_one: '{{count}} deposit does not belong to this key’s vault. It was left out.',
    excluded_other: '{{count}} deposits do not belong to this key’s vault. They were left out.'
  }
} as const
