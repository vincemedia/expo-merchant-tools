import React, { useEffect, useRef, useState } from 'react'
import QRCode from 'qrcode'
import type { Bill } from '../server/requests'
import type { connectOwner } from './owner'
export type Operator = Awaited<ReturnType<typeof connectOwner>>
export function Share({ url, label = 'Payment link' }: { url: string; label?: string }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const [msg, set] = useState('')
  useEffect(() => {
    set('')
    void QRCode.toCanvas(ref.current!, url, { width: 212, margin: 4 }).catch(() => set('Use the link below.'))
  }, [url])
  return (
    <div className="share">
      <canvas ref={ref} aria-label={'Scan ' + label} />
      <div>
        <input readOnly aria-label={label} value={url} onFocus={e => e.target.select()} />
        <div className="tools">
          <button
            type="button"
            onClick={() =>
              navigator.clipboard
                ?.writeText(url)
                .then(() => set('Copied'))
                .catch(() => set('Select and copy the link.'))
            }
          >
            Copy link
          </button>
          {!!navigator.share && (
            <button type="button" onClick={() => void navigator.share({ url }).catch(() => {})}>
              Share
            </button>
          )}
          <button type="button" onClick={() => window.print()}>
            Print QR
          </button>
        </div>
        <small role="status">{msg}</small>
      </div>
    </div>
  )
}
export function Requests({ api, currency }: { api: Operator; currency: string }) {
  const [rows, list] = useState<Bill[]>([]),
    [busy, wait] = useState(false),
    [error, set] = useState(''),
    [selected, select] = useState('')
  const [balances, filterBalances] = useState(false)
  const [mode, choose] = useState('private')
  const draft = useRef(crypto.randomUUID())
  async function run(query: Record<string, unknown>, form?: HTMLFormElement) {
    if (busy) return
    wait(true)
    set('')
    try {
      const next = await api.bills(query)
      list(next)
      filterBalances(query.action === 'extend' || query.outstanding === true)
      if (query.action === 'renew') select(next.find(x => x.id === query.id)?.next || next[0]?.id || '')
      if (form) {
        select(draft.current)
        draft.current = crypto.randomUUID()
        form.reset()
      }
    } catch {
      set(
        'Check online checkout setup and refresh requests before trying again. Submitted payments cannot be cancelled.'
      )
    } finally {
      wait(false)
    }
  }
  return (
    <article>
      <div className="line">
        <h2>Request payment</h2>
        <button disabled={busy} onClick={() => run({ action: 'list', outstanding: balances })}>
          Refresh requests
        </button>
      </div>
      <div className="tools">
        {[
          ['private', 'Private request'],
          ['fixed', 'Buy button'],
          ['minimum', 'Tips & donations']
        ].map(([key, title]) => (
          <button key={key} aria-pressed={mode === key} disabled={busy} onClick={() => choose(key)}>
            {title}
          </button>
        ))}
      </div>
      <p>
        {mode === 'private'
          ? 'Send a private link. The BSV price is set when the customer opens checkout.'
          : 'This link is public and reusable. Each buyer gets a separate invoice. Keep personal details out of the reference and note.'}
      </p>
      <form
        className="tools request-fields"
        onSubmit={e => {
          e.preventDefault()
          const form = e.currentTarget,
            f = new FormData(form)
          if (f.has('listed') && !String(f.get('reference')).trim())
            return set('Enter the item name in Reference before listing it.')
          void run(
            {
              action: 'create',
              id: draft.current,
              terms: {
                amount: Math.round(Number(f.get('amount')) * 100),
                currency,
                days: Number(f.get('days')),
                memo: f.get('memo'),
                reference: f.get('reference'),
                repeatDays: f.get('repeatDays') ? Number(f.get('repeatDays')) : undefined,
                listed: f.has('listed') || undefined,
                partial: f.has('partial'),
                mode,
                goal: f.get('goal') ? Math.round(Number(f.get('goal')) * 100) : undefined
              }
            },
            form
          )
        }}
      >
        <label>
          {mode === 'minimum' ? 'Minimum' : 'Amount'} ({currency})
          <input type="number" step=".01" min=".01" max="1000000" inputMode="decimal" name="amount" required />
        </label>
        <label>
          Reference
          <input name="reference" maxLength={80} />
        </label>
        <label>
          Customer note
          <input name="memo" maxLength={160} />
        </label>
        <label>
          Days to pay
          <input type="number" min="1" max="365" name="days" required defaultValue="7" />
        </label>
        {mode === 'fixed' && (
          <label>
            <input type="checkbox" name="listed" />
            Also list on my public menu. Use the reference as the item name.
          </label>
        )}
        {mode === 'private' && (
          <label>
            <input type="checkbox" name="partial" /> Allow deposits
          </label>
        )}
        {mode === 'private' && (
          <details>
            <summary>Repeat this request</summary>
            <label>
              Remind me after this many days
              <input type="number" min="1" max="365" name="repeatDays" />
            </label>
            <small>Check Requests for reminders. You send each new link. Customers approve each payment.</small>
          </details>
        )}
        {mode === 'minimum' && (
          <label>
            Optional public goal
            <input type="number" step=".01" min=".01" max="1000000" name="goal" />
          </label>
        )}
        <button className="primary" disabled={busy}>
          {mode === 'private' ? 'Create private link' : 'Create public button'}
        </button>
      </form>
      {error && <p role="alert">{error}</p>}
      <div className="tools filters">
        <button disabled={busy} aria-pressed={!balances} onClick={() => run({ action: 'list' })}>
          Recent requests
        </button>
        <button disabled={busy} aria-pressed={balances} onClick={() => run({ action: 'list', outstanding: true })}>
          Balances due
        </button>
      </div>
      {balances && !rows.length && <p>No part-paid requests have a balance due.</p>}
      {rows.map(b => {
        const price = (n: number) =>
          new Intl.NumberFormat(undefined, { style: 'currency', currency: b.terms.currency }).format(n / 100)
        const balance = b.terms.amount - b.paid
        const part = b.terms.mode === 'private' && b.terms.partial && b.paid > 0 && balance > 0
        const reusable = b.terms.mode && b.terms.mode !== 'private'
        const state = b.cancelled
          ? 'Cancelled'
          : !reusable && b.pending
            ? 'Checking payment'
            : !reusable && b.paid === b.terms.amount
              ? 'Paid'
              : Date.now() >= +b.due
                ? 'Expired'
                : 'Open'
        const reminder =
          b.terms.repeatDays && state === 'Paid' && !b.next ? Number(b.created) + 86400000 * b.terms.repeatDays : 0
        return (
          <details
            key={b.id}
            open={selected === b.id}
            onToggle={e => {
              if (e.currentTarget.open) select(b.id)
            }}
          >
            <summary>
              {b.terms.reference || 'Request ' + b.id.slice(0, 8)} · {price(b.terms.amount)} ·{' '}
              {part && state === 'Open' ? price(balance) + ' due' : state}
              {reminder && reminder <= Date.now() ? ' · Renewal due' : ''}
            </summary>
            <p>{b.terms.memo}</p>
            {!!reminder && (
              <div className="review">
                <p>Next reminder · {new Date(reminder).toLocaleDateString()}</p>
                <button disabled={busy} onClick={() => run({ action: 'renew', id: b.id })}>
                  Create next request · {price(b.terms.amount)}
                </button>
              </div>
            )}
            {b.next && <button onClick={() => select(b.next!)}>Open next request</button>}
            <small>
              {price(b.paid)} received · Due {new Date(+b.due).toLocaleString()}
            </small>
            {part && (
              <div className="review">
                <strong>{price(balance)} remaining</strong>
                {b.pending ? (
                  <p>Check the submitted payment first. Do not collect again.</p>
                ) : state === 'Expired' ? (
                  <>
                    <p>
                      Confirm the deadline with the customer. Reopening lets anyone with the original private link pay
                      the balance.
                    </p>
                    <button disabled={busy} onClick={() => run({ action: 'extend', id: b.id, due: Number(b.due) })}>
                      Reopen for 7 days
                    </button>
                  </>
                ) : (
                  <p>Share the original link. It updates after each verified payment.</p>
                )}
              </div>
            )}
            {state === 'Open' && selected === b.id && (
              <>
                <Share url={b.url} label={part ? 'Balance link' : 'Payment link'} />
                {b.menu && (
                  <details>
                    <summary>Share the full menu</summary>
                    <p>
                      Includes all available items listed by this shop. Menu orders appear under Payments at location
                      menu.
                    </p>
                    <Share url={b.menu} />
                  </details>
                )}
                {reusable && (
                  <label>
                    Paste into your website
                    <input
                      readOnly
                      onFocus={e => e.target.select()}
                      value={'<a href="' + b.url + '" rel="noreferrer">Pay with BSV</a>'}
                    />
                  </label>
                )}
                {reusable && (
                  <p>Stopping this button prevents new checkouts. Issued invoices stay valid until expiry.</p>
                )}
                {(reusable || !b.paid) && (
                  <button disabled={busy} onClick={() => run({ action: 'cancel', id: b.id })}>
                    {reusable ? 'Stop button' : 'Cancel unused link'}
                  </button>
                )}
              </>
            )}
          </details>
        )
      })}
    </article>
  )
}
