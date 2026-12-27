import { ordinal } from '../src/pos/rewards/token'
import { PrivateKey, ProtoWallet, P2PKH, type WalletInterface } from '@bsv/sdk'
import { rewards } from '../src/pos/rewards/wallet'

const mockKeys = new Map<string, string>(),
  mockLedger = new Map<string, string>()
jest.mock('expo-secure-store', () => ({
  getItemAsync: async (k: string) => mockKeys.get(k),
  setItemAsync: async (k: string, v: string) => {
    mockKeys.set(k, v)
  }
}))
jest.mock('expo-sqlite/kv-store', () => ({
  getItemSync: (k: string) => mockLedger.get(k),
  setItemSync: (k: string, v: string) => mockLedger.set(k, v)
}))
const mockLoad = jest.fn(),
  mockUnspent = jest.fn()
jest.mock('../src/pos/rewards/chain', () => ({
  lookup: () => ({ load: (id: string) => mockLoad(id), unspent: (coin: unknown) => mockUnspent(coin) })
}))
jest.mock('../src/pos/broadcaster', () => ({
  ...jest.requireActual('../src/pos/broadcaster'),
  verdict: async () => 'seen'
}))
jest.mock('../src/pos/gateway', () => ({ chain: 'test' }))
jest.mock('@bsv/message-box-client', () => ({}))
jest.mock('@bsv/expo-wallet-toolbox/core/pos/protocol', () => ({}))
test('only the original operator can restore a clean loyalty till from an encrypted copy', async () => {
  const wallet = Object.assign(new ProtoWallet(PrivateKey.fromRandom()), {
    getNetwork: async () => ({ network: 'testnet' })
  })
  const { publicKey } = await wallet.getPublicKey({ identityKey: true })
  const open = (owner = 'shop') =>
    rewards(owner, publicKey, false, wallet as unknown as WalletInterface, 'merchant.tools')
  const till = open()
  const address = await till.funding()
  const key = [...mockKeys.keys()][0]
  const issuer = PrivateKey.fromHex(mockKeys.get(key)!)
  const card = { serial: '1'.repeat(32), shop: 'Cafe', title: 'Rewards', goal: 10, color: '#145ae0', reward: 'Tea' }
  const tip = '2'.repeat(64)
  const outputs = [
    { lockingScript: ordinal(issuer.toPublicKey().toString(), card, 4), satoshis: 1 },
    { lockingScript: new P2PKH().lock(issuer.toAddress()), satoshis: 7000 }
  ]
  mockLoad.mockResolvedValue({ outputs })
  const data = {
    date: '2026-10-10',
    spent: 350,
    seen: ['paid-once'],
    fund: tip + '.1',
    cards: { [card.serial]: { card, points: 4, origin: '3'.repeat(64), tip } }
  }
  mockLedger.set(key, JSON.stringify(data))
  const backup = await till.backup()
  expect(backup).not.toContain('paid-once')
  expect(till.lastVerified()).toBeUndefined()
  await till.verifyBackup(backup)
  expect(till.lastVerified()).toBeGreaterThan(0)
  expect(till.db()).toEqual(data)
  mockLedger.set(key, JSON.stringify({ ...data, spent: 450 }))
  expect(till.lastVerified()).toBeUndefined()
  await expect(till.verifyBackup(backup)).rejects.toThrow(/out of date/)
  expect(till.db().spent).toEqual(450)
  mockLedger.set(key, JSON.stringify(data))
  await expect(till.restore(backup)).rejects.toThrow(/empty/)
  mockKeys.clear()
  mockLedger.clear()
  await expect(open('other').restore(backup)).rejects.toThrow()
  const other = Object.assign(new ProtoWallet(PrivateKey.fromRandom()), { getNetwork: wallet.getNetwork })
  const replacement = rewards('shop', publicKey, false, other as unknown as WalletInterface, 'merchant.tools')
  await expect(replacement.restore(backup)).rejects.toThrow(/operator/)
  mockUnspent.mockRejectedValueOnce(Error('Output spent'))
  await expect(open().restore(backup)).rejects.toThrow(/spent/)
  expect(mockKeys.size).toBe(0)
  await open().restore(backup)
  expect(await open().funding()).toEqual(address)
  expect(open().db()).toEqual(data)
  mockLedger.set(key, JSON.stringify({ ...data, pending: {} }))
  await expect(open().backup()).rejects.toThrow(/previous/)
})
