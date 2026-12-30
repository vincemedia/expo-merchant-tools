import React, { useEffect, useRef, useState } from 'react'
import type { Launch, LaunchCommand } from '../server/launch'
import type { LaunchCheck } from '../server/launchCheck'
import { OnlineCheckout } from './ShopSetup'
import { Share, type Operator } from './Requests'
import { PairStore, linked } from './PairStore'

const docs = 'https://merchant-tools-docs.vercel.app/'
const when = (ms?: number) => (ms ? new Date(ms).toLocaleString() : 'No record')
const steps = ['Host', 'Wallet', 'Business', 'First payment', 'How you sell', 'Recovery', 'Opening review']
export function LaunchGuide({ api, online, go }: { api: Operator; online: boolean; go: (section: string) => void }) {
  const [state, set] = useState<Launch>(),
    [busy, wait] = useState(false),
    [error, fail] = useState(''),
    [active, approve] = useState(false)
  const [step, select] = useState(4),
    [report, check] = useState<LaunchCheck>()
  const started = useRef(false)
  const test = api.network === 'testnet'
  const trial = state?.trial,
    wallet = report?.wallet
  const paid = trial?.state === 'accepted'
  const connected = state && linked(state)
  const issues = report ? [...report.issues, ...report.recovery] : []
  if (report && report.checkout !== location.origin)
    issues.push('Open the dashboard on the configured HTTPS checkout address.')
  const current = report && report.until > Date.now() && report.network === (test ? 'test' : 'main')
  const ready = current && !!wallet && !issues.length && connected && (test ? paid : !!report.review)
  const [expired, expire] = useState(false)
  useEffect(() => {
    if (!report) return
    const reset = () => expire(true)
    const timeout = setTimeout(reset, Math.max(0, report.until - Date.now()))
    document.addEventListener('visibilitychange', reset)
    return () => {
      clearTimeout(timeout)
      document.removeEventListener('visibilitychange', reset)
    }
  }, [report])
  async function run(cmd: LaunchCommand, initial = false) {
    if (busy) return false
    wait(true)
    fail('')
    check(undefined)
    try {
      const data = await api.launch(cmd)
      set(data)
      if (initial && (data.trial?.state === 'accepted' || !test)) select(linked(data) ? 6 : 5)
      return true
    } catch {
      fail(
        'Could not confirm setup. Check the owner wallet, shop connection and database migration. Refresh before trying again.'
      )
      return false
    } finally {
      wait(false)
    }
  }
  useEffect(() => {
    if (!started.current) {
      started.current = true
      void run({ action: 'status' }, true)
    }
  }, [])
  async function review() {
    wait(true)
    fail('')
    check(undefined)
    try {
      const result = await api.launchCheck(paid ? trial.invoice : undefined)
      set(result.state)
      check(result)
      expire(false)
    } catch {
      fail('Could not verify the shop. Check your owner wallet, gateway and System, then run the checks again.')
    } finally {
      wait(false)
    }
  }
  const done = [
    true,
    true,
    true,
    test ? paid : !!report?.review,
    connected,
    current && !!wallet && !expired && !report?.recovery.length,
    ready && !expired
  ]
  return (
    <section className="launch">
      <article className="stack">
        <small>SHOP SETUP · {api.network}</small>
        <nav aria-label="Setup steps" className="stack">
          {steps.map((label, i) => (
            <button
              key={label}
              aria-current={step === i + 1 ? 'step' : undefined}
              onClick={() => select(i + 1)}
              disabled={busy}
            >
              <span aria-label={done[i] ? 'Complete' : 'Step ' + (i + 1)}>{done[i] ? '✓' : i + 1}</span>{' '}
              {i === 3 && !test ? 'Testnet review' : label}
            </button>
          ))}
        </nav>
        <small>Saved to your shop. We recheck time-sensitive results each visit.</small>
      </article>
      <article className="stack">
        <div className="line">
          <b className="badge">Step {step} of 7</b>
          <span role="status">{busy ? 'Waiting for wallet or shop…' : state?.currency}</span>
        </div>
        {error && <p role="alert">{error}</p>}
        {step === 1 && (
          <>
            <h2>Your shop is hosted at {location.host}</h2>
            <p>Keep this address for future visits. Back up the receiving gateway and shop database together.</p>
            <a href={docs + 'deployment.html'} target="_blank" rel="noreferrer">
              Hosting instructions
            </a>
            <button onClick={() => select(2)}>Check wallet</button>
          </>
        )}
        {step === 2 && (
          <>
            <h2>Connected owner wallet</h2>
            <p>Compare this public identity with your installer or gateway operator.</p>
            <pre>{api.owner}</pre>
            <p>
              If it differs, lock the dashboard and switch wallets. Never enter private keys or recovery words here.
            </p>
            <button onClick={() => select(3)}>Review business</button>
          </>
        )}
        {step === 3 && (
          <>
            <h2>Your trading currency is {state?.currency}</h2>
            <p>
              Check your shop name above. Review prices and taxes before your first order. An external register sends
              its own final amount.
            </p>
            <button onClick={() => go('Business')}>Edit business details</button>
            <button className="primary" onClick={() => select(4)}>
              Continue
            </button>
          </>
        )}
        {step === 4 && (
          <>
            {test ? (
              <>
                <h2>Take a test payment</h2>
                <p>
                  Use a different buyer wallet. Switch it to testnet and get{' '}
                  <a href="https://bsvfaucet.com/" target="_blank" rel="noreferrer">
                    test coins
                  </a>{' '}
                  for the payment and fee. No buyer registration needed.
                </p>
              </>
            ) : (
              <>
                <h2>Mainnet · real money</h2>
                <p>
                  Run the first payment on a separate testnet shop. Your operator must review those results before
                  opening here.
                </p>
              </>
            )}
            {!online ? (
              <p>
                Ask your host to configure the gateway and a separate online cashier.{' '}
                <a href={docs + 'commerce.html'} target="_blank" rel="noreferrer">
                  Checkout setup
                </a>
              </p>
            ) : (
              (!test || !trial || trial.state === 'closed') && (
                <OnlineCheckout
                  api={api}
                  checked={enabled => {
                    approve(enabled)
                    check(undefined)
                  }}
                />
              )
            )}
            {test && state && (!trial || trial.state === 'closed') && (
              <>
                {trial && (
                  <p>
                    This request closed or your currency changed. Check the original payment before creating another.
                  </p>
                )}
                <button className="primary" disabled={!active || busy} onClick={() => run({ action: 'trial' })}>
                  Create {state.currency} 1.00 test request
                </button>
              </>
            )}
            {trial?.state === 'open' && (
              <>
                <b>{state?.currency} 1.00 · Testnet only</b>
                <p>
                  Scan with the buyer’s wallet, check the amount and approve once. If already approved, check the
                  receipt here.
                </p>
                <Share url={trial.url} />
                <small>Request expires {when(trial.due)}</small>
              </>
            )}
            {trial?.state === 'submitted' && (
              <p role="status">Payment submitted. Wait for the original receipt. Do not pay again.</p>
            )}
            {trial?.state === 'unverified' && (
              <p role="alert">
                This request needs investigation. Review the original payment in Payments. Do not charge again.
              </p>
            )}
            {paid && (
              <>
                <b>Receipt verified · {trial.sats?.toLocaleString()} sat</b>
                <details>
                  <summary>Transaction and invoice</summary>
                  <pre>
                    {trial.txid}
                    {'\n'}
                    {trial.invoice}
                  </pre>
                </details>
              </>
            )}
            {trial && !paid && (
              <button disabled={busy} onClick={() => run({ action: 'status' })}>
                Check receipt
              </button>
            )}
            {(!test || paid) && (
              <button className="primary" onClick={() => select(5)}>
                Choose how to sell
              </button>
            )}
          </>
        )}
        {step === 5 && state && <PairStore state={state} busy={busy} run={run} next={() => select(6)} />}
        {step === 6 && (
          <>
            <h2>Can you recover your shop?</h2>
            <p>
              Restore the owner wallet in private and match its public identity. Then back up the shop and rehearse a
              restore on an isolated host. Compare the receipt, balance and sales with your own records.
            </p>
            <a href={docs + 'deployment.html#back-up-and-restore-the-whole-shop'} target="_blank" rel="noreferrer">
              Backup and restore instructions
            </a>
            <p>
              Your wallet signs a read-only request for the gateway balance, maintenance dates and test receipt. No
              funds move.
            </p>
            {wallet && (
              <div className="review stack">
                <b>Signed balance · {wallet.sats.toLocaleString()} sat</b>
                <small>
                  {wallet.gateway} · {when(wallet.at)}
                </small>
                <div>
                  Encrypted backup · {when(wallet.health.backup)}
                  <br />
                  Restore drill · {when(wallet.health.drill)}
                  <br />
                  Storage certificate expires · {when(wallet.health.expiry)}
                </div>
                {test && !report?.recovery.length && <b>Gateway receipt matches your test payment</b>}
                <small>These dates come from your host. Confirm you can access the offline copies yourself.</small>
              </div>
            )}
            {report?.recovery.map(x => (
              <p key={x}>{x}</p>
            ))}
            <button disabled={busy} onClick={review}>
              Verify wallet and recovery
            </button>
            <button className="primary" disabled={busy} onClick={() => select(7)}>
              Review opening checks
            </button>
          </>
        )}
        {step === 7 && (
          <>
            <h2>{test ? 'Review the test shop' : ready && !expired ? 'Live checks passed' : 'Hold live sales'}</h2>
            <p>
              {test
                ? 'This shop stays on testnet. Use a separate deployment, wallet, credentials and database for live sales.'
                : 'Check your independent release record and approved sales channel before opening.'}
            </p>
            {!test && !report?.review && (
              <details>
                <summary>How to record the review</summary>
                <p>
                  After independent sign-off, the operator runs the pilot check on a trusted host with the review
                  reference. Use the web option only for a browser-only deployment.
                </p>
                <pre>npm run pilot:check -- --record-review REVIEW-ID</pre>
              </details>
            )}
            {report?.review && <b>Operator review · {report.review}</b>}
            {issues.length > 0 && (
              <ul>
                {issues.map(x => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            )}
            {report && (!current || expired) && <p>Checks expired. Run them again for fresh evidence.</p>}
            <div className="tools">
              <button disabled={busy} onClick={review}>
                Run opening checks
              </button>
              <button onClick={() => go('System')}>System</button>
            </div>
            {ready && !expired && (
              <>
                <b>{test ? 'Test shop checks passed' : 'Ready for the reviewed sales channel'}</b>
                {state?.route === 'terminal' ? (
                  <button
                    className="primary"
                    onClick={() => {
                      location.hash = 'terminal'
                      location.reload()
                    }}
                  >
                    {test ? 'Open test terminal' : 'Start selling'}
                  </button>
                ) : (
                  <>
                    <p>
                      Start an order in your connected {state?.route}. Wait for a verified payment before releasing
                      goods.
                    </p>
                    <button className="primary" onClick={() => go('Payments')}>
                      Follow incoming payments
                    </button>
                  </>
                )}
              </>
            )}
            <a target="_blank" rel="noreferrer" href={docs + 'pilot-operations.html#release-gate'}>
              Live deployment requirements
            </a>
          </>
        )}
        {error && (
          <button disabled={busy} onClick={() => run({ action: 'status' })}>
            Refresh setup
          </button>
        )}
      </article>
    </section>
  )
}
