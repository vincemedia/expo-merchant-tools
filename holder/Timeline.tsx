import React, { useState } from 'react'
import type { Operator } from './Requests'
import type { DashboardPayment } from '../server/dashboard'
export const exceptionLabel: Record<string, string> = {
  short_response: 'Too little offered',
  excess_response: 'Too much offered',
  late_response: 'Late response',
  conflict: 'Conflict',
  rejected: 'Rejected',
  invalid: 'Invalid status',
  invoice_mismatch: 'Invoice mismatch',
  receipt_mismatch: 'Receipt mismatch',
  expired: 'Expired',
  awaiting_dual: 'Checking both sources',
  awaiting_multiple: 'Checking nodes'
}
const actions: Record<string, string> = {
  short_response:
    'Response below the quoted amount. The store declined it. Check the wallet before requesting any balance.',
  excess_response: 'Response above the quoted amount. The store declined it. Verify funds before considering a refund.',
  late_response: 'Response arrived after expiry. Check the wallet and original order before renewing the quote.',
  invalid: 'A broadcaster returned an invalid response. Check the network and provider settings before retrying.',
  awaiting_dual: 'Waiting for both broadcasters to confirm this transaction. Hold the order.',
  awaiting_multiple: 'Waiting for evidence from multiple nodes. Hold the order.',
  backup_verified: 'Merchant receipt verified using the backup broadcaster. Check the primary service.',
  dual_verified: 'Merchant receipt verified with both broadcasters.',
  expired: 'Unused quote expired. Reopen the request for a new price.',
  gateway: 'Waiting for the merchant gateway. Hold the order.',
  submitted: 'Response saved. Do not charge again.',
  invoice_mismatch: 'Invoice mismatch. Hold for owner review.',
  receipt_mismatch: 'Receipt mismatch. Hold for owner review.',
  conflict: 'Conflicting transaction. Hold for owner review.',
  rejected: 'Transaction rejected. Check with the owner.',
  unknown: 'Network status unavailable. Hold the order.',
  pending: 'Waiting for network verification.',
  recording: 'Checking the store record.',
  verified: 'Merchant receipt and network verified.'
}
export function Timeline({ api, p, refresh }: { api: Operator; p: DashboardPayment; refresh: () => void }) {
  const [rows, set] = useState<{ state: string; at: number; retry?: string }[]>([]),
    [busy, wait] = useState(false),
    [error, fail] = useState('')
  const [text, edit] = useState('')
  const noteId = React.useRef('')
  async function load(action: string, event?: string) {
    wait(true)
    fail('')
    try {
      set(await api.timeline(p.id, action, event, action === 'note' ? text : undefined))
      if (action === 'note') {
        edit('')
        noteId.current = ''
      }
      if (action !== 'view') refresh()
    } catch {
      fail('Could not check the payment. Keep the original order.')
    } finally {
      wait(false)
    }
  }
  return (
    <div>
      {p.rate && (
        <p>
          1 BSV · {new Intl.NumberFormat(undefined, { style: 'currency', currency: p.currency }).format(p.rate / 100)} ·{' '}
          {p.source?.split('/')[0]}{' '}
          {Number.isSafeInteger(Number(p.source?.split('/')[1]))
            ? ' · ' + new Date(Number(p.source?.split('/')[1])).toLocaleString()
            : ''}
        </p>
      )}
      {p.checked && <p>Last checked · {new Date(p.checked).toLocaleString()}</p>}
      {p.submittedTxid && (
        <p>
          Submitted transaction · <code>{p.submittedTxid}</code>
        </p>
      )}
      {p.reason && <p>{actions[p.reason] || p.reason}</p>}
      {p.failed && <p>Store notification delayed. Retry delivery only.</p>}
      <div className="tools">
        <button disabled={busy} onClick={() => load('view')}>
          Payment history
        </button>
        {p.mode === 'hosted' && p.status === 'pending' && p.submittedTxid && (
          <button disabled={busy} onClick={() => load('recheck')}>
            Check original payment
          </button>
        )}
      </div>
      <details>
        <summary>Add private reconciliation note</summary>
        <form
          className="tools"
          onSubmit={e => {
            e.preventDefault()
            noteId.current ||= crypto.randomUUID()
            void load('note', noteId.current)
          }}
        >
          <label>
            Journal or collection reference
            <input
              disabled={busy}
              value={text}
              onChange={e => {
                noteId.current = ''
                edit(e.target.value)
              }}
              maxLength={240}
              required
            />
          </label>
          <button disabled={busy || !text.trim()}>Save to history</button>
        </form>
        <small>Owner only. Keep personal details and wallet secrets out of permanent notes.</small>
      </details>
      <ol>
        {rows.map((r, i) => (
          <li key={i}>
            {new Date(r.at).toLocaleString()} · {actions[r.state] || r.state}
            {r.retry && (
              <button disabled={busy} onClick={() => load('replay', r.retry)}>
                Retry notification
              </button>
            )}
          </li>
        ))}
      </ol>
      <p role="status">{error}</p>
    </div>
  )
}
