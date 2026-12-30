import React, { useEffect, useRef, useState } from 'react'
import { connectOwner } from './owner'
import type { Operator } from './Requests'
import QRCode from 'qrcode'
type Draft = { id: string; amount: number; currency: string }
export function Terminal() {
  const [info, set] = useState<{ name: string; currency: string; network: string; url?: string }>(),
    [busy, wait] = useState(false),
    [status, message] = useState(''),
    [paid, finish] = useState(false)
  const session = useRef<Operator | undefined>(undefined),
    destination = useRef(''),
    draft = useRef<Draft | undefined>(undefined),
    canvas = useRef<HTMLCanvasElement>(null)
  const slot = 'mt.browser.order'
  function lock() {
    session.current = undefined
    set(undefined)
    message('')
    finish(false)
    draft.current = undefined
  }
  useEffect(() => {
    window.addEventListener('pagehide', lock)
    return () => window.removeEventListener('pagehide', lock)
  }, [])
  async function send(action: string, amount?: number) {
    wait(true)
    message('')
    try {
      if (!session.current) {
        const response = await fetch('/api/v1/terminal', { cache: 'no-store', redirect: 'error' })
        if (!response.ok) throw Error()
        destination.current = (await response.json()).owner
        session.current = await connectOwner()
      }
      const api = session.current
      const key = slot + destination.current + api.owner
      if (action === 'open') {
        const saved = sessionStorage.getItem(key)
        if (saved) {
          draft.current = JSON.parse(saved)
          action = 'charge'
        }
      }
      if (amount && info && !draft.current) {
        draft.current = { id: crypto.randomUUID(), amount, currency: info.currency }
        sessionStorage.setItem(key, JSON.stringify(draft.current))
      }
      const next = await api.terminal(destination.current, { action, ...draft.current })
      if (session.current !== api) return
      if (action === 'cancel' || (action === 'charge' && !next.url)) {
        sessionStorage.removeItem(key)
        draft.current = undefined
      }
      set(next)
    } catch {
      if (!info) session.current = undefined
      message(
        draft.current
          ? 'Check the original order. If already submitted, do not charge again.'
          : 'Connect an approved cashier wallet on the shop network. Check online checkout setup.'
      )
    } finally {
      wait(false)
    }
  }
  useEffect(() => {
    if (!info?.url || paid) return
    const url = info.url
    let active = true,
      timer: ReturnType<typeof setTimeout>
    if (canvas.current) void QRCode.toCanvas(canvas.current, url, { width: 256, margin: 4 })
    async function poll() {
      try {
        const res = await fetch('/api/v1/checkout', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ key: new URL(url).hash.slice(1) }),
          signal: AbortSignal.timeout(20000)
        })
        if (!res.ok) throw Error()
        const r = await res.json()
        if (!active) return
        if (r.amount !== draft.current?.amount || r.currency !== draft.current?.currency) throw Error()
        if (r.status === 'accepted' && r.receipt?.txid) {
          message('Paid · ' + r.receipt.txid.slice(-10))
          finish(true)
          return
        }
        message(
          r.submitted
            ? 'Checking payment. Do not charge again.'
            : r.status === 'expired'
              ? 'Quote expired. Refresh the original order.'
              : 'Waiting for payment'
        )
      } catch {
        if (active) message('Connection interrupted. Keep this order open.')
      }
      if (active) timer = setTimeout(poll, 4000)
    }
    void poll()
    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [info, paid])
  return (
    <article className="welcome">
      <span className="badge">
        {info ? info.name + ' · ' + (info.network === 'main' ? 'Mainnet' : 'Testnet') : 'Merchant Tools'}
      </span>
      <h1>BSV terminal</h1>
      {!info ? (
        <button className="primary" disabled={busy} onClick={() => send('open')}>
          Connect cashier wallet
        </button>
      ) : draft.current ? (
        <>
          <h2>
            {info.currency} {(draft.current.amount / 100).toFixed(2)}
          </h2>
          {!paid && info.url && <canvas ref={canvas} aria-label="Scan to pay with BSV" />}
          {paid ? (
            <button
              className="primary"
              onClick={() => {
                sessionStorage.removeItem(slot + destination.current + session.current!.owner)
                draft.current = undefined
                set({ ...info, url: undefined })
                finish(false)
                message('')
              }}
            >
              New payment
            </button>
          ) : (
            <div className="tools">
              <button disabled={busy} onClick={() => send('charge')}>
                Check order
              </button>
              <button disabled={busy} onClick={() => send('cancel')}>
                Cancel unpaid order
              </button>
            </div>
          )}
        </>
      ) : (
        <form
          className="tools request-fields"
          onSubmit={e => {
            e.preventDefault()
            void send('charge', Math.round(Number(new FormData(e.currentTarget).get('amount')) * 100))
          }}
        >
          <label>
            Amount ({info.currency})
            <input type="number" step=".01" min=".01" max="1000000" inputMode="decimal" name="amount" required />
          </label>
          <button disabled={busy} className="primary">
            Show payment QR
          </button>
        </form>
      )}
      <p role="status">{status}</p>
      {info && (
        <button disabled={busy} onClick={lock}>
          Lock
        </button>
      )}
    </article>
  )
}
