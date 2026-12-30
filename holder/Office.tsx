import React, { useState } from 'react'
import type { Operator } from './Requests'
import type { Item, Store, Action } from '../src/pos/store'

export function download(name: string, data: string, type = 'application/json') {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([data], { type }))
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 30000)
}
function product(f: FormData, old?: Item): Item {
  return {
    ...old,
    id: old?.id || crypto.randomUUID(),
    name: String(f.get('name')),
    category: String(f.get('category')),
    price: Math.round(Number(f.get('price')) * 100),
    stock: Number(f.get('stock')),
    barcode: String(f.get('barcode'))
  }
}
export function Office({ api }: { api: Operator }) {
  const [shop, set] = useState<Store>(),
    [busy, wait] = useState(false),
    [error, fail] = useState(''),
    [page, show] = useState(''),
    [query, search] = useState('')
  async function load(section: string, action?: Action) {
    if (busy) return
    wait(true)
    fail('')
    try {
      const data = await api.store(action, shop?.revision || '')
      set(data)
      show(section)
      search('')
    } catch {
      fail('Could not update the shop. Refresh and check the original records before retrying.')
    } finally {
      wait(false)
    }
  }
  async function exportBooks(f: FormData) {
    wait(true)
    fail('')
    try {
      const result = await api.books(String(f.get('from')), String(f.get('to')))
      download('merchant-books.json', JSON.stringify(result, null, 2))
    } catch {
      fail('Check the reporting dates and the shop time zone.')
    } finally {
      wait(false)
    }
  }
  function editor(i?: Item) {
    return (
      <form
        className="tools request-fields"
        key={shop?.revision}
        onSubmit={e => {
          e.preventDefault()
          void load(page, {
            type: 'item',
            item: product(new FormData(e.currentTarget), i),
            expected: i,
            movement: 'Correction'
          })
        }}
      >
        <label>
          Name
          <input name="name" required maxLength={80} defaultValue={i?.name} />
        </label>
        <label>
          Category
          <input name="category" required maxLength={80} defaultValue={i?.category || 'General'} />
        </label>
        <label>
          Barcode
          <input name="barcode" maxLength={64} defaultValue={i?.barcode} />
        </label>
        <label>
          Price ({shop?.config.currency})
          <input name="price" type="number" step=".01" min=".01" required defaultValue={i && i.price / 100} />
        </label>
        <label>
          Stock count
          <input name="stock" type="number" min="0" required defaultValue={i?.stock ?? 0} />
        </label>
        <button disabled={busy} className="primary">
          {i ? 'Save changes' : 'Add product'}
        </button>
      </form>
    )
  }
  return (
    <article>
      <div className="tools">
        {['Products', 'Team', 'Reports', 'Loyalty', 'Shop settings'].map(n => (
          <button key={n} disabled={busy} aria-pressed={page === n} onClick={() => (page === n ? show('') : load(n))}>
            {n}
          </button>
        ))}
      </div>
      {error && <p role="alert">{error}</p>}
      {shop && page && (
        <section key={page}>
          <div className="line">
            <h2>{page}</h2>
            <button disabled={busy} onClick={() => load(page)}>
              Reload
            </button>
          </div>
          {page === 'Products' && (
            <>
              <details>
                <summary>New product</summary>
                {editor()}
              </details>
              <input
                type="search"
                aria-label="Find product"
                value={query}
                onChange={e => search(e.target.value)}
                placeholder="Name, category or barcode"
              />
              {shop.items
                .filter(
                  i =>
                    !i.archived && [i.name, i.barcode, i.category].join(' ').toLowerCase().includes(query.toLowerCase())
                )
                .map(i => (
                  <details key={i.id}>
                    <summary>
                      {i.name} · {(i.price / 100).toFixed(2)} {shop.config.currency} · {i.stock} left
                    </summary>
                    {editor(i)}
                  </details>
                ))}
            </>
          )}
          {page === 'Team' && (
            <>
              <p>
                Pair new tills and approve cashier identities in the app. Store access and gateway approval are
                separate.
              </p>
              {Object.entries(shop.staff).map(([id, name]) => (
                <details key={id}>
                  <summary>
                    {name} · {shop.shifts.some(s => s.user === id && !s.closed) ? 'On shift' : 'Off shift'}
                  </summary>
                  <p>{id}</p>
                  <button disabled={busy} onClick={() => load(page, { type: 'staff', key: id, name, active: false })}>
                    Revoke store access
                  </button>
                </details>
              ))}
              <p>{shop.shifts.filter(s => !s.closed).length} open shifts</p>
            </>
          )}
          {page === 'Loyalty' && (
            <>
              <h3>{shop.program.title}</h3>
              <p>
                {shop.program.goal} points for {shop.items.find(i => i.id === shop.program.reward)?.name || 'a reward'}{' '}
                · {shop.vouchers?.length || 0} voucher records
              </p>
              <p>Check individual cards with the holder at the issuing till. Personal details remain there.</p>
            </>
          )}
          {page === 'Reports' && (
            <>
              <p>
                Standalone sales and journal · {shop.config.zone || 'Set a time zone in shop settings'}. Reconcile
                external orders in their own system.
              </p>
              <form
                className="tools request-fields"
                onSubmit={e => {
                  e.preventDefault()
                  void exportBooks(new FormData(e.currentTarget))
                }}
              >
                <label>
                  From
                  <input type="date" name="from" required />
                </label>
                <label>
                  Through
                  <input type="date" name="to" required />
                </label>
                <button disabled={busy || !shop.config.zone}>Download books</button>
              </form>
              <h3>Recent shifts</h3>
              {shop.shifts.slice(0, 20).map(s => (
                <p key={s.id}>
                  {new Date(s.at).toLocaleString()} · {shop.staff[s.user] || 'Owner'} · {s.closed ? 'Closed' : 'Open'}
                </p>
              ))}
            </>
          )}
          {page === 'Shop settings' && (
            <form
              key={shop.revision}
              className="tools request-fields"
              onSubmit={e => {
                e.preventDefault()
                const f = new FormData(e.currentTarget)
                void load(page, {
                  type: 'settings',
                  settings: {
                    ...shop.config,
                    name: String(f.get('name')),
                    zone: String(f.get('zone')),
                    footer: String(f.get('footer'))
                  }
                })
              }}
            >
              <label>
                Business name
                <input name="name" maxLength={80} required defaultValue={shop.config.name} />
              </label>
              <label>
                Time zone
                <input
                  name="zone"
                  required
                  defaultValue={shop.config.zone || Intl.DateTimeFormat().resolvedOptions().timeZone}
                />
              </label>
              <label>
                Receipt footer
                <input name="footer" maxLength={160} defaultValue={shop.config.footer} />
              </label>
              <button disabled={busy}>Save settings</button>
            </form>
          )}
        </section>
      )}
    </article>
  )
}
