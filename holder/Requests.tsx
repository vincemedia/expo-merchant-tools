import React, { useEffect, useRef, useState } from 'react'
import QRCode from 'qrcode'
import type { Bill } from '../server/requests'
import type { connectOwner } from './owner'
export type Operator = Awaited<ReturnType<typeof connectOwner>>
export function Share({ url }: { url: string }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const [msg, set] = useState('')
  useEffect(() => {
    set('')
    void QRCode.toCanvas(ref.current!, url, { width: 212, margin: 4 }).catch(() => set('Use the link below.'))
  }, [url])
  return (
    <div className="share">
      <canvas ref={ref} aria-label="Scan this payment link" />
      <div>
        <input readOnly aria-label="Payment link" value={url} onFocus={e => e.target.select()} />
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
  const draft = useRef(crypto.randomUUID())
  const money = (n: number) => new Intl.NumberFormat(undefined, { style: 'currency', currency }).format(n / 100)
  async function run(query: Record<string, unknown>, form?: HTMLFormElement) {
    if (busy) return
    wait(true)
    set('')
    try {
      const next = await api.bills(query)
      list(next)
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
        <button disabled={busy} onClick={() => run({ action: 'list' })}>
          Refresh requests
        </button>
      </div>
      <p>Send a private link. The BSV price is set when the customer opens checkout.</p>
      <form
        className="tools request-fields"
        onSubmit={e => {
          e.preventDefault()
          const form = e.currentTarget,
            f = new FormData(form)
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
                partial: f.has('partial')
              }
            },
            form
          )
        }}
      >
        <label>
          Amount ({currency})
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
        <label>
          <input type="checkbox" name="partial" /> Allow deposits
        </label>
        <button className="primary" disabled={busy}>
          Create private link
        </button>
      </form>
      {error && <p role="alert">{error}</p>}
      {rows.map(b => {
        const state = b.cancelled
          ? 'Cancelled'
          : b.pending
            ? 'Checking payment'
            : b.paid === b.terms.amount
              ? 'Paid'
              : Date.now() >= +b.due
                ? 'Expired'
                : 'Open'
        return (
          <details
            key={b.id}
            open={selected === b.id}
            onToggle={e => {
              if (e.currentTarget.open) select(b.id)
            }}
          >
            <summary>
              {b.terms.reference || 'Request ' + b.id.slice(0, 8)} · {money(b.terms.amount)} · {state}
            </summary>
            <p>{b.terms.memo}</p>
            <small>
              {money(b.paid)} received · Due {new Date(+b.due).toLocaleString()}
            </small>
            {state === "Open" && selected===b.id && (
              <>
                <Share url={b.url} />
                {!b.paid && (
                  <button disabled={busy} onClick={() => run({ action: 'cancel', id: b.id })}>
                    Cancel unused link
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
