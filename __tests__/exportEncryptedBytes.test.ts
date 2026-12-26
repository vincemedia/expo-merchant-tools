// The encrypted wallet export (Settings and Keys › "Export wallet data") writes its bytes through
// expo-file-system's writeBytes. Expo finds a typed array's kind from `constructor.name`, and a
// name it does not know ("Buffer") ends the app (1.0.4 build 88, TestFlight crash on export).
// Every chunk the toolbox hands to the sink must therefore be a plain Uint8Array.
import nodeCrypto from 'crypto'
import { decryptDbImage, encryptDbImage } from '@bsv/expo-wallet-toolbox/core/storage/encryptedDbImage'

type Wallet = Parameters<typeof encryptDbImage>[0]

/** A wallet that wraps the file key with nothing: enough to drive the stream. */
const wallet = {
  encrypt: async ({ plaintext }: { plaintext: number[] }) => ({ ciphertext: plaintext }),
  decrypt: async ({ ciphertext }: { ciphertext: number[] }) => ({ plaintext: ciphertext })
} as unknown as Wallet

const source = (bytes: Uint8Array) => {
  let at = 0
  return { size: bytes.length, read: (n: number) => bytes.subarray(at, (at += n)) }
}

describe('encrypted export bytes', () => {
  const g = globalThis as { __bsvNativeCrypto?: unknown }
  const before = g.__bsvNativeCrypto
  // Node's crypto answers with Buffers, as react-native-quick-crypto's getAuthTag does on the phone.
  beforeAll(() => {
    g.__bsvNativeCrypto = nodeCrypto
  })
  afterAll(() => {
    g.__bsvNativeCrypto = before
  })

  test('every write to the file is a plain Uint8Array, never a Buffer', async () => {
    const written: Uint8Array[] = []
    const image = Uint8Array.from({ length: 5000 }, (_, i) => i % 251)
    await encryptDbImage(wallet, source(image), { write: b => void written.push(b) }, { chunkSize: 2048 })

    expect(written.length).toBeGreaterThan(4)
    expect(written.map(b => b.constructor.name)).toEqual(written.map(() => 'Uint8Array'))
  })

  test('the file still decrypts to the same image', async () => {
    const written: Uint8Array[] = []
    const image = Uint8Array.from({ length: 5000 }, (_, i) => (i * 7) % 256)
    await encryptDbImage(wallet, source(image), { write: b => void written.push(Uint8Array.from(b)) }, { chunkSize: 2048 })

    const file = Uint8Array.from(Buffer.concat(written))
    const plain: Uint8Array[] = []
    await decryptDbImage(wallet, source(file), { write: b => void plain.push(b) })

    expect(plain.map(b => b.constructor.name)).toEqual(plain.map(() => 'Uint8Array'))
    expect(Buffer.concat(plain).equals(Buffer.from(image))).toBe(true)
  })
})
