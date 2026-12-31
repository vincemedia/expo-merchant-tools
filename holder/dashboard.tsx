import { LaunchGuide } from './LaunchGuide'
import { ShopMenu } from './Menu'
import { System } from './System'
import { Terminal } from './Terminal'
import { Timeline, exceptionLabel } from './Timeline'
import { Office } from './Office'
import { Requests, Share } from './Requests'
import { ShopSetup, OnlineCheckout } from './ShopSetup'
import type { Setup } from './owner'
import React, { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { connectOwner, type Filter } from './owner'
import { demoOwner } from './sample'
import type { Dashboard } from '../server/dashboard'
import type { Refund } from '../packages/payments'

const base: Filter = { page: 0, refundPage: 0, search: '' }
const money = (n: number, c: string) =>
  new Intl.NumberFormat(undefined, { style: 'currency', currency: c }).format(n / 100)
const date = (n: number) => new Date(n).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })
// Commerceo's overview grid, statistics cards, earnings chart and order list,
// adapted to the local payment model and the till's paper and gold theme.
function Overview({ data }: { data: Dashboard }) {
  const { days, currency } = data
  const gross = days.reduce((a, d) => a + d.gross, 0),
    count = days.reduce((a, d) => a + d.count, 0)
  const max = Math.max(1, ...days.map(d => d.gross))
  const stats = [
    ['Gross accepted', money(gross, currency)],
    ['Payments', String(count)],
    ['Average sale', count ? money(Math.round(gross / count), currency) : '—'],
    [
      'Matched net',
      money(
        days.reduce((n, d) => n + d.net, 0),
        currency
      )
    ]
  ]
  return (
    <section className="overview">
      <div className="stats">
        {stats.map(([title, value]) => (
          <article key={title}>
            <span className="sub">{title}</span>
            <strong>{value}</strong>
          </article>
        ))}
      </div>
      <article className="chart">
        <div className="line">
          <h2>Payment volume</h2>
          <small>7 days · UTC · {currency}</small>
        </div>
        <div className="bars">
          {days.map(d => (
            <div key={d.day}>
              <small>{money(d.gross, currency)}</small>
              <div className="track">
                <i style={{ height: Math.max(2, (100 * d.gross) / max) + '%' }} />
              </div>
              <b>{new Date(d.day * 86400000).toLocaleDateString(undefined, { weekday: 'short', timeZone: 'UTC' })}</b>
            </div>
          ))}
        </div>
      </article>
    </section>
  )
}
declare const __MT_DOCS__: boolean
const publicDemo = typeof __MT_DOCS__ !== 'undefined' && __MT_DOCS__
function DashboardApp() {
  const [data, set] = useState<Dashboard>(),
    [busy, wait] = useState(false),
    [error, fail] = useState(''),
    [demo, practice] = useState(false)
  const [filter, filterBy] = useState(base),
    [search, term] = useState(''),
    [review, choose] = useState<Refund>()
  const session = useRef<Awaited<ReturnType<typeof connectOwner>> | ReturnType<typeof demoOwner> | undefined>(undefined)
  const [setup, configure] = useState(false),
    [online, enable] = useState(false)
  const [section, go] = useState('Overview'),
    [phone, showPhone] = useState(false)
  const revision = useRef(0)
  function lock() {
    go('Overview')
    showPhone(false)
    revision.current++
    session.current = undefined
    configure(false)
    enable(false)
    set(undefined)
    practice(false)
    choose(undefined)
    filterBy(base)
    term('')
    fail('')
    wait(false)
  }
  useEffect(() => {
    window.addEventListener('pagehide', lock)
    return () => window.removeEventListener('pagehide', lock)
  }, [])
  async function load(query = filter, sample?: boolean, decision?: 'approved' | 'declined', settings?: Setup) {
    if (busy) return
    const version = ++revision.current
    wait(true)
    fail('')
    try {
      const api = sample === undefined ? session.current : sample ? demoOwner() : await connectOwner()
      if (!api || version !== revision.current) return
      if ('discover' in api && sample === false) {
        const problem = await api.checkShop()
        if (version !== revision.current) return
        if (problem) {
          fail(problem)
          return
        }
        const info = await api.discover()
        if (version !== revision.current) return
        enable(!!info.online)
        if (!info.configured) {
          session.current = api
          configure(true)
          return
        }
      }
      if (settings && 'create' in api) {
        await api.create(settings)
        if (version !== revision.current) return
      }
      if (decision && review) await api.decide(review, decision)
      const next = await api.report(query)
      if (version !== revision.current) return
      session.current = api
      if (settings || (sample === false && location.hash === '#setup')) go('Setup')
      if (sample !== undefined) practice(sample)
      configure(false)
      set(next)
      filterBy(query)
      choose(undefined)
    } catch {
      if (version === revision.current)
        fail(
          data
            ? 'Check your connection and refresh before retrying.'
            : 'Check the shop address, unlock the owner wallet and match the gateway’s network and identity. If it still fails, ask your host to verify the store and database migration.'
        )
    } finally {
      if (version === revision.current) wait(false)
    }
  }
  useEffect(() => {
    if (publicDemo) void load(base, true)
  }, [])
  const pager = (key: 'page' | 'refundPage', more: boolean) =>
    (more || filter[key] > 0) && (
      <div className="line pager">
        <button disabled={busy || !filter[key]} onClick={() => load({ ...filter, [key]: filter[key] - 1 })}>
          Previous
        </button>
        <span>Page {filter[key] + 1}</span>
        <button disabled={busy || !more} onClick={() => load({ ...filter, [key]: filter[key] + 1 })}>
          Next
        </button>
      </div>
    )
  return (
    <>
      <header className="line">
        <div className="brand">
          <img src="/icon.png" alt="" width="34" height="34" /> Merchant Tools
        </div>
        {data && (
          <div className="tools">
            <b className="badge">{demo ? 'Demo' : data.network === 'test' ? 'Testnet' : 'Mainnet'}</b>
            <button onClick={publicDemo ? () => location.assign('/') : lock}>{demo ? 'Exit demo' : 'Lock'}</button>
          </div>
        )}
        {!data && <a href="/playground.html">Developer playground</a>}
      </header>
      {setup && session.current && 'create' in session.current ? (
        <ShopSetup
          api={session.current}
          busy={busy}
          create={settings => void load(base, undefined, undefined, settings)}
          lock={lock}
        />
      ) : !data ? (
        <article className="welcome">
          <b className="sub">Merchant dashboard</b>
          <h1>{publicDemo ? 'Follow each payment from order to settlement.' : 'Connect your shop'}</h1>
          {publicDemo ? (
            <p>Sample orders only. No wallet or credentials needed.</p>
          ) : (
            <>
              <p>
                Use your owner wallet on {location.host}. Start on testnet with a dedicated receiving wallet. Signing in
                never requests a payment.
              </p>
              <details>
                <summary>First visit or using a phone?</summary>
                <p>
                  1.{' '}
                  <a
                    href="https://merchant-tools-docs.vercel.app/#where-will-you-run-your-shop"
                    target="_blank"
                    rel="noreferrer"
                  >
                    Choose a host
                  </a>{' '}
                  and check the shop address against the installer.
                </p>
                <p>
                  2. Open this shop address in your BRC-100 wallet browser or unlock the desktop wallet on the same
                  device. Use the same public identity and network as your gateway. Never enter recovery words here.
                </p>
                <button aria-expanded={phone} onClick={() => showPhone(!phone)}>
                  {phone ? 'Hide QR' : 'Open on a phone'}
                </button>
                {phone && (
                  <>
                    <p>Scan to continue on your phone. The QR contains only this shop address.</p>
                    <Share label="Shop setup link" url={location.origin + '/dashboard.html#setup'} />
                  </>
                )}
              </details>
            </>
          )}
          {!publicDemo && (
            <a
              href="/dashboard.html#terminal"
              onClick={e => {
                e.preventDefault()
                location.hash = 'terminal'
                location.reload()
              }}
            >
              Open browser terminal
            </a>
          )}
          <div className="tools">
            {!publicDemo && (
              <button className="primary" disabled={busy} onClick={() => load(base, false)}>
                Connect owner wallet
              </button>
            )}
            <button disabled={busy} onClick={() => load(base, true)}>
              Explore demo café
            </button>
          </div>
        </article>
      ) : (
        <>
          <div className="line intro">
            <div>
              <h1>{data.name}</h1>
              <span className="sub">Online and terminal payments · Updated {date(data.at)}</span>
            </div>
            <button disabled={busy} onClick={() => load()}>
              Refresh
            </button>
          </div>
          {!demo && (
            <nav className="tools" aria-label="Shop tools">
              {['Overview', 'Setup', 'Requests', 'Payments', 'Refunds', 'Business', 'Online checkout', 'System'].map(
                n => (
                  <button key={n} aria-pressed={section === n} onClick={() => go(n)}>
                    {n}
                  </button>
                )
              )}
            </nav>
          )}
          {!demo && section === 'Setup' && session.current && 'launch' in session.current && (
            <LaunchGuide api={session.current} online={online} go={go} />
          )}
          {!demo && !online && ['Requests', 'Online checkout'].includes(section) && (
            <article>
              Configure the checkout origin, secret and separate cashier identity on the store before issuing payment
              links.
            </article>
          )}
          {!demo &&
            (section === 'Online checkout' || section === 'Overview') &&
            online &&
            session.current &&
            'online' in session.current && <OnlineCheckout api={session.current} />}
          {!demo && section === 'Requests' && online && session.current && 'bills' in session.current && (
            <Requests api={session.current} currency={data.currency} />
          )}
          {!demo && section === 'Business' && session.current && 'store' in session.current && (
            <Office api={session.current} />
          )}
          {!demo && section === 'System' && session.current && 'system' in session.current && (
            <System api={session.current} />
          )}
          {section === 'Overview' && <Overview data={data} />}
          <article hidden={!demo && section !== 'Refunds'}>
            <div className="line">
              <h2>Refund requests</h2>
              <small>Approval records a decision. No funds move.</small>
            </div>
            {!data.refunds.length && <p>No requests to review.</p>}
            {data.refunds.map(r => (
              <div className="row" key={r.id}>
                <div className="line">
                  <div>
                    <strong>
                      {r.externalOrderId} · {money(r.amount, r.currency)}
                    </strong>
                    <p>{r.reason}</p>
                    {r.external && (
                      <small>
                        Reported externally · {r.external.provider} · {r.external.reference} ·{' '}
                        {date(r.external.reportedAt)}. Confirm with the provider.
                      </small>
                    )}
                  </div>
                  {r.status === 'requested' ? (
                    <button disabled={busy} onClick={() => choose(r)}>
                      Review
                    </button>
                  ) : (
                    <span className="badge">{r.status}</span>
                  )}
                </div>
                {review?.id === r.id && (
                  <div className="review">
                    <p>
                      {r.locationId} · {r.externalRefundId} · {date(r.createdAt)}
                    </p>
                    <p>
                      Original transaction <code>{r.txid}</code>
                    </p>
                    <p>
                      {demo
                        ? 'Practice only. Changes reset on exit.'
                        : 'Sign this decision in your owner wallet. Send any approved refund through your original system.'}
                    </p>
                    <div className="tools">
                      <button disabled={busy} className="primary" onClick={() => load(filter, undefined, 'approved')}>
                        Approve {money(r.amount, r.currency)}
                      </button>
                      <button disabled={busy} onClick={() => load(filter, undefined, 'declined')}>
                        Decline
                      </button>
                      <button disabled={busy} onClick={() => choose(undefined)}>
                        Back
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
            {pager('refundPage', data.moreRefunds)}
          </article>
          <article hidden={!demo && !['Payments', 'Overview'].includes(section)}>
            <div className="line">
              <h2>Payments</h2>
              <form
                className="tools"
                onSubmit={e => {
                  e.preventDefault()
                  void load({ ...filter, search: search.trim(), page: 0 })
                }}
              >
                <input
                  type="search"
                  maxLength={120}
                  aria-label="Find an order"
                  placeholder="Order, location or ID"
                  value={search}
                  onChange={e => term(e.target.value)}
                />
                <button disabled={busy}>Search</button>
              </form>
            </div>
            {!demo && (
              <details>
                <summary>Filter by date · {Intl.DateTimeFormat().resolvedOptions().timeZone}</summary>
                <form
                  className="tools"
                  onSubmit={e => {
                    e.preventDefault()
                    const form = new FormData(e.currentTarget)
                    const start = form.get('from'),
                      end = form.get('to')
                    const last = end ? new Date(end + 'T00:00:00') : undefined
                    if (last) last.setDate(last.getDate() + 1)
                    const from = start ? new Date(start + 'T00:00:00').getTime() : undefined,
                      until = last?.getTime()
                    if (from !== undefined && until !== undefined && from >= until)
                      return fail('Choose an end date on or after the start date.')
                    void load({ ...filter, from, until, page: 0 })
                  }}
                >
                  <label>
                    From
                    <input type="date" name="from" />
                  </label>
                  <label>
                    Through
                    <input type="date" name="to" />
                  </label>
                  <button disabled={busy}>Apply dates</button>
                  <button
                    type="reset"
                    disabled={busy}
                    onClick={() => load({ ...filter, from: undefined, until: undefined, page: 0 })}
                  >
                    Clear dates
                  </button>
                </form>
              </details>
            )}
            {(filter.from !== undefined || filter.until !== undefined) && (
              <p>
                Last updated · {filter.from !== undefined ? new Date(filter.from).toLocaleDateString() : 'Start'} to{' '}
                {filter.until !== undefined ? new Date(filter.until - 1).toLocaleDateString() : 'Now'}
              </p>
            )}
            <div className="tools filters">
              {!demo &&
                (['exceptions', 'checking', 'expired', 'late', 'delivery', 'unmatched'] as const).map(queue => (
                  <button
                    key={queue}
                    aria-pressed={filter.queue === queue}
                    disabled={busy}
                    onClick={() =>
                      load({
                        ...filter,
                        queue: filter.queue === queue ? undefined : queue,
                        page: 0,
                        status: undefined,
                        attention: false
                      })
                    }
                  >
                    {
                      {
                        exceptions: 'Payment exceptions',
                        checking: 'Checking receipt',
                        expired: 'Expired quotes',
                        late: 'Waiting over 5 min',
                        delivery: 'Paid · delivery failed',
                        unmatched: 'No settlement'
                      }[queue]
                    }
                  </button>
                ))}
              {!demo && (
                <button
                  aria-pressed={!!filter.attention}
                  disabled={busy}
                  onClick={() =>
                    load({ ...filter, page: 0, queue: undefined, status: undefined, attention: !filter.attention })
                  }
                >
                  Needs review
                </button>
              )}
              {['', 'accepted', 'pending', 'requested', 'cancelled'].map(k => (
                <button
                  key={k}
                  disabled={busy}
                  aria-pressed={!filter.queue && !filter.attention && (filter.status || '') === k}
                  onClick={() =>
                    load({ ...filter, attention: false, queue: undefined, status: k || undefined, page: 0 })
                  }
                >
                  {k || 'All'}
                </button>
              ))}
            </div>
            {!data.payments.length && (
              <div className="line">
                <p>No matching payments.</p>
                <button
                  disabled={busy}
                  onClick={() => {
                    term('')
                    void load(base)
                  }}
                >
                  Show all payments
                </button>
              </div>
            )}
            {data.payments.map(p => (
              <details key={p.id} className="row">
                <summary>
                  <div>
                    <strong>{p.externalOrderId}</strong>
                    <small>
                      {p.locationId} · {date(p.updatedAt)}
                    </small>
                  </div>
                  <span className={'badge ' + p.status}>
                    {p.status === 'pending' && p.reason ? exceptionLabel[p.reason] || p.status : p.status}
                  </span>
                  <b>{money(p.amount, p.currency)}</b>
                </summary>
                <div className="review">
                  <p>
                    {p.mode} · {p.id}
                  </p>
                  {p.lines?.map((line, i) => (
                    <p key={i}>{line}</p>
                  ))}
                  {p.txid && (
                    <p>
                      {p.sats?.toLocaleString()} sat · <code>{p.txid}</code>
                    </p>
                  )}
                  {!demo && session.current && 'timeline' in session.current && (
                    <Timeline api={session.current} p={p} refresh={() => void load()} />
                  )}
                  {p.settlement ? (
                    <p>
                      Settlement {p.settlement.reference} · Gross {money(p.settlement.gross, p.currency)} · Fees{' '}
                      {money(p.settlement.fee, p.currency)} · Net {money(p.settlement.net, p.currency)}
                    </p>
                  ) : p.status === 'accepted' ? (
                    <p>No matching settlement yet.</p>
                  ) : p.status === 'pending' ? (
                    <p>Check this payment before releasing goods or collecting again.</p>
                  ) : null}
                </div>
              </details>
            ))}
            {pager('page', data.more)}
          </article>
        </>
      )}
      <div className="notice" role="status">
        {busy ? 'Waiting for the wallet or store…' : error}
      </div>
    </>
  )
}
createRoot(document.getElementById('root')!).render(
  !publicDemo && location.hash.startsWith('#menu.') ? (
    <ShopMenu />
  ) : !publicDemo && location.hash === '#terminal' ? (
    <Terminal />
  ) : (
    <DashboardApp />
  )
)
