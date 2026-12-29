import { generateMnemonicWallet, recoverMnemonicWallet } from '@bsv/expo-wallet-toolbox/core/mnemonicWallet'
import { createInterface } from 'node:readline/promises'
import { realpathSync, writeFileSync, statSync } from 'node:fs'
import { resolve, dirname, relative } from 'node:path'
import { Writable } from 'node:stream'

async function create() {
  const [path, extra] = process.argv.slice(2)
  if (!path || extra || !process.stdin.isTTY || !process.stdout.isTTY)
    throw Error('Run interactively on a trusted owner computer. Supply a new key file path.')
  const dir = realpathSync(dirname(resolve(path)))
  if (!relative(process.cwd(), dir).startsWith('../') || statSync(dir).mode & 0o077)
    throw Error('Choose a private directory outside the checkout with permissions 0700.')
  const tty = createInterface({
    input: process.stdin,
    output: new Writable({
      write(_chunk, _encoding, done) {
        done()
      }
    }),
    terminal: true,
    historySize: 0
  })
  try {
    console.log(
      'Create a dedicated receiving wallet. The gateway host can control its funds. Keep savings separate.\nUse a private, unrecorded terminal. Write down the words offline. Never send them to a host or cashier.'
    )
    console.log('Type CREATE to continue.')
    if ((await tty.question('')) !== 'CREATE') return
    const wallet = generateMnemonicWallet()
    console.log(wallet.mnemonic)
    console.log('Press Enter after writing down the words.')
    await tty.question('')
    process.stdout.write('\x1b[2J\x1b[3J\x1b[H')
    console.log('Re-enter the recovery words from your backup. Input is hidden.')
    const words = (await tty.question('')).trim().split(/\s+/).join(' ')
    if (recoverMnemonicWallet(words).identityKey !== wallet.identityKey) throw Error()
    writeFileSync(path, Buffer.from(wallet.primaryKey).toString('hex').padStart(64, '0'), { mode: 0o400, flag: 'wx' })
    console.log(
      'Backup matched. Restore the words on the owner phone. Compare this public identity before installing.\n' +
        wallet.identityKey
    )
  } finally {
    tty.close()
  }
}
create().catch(() => {
  console.error('No wallet created. Check your private directory, unused filename, interactive terminal and backup.')
  process.exitCode = 1
})
