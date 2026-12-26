// "Send all" failed on the phone with "Not sent yet. The o.satoshis parameter must be a valid
// number of satoshis" (1.0.10), to an address and to a person. The wallet core funds an action
// from confirmed coins first and keeps the first plan that works. With no confirmed coin (money
// that has just arrived is unproven), the send-all output was cut by the whole shortfall and came
// out as minus the fee. That plan counted as funded, so the unproven coins were never tried.
// A send-all that the coins on offer cannot fund is now refused as insufficient funds, which is
// what tells the core to try its next set of coins (ts-stack 3a5f6a208, toolbox 2.18.1).
//
// The routine is not exported, so the test reads it from the patched bundle the app ships.
import fs from 'fs'
import Module from 'module'
import path from 'path'

interface Funding {
  allocatedChangeInputs: unknown[]
  changeOutputs: { satoshis: number }[]
  maxPossibleSatoshisAdjustment?: { fixedOutputIndex: number; satoshis: number }
}
type Coin = { outputId: number; satoshis: number }

/** the core's send-max amount (app/send.tsx SEND_ALL_SATS) */
const SEND_ALL = 2099999999999999

const core = (name: string) => {
  const file = path.resolve(__dirname, '../node_modules/@bsv/wallet-toolbox-mobile/out', name)
  const M = Module as unknown as { new (id: string): NodeJS.Module & { _compile(code: string, name: string): void }; _nodeModulePaths(d: string): string[] }
  const m = new M(file)
  m.filename = file
  m.paths = M._nodeModulePaths(path.dirname(file))
  m._compile(fs.readFileSync(file, 'utf8') + '\nexports.__gc = generateChangeSdk; exports.__plan = prepareFundingPlanWithLiquidityPolicy;', file)
  return m.exports as {
    __plan: (storage: unknown, context: unknown[]) => Promise<{ policyTier: string; selected: Coin[]; result: Funding }>
    __gc: (p: unknown, take: () => Promise<Coin | undefined>, release: (id: number) => Promise<void>) => Promise<Funding>
  }
}
const cjs = core('index.mobile.cjs')

/** A send-all to one address, funded from the coins on offer. */
async function sendAll(coins: Coin[]) {
  const pool = [...coins]
  const released: number[] = []
  const plan = cjs.__gc(
    {
      fixedInputs: [],
      fixedOutputs: [{ satoshis: SEND_ALL, lockingScriptLength: 25 }],
      feeModel: { model: 'sat/kb', value: 100 },
      changeInitialSatoshis: 5000,
      changeFirstSatoshis: 5000,
      changeLockingScriptLength: 25,
      changeUnlockingScriptLength: 107,
      targetNetCount: 29,
      maxChangeOutputs: 8,
      surplusPoolShaping: true,
      maxMigrationInputs: 4,
      noLogging: true
    },
    async () => pool.shift(),
    async id => void released.push(id)
  )
  return { plan, released }
}

describe('funding a send-all', () => {
  test('with coins, the output is everything less the fee', async () => {
    const { plan } = await sendAll([
      { outputId: 1, satoshis: 20_000 },
      { outputId: 2, satoshis: 8_000 }
    ])
    const funded = await plan
    expect(funded.allocatedChangeInputs).toHaveLength(2)
    expect(funded.changeOutputs).toHaveLength(0)
    const paid = funded.maxPossibleSatoshisAdjustment?.satoshis as number
    expect(paid).toBeGreaterThan(27_000)
    expect(paid).toBeLessThan(28_000)
  })

  test('with no coin on offer it is refused, so the next set of coins is tried', async () => {
    const { plan } = await sendAll([])
    await expect(plan).rejects.toMatchObject({ name: 'WERR_INSUFFICIENT_FUNDS' })
  })

  test('with coins that cannot pay the fee it is refused, and the coins are let go', async () => {
    const { plan, released } = await sendAll([{ outputId: 1, satoshis: 3 }])
    await expect(plan).rejects.toMatchObject({ name: 'WERR_INSUFFICIENT_FUNDS' })
    expect(released).toEqual([1])
  })

  test('the build the app bundles (.mjs) carries the same fix as the one tested (.cjs)', () => {
    const out = path.resolve(__dirname, '../node_modules/@bsv/wallet-toolbox-mobile/out')
    for (const name of ['index.mobile.cjs', 'index.mobile.mjs'])
      expect(fs.readFileSync(path.join(out, name), 'utf8')).toContain('for sendMax moreSatoshisNeeded')
  })
})

// The whole choice, as createAction makes it: confirmed coins first, then the ones still unproven.
describe('which coins a send-all takes', () => {
  const held = (outputId: number, satoshis: number, transactionStatus: string) => ({
    outputId,
    transactionId: outputId,
    satoshis,
    txid: String(outputId).repeat(64),
    vout: 0,
    transactionStatus
  })
  const plan = (coins: ReturnType<typeof held>[]) =>
    cjs.__plan(
      {
        telemetry: { enabled: false },
        managedChangePolicy: { maxOutputsPerAction: 8, migrationInputsPerAction: 4, pendingComparisonInputs: 8 },
        findAvailableManagedChangeInputCandidates: async () => coins,
        findTransactionStatusesByIds: async () => new Map(),
        getBeefForTransactions: async () => ({ toUint8Array: () => new Uint8Array(100) })
      },
      [
        1,
        { options: { knownTxids: [] }, labels: [] },
        [],
        [{ satoshis: SEND_ALL, lockingScript: 'aa'.repeat(25) }],
        { basketId: 1, minimumDesiredUTXOValue: 5000, numberOfDesiredUTXOs: 32 },
        [],
        { model: 'sat/kb', value: 100 }
      ]
    )

  test('money that has only just arrived can be sent on: the case that failed on the phone', async () => {
    const funded = await plan([held(1, 50_000, 'unproven')])
    expect(funded.selected.map(c => c.outputId)).toEqual([1])
    expect(funded.result.maxPossibleSatoshisAdjustment?.satoshis).toBeGreaterThan(49_900)
  })

  test('a confirmed coin too small for the fee does not stop it either', async () => {
    const funded = await plan([held(1, 3, 'completed'), held(2, 50_000, 'unproven')])
    expect(funded.selected).toHaveLength(2)
    expect(funded.result.maxPossibleSatoshisAdjustment?.satoshis).toBeGreaterThan(49_900)
  })
})
