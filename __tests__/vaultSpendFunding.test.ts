// A Vault re-lock failed on the phone with "Signable transaction changed the approved vault input
// set" (1.0.4, 1.0.5 build 89). The re-lock leaves a few hundred sats over its fee. The wallet
// core wants its first change output to be at least the managed-change minimum (5,000 sats), so it
// took a coin from the hot wallet to make one, and the Vault refuses a spend with any input it did
// not choose. A Vault spend (re-lock, withdrawal) now takes the surplus as it is.
//
// The routine is not exported, so the test reads it from the toolbox bundle the app ships. The toolbox
// marks an admin-originator action with vargs.isAdminOriginator (the patch bridges the wallet's
// __bsvVaultAdminOriginator onto it).
import fs from 'fs'
import Module from 'module'
import path from 'path'

interface Funding {
  allocatedChangeInputs: unknown[]
  changeOutputs: { satoshis: number }[]
  fee: number
}
type Params = Record<string, unknown> & { changeFirstSatoshis: number }

const file = path.resolve(__dirname, '../node_modules/@bsv/wallet-toolbox-mobile/out/index.mobile.cjs')
const core = (() => {
  const M = Module as unknown as { new (id: string): NodeJS.Module & { _compile(code: string, name: string): void }; _nodeModulePaths(d: string): string[] }
  const m = new M(file)
  m.filename = file
  m.paths = M._nodeModulePaths(path.dirname(file))
  m._compile(fs.readFileSync(file, 'utf8') + '\nexports.__gc = generateChangeSdk; exports.__mfp = makeFundingParams;', file)
  return m.exports as {
    __mfp: (args: unknown) => Params
    __gc: (p: unknown, take: () => Promise<unknown>, release: () => Promise<void>) => Promise<Funding>
  }
})()

/** The funding plan for one action, with a hot wallet that holds two coins. */
async function fund(opts: { labels: string[]; vaultAdmin: boolean; inputs: number[]; outputs: { satoshis: number; bytes: number }[] }) {
  const params = core.__mfp({
    storage: { managedChangePolicy: { maxOutputsPerAction: 8, migrationInputsPerAction: 4 } },
    vargs: { isAdminOriginator: opts.vaultAdmin, labels: opts.labels },
    xinputs: opts.inputs.map(satoshis => ({ satoshis, unlockingScriptLength: 2560 })),
    xoutputs: opts.outputs.map(o => ({ satoshis: o.satoshis, lockingScript: 'aa'.repeat(o.bytes) })),
    changeBasket: { minimumDesiredUTXOValue: 5000, numberOfDesiredUTXOs: 32 },
    feeModel: { model: 'sat/kb', value: 100 },
    healthyChangeCount: 3,
    compatibilityFallback: false
  })
  const hotWallet = [
    { outputId: 1, satoshis: 20_000 },
    { outputId: 2, satoshis: 8_000 }
  ]
  const plan = await core.__gc({ ...params, noLogging: true }, async () => hotWallet.shift(), async () => {})
  return { params, plan }
}

// one 200,000-sat deposit re-locked to two keys: the new lock (45,225 B), the marker and the descriptor,
// with the re-lock's own fee reserve of 5,610 sats (estimateRelockFee) left for the miner
const relock = { inputs: [200_000], outputs: [{ satoshis: 200_000 - 5_610, bytes: 45_225 }, { satoshis: 1, bytes: 25 }, { satoshis: 0, bytes: 420 }] }

describe('funding a Vault spend', () => {
  test('a re-lock takes no coin from the hot wallet', async () => {
    const { plan } = await fund({ labels: ['vault', 'vault-relock'], vaultAdmin: true, ...relock })
    expect(plan.allocatedChangeInputs).toHaveLength(0)
    // what the fee reserve leaves over comes back as one small change output
    expect(plan.changeOutputs).toHaveLength(1)
    expect(plan.changeOutputs[0].satoshis).toBeGreaterThan(0)
    expect(plan.changeOutputs[0].satoshis).toBeLessThan(5_000)
    expect(plan.fee).toBeLessThanOrEqual(5_610)
  })

  test('a withdrawal that takes out less than the change minimum takes no coin either', async () => {
    // 3,000 sats out of 200,000; the rest goes back in the Vault
    const outputs = [{ satoshis: 200_000 - 3_000 - 5_610, bytes: 45_225 }, { satoshis: 1, bytes: 25 }, { satoshis: 0, bytes: 420 }]
    const { plan } = await fund({ labels: ['vault', 'vault-withdraw'], vaultAdmin: true, inputs: [200_000], outputs })
    expect(plan.allocatedChangeInputs).toHaveLength(0)
    expect(plan.changeOutputs.reduce((n, o) => n + o.satoshis, 0)).toBeGreaterThan(3_000)
  })

  test('the labels alone change nothing: another app cannot ask for it', async () => {
    const { params } = await fund({ labels: ['vault', 'vault-relock'], vaultAdmin: false, ...relock })
    expect(params.changeFirstSatoshis).toBe(5_000)
  })

  test('the wallet’s own payments keep the managed-change minimum', async () => {
    const { params } = await fund({ labels: ['payment'], vaultAdmin: true, ...relock })
    expect(params.changeFirstSatoshis).toBe(5_000)
  })
})
