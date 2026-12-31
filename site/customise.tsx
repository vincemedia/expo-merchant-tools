import React, { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  currencies,
  readShopDraft,
  validateDraft,
  draftSettings,
  draftItems,
  type ShopDraft
} from '../src/pos/shopDraft'
import { money, totals, empty } from '../src/pos/store'
import { templates, available, generate, instructions, proposed } from './assistant'

function Help({ label }: { label: string }) {
  if (location.protocol !== 'file:') return <a href="/customisation.html">{label} →</a>
  return (
    <details>
      <summary>{label}</summary>
      <ol>
        <li>
          Pick a sample or describe your products. You can edit names, prices, tax and stock yourself without internet
          access.
        </li>
        <li>
          To try AI, copy the request to your own assistant. Only share public information. Paste the answer back,
          review it and use Undo if needed.
        </li>
        <li>
          Try a sale. Check the total and download the file before closing this window. Reopen it here to make changes.
        </li>
        <li>
          Ask your store administrator for an app that supports shop drafts. In a new standalone shop, choose Open a
          shop draft. Check currency and tax before saving.
        </li>
        <li>
          In Stock, import the same file to add new products. If any names already exist, remove them from the draft
          first. No payments can be made from this file.
        </li>
      </ol>
    </details>
  )
}
const explain = (e: unknown) => (e instanceof Error ? e.message : 'Check your shop details.')
function Summary({ shop }: { shop: ShopDraft }) {
  return (
    <section className="review">
      <h2>{shop.name}</h2>
      <strong>
        {shop.currency} · {shop.taxPercent}% tax {shop.included ? 'included' : 'added'}
      </strong>
      {shop.products.map(p => (
        <div className="line" key={p.name}>
          <span>
            {p.name} · {p.category}
          </span>
          <b>
            {p.price} × {p.stock} in stock
          </b>
        </div>
      ))}
      <p>{shop.footer}</p>
    </section>
  )
}
function Changes({ before, after }: { before: ShopDraft; after: ShopDraft }) {
  const changes: string[] = []
  if (before.name !== after.name) changes.push(`Shop name changed from “${before.name}” to “${after.name}”`)
  if (before.footer !== after.footer) changes.push(`Receipt message changed to “${after.footer}”`)
  for (const p of before.products) {
    const next = after.products.find(item => item.name === p.name)
    if (!next) changes.push(`Removed ${p.name}`)
    else {
      if (next.price !== p.price)
        changes.push(`${p.name} price changed from ${p.price} to ${next.price} ${before.currency}`)
      if (next.stock !== p.stock) changes.push(`${p.name} stock changed from ${p.stock} to ${next.stock}`)
      if (next.category !== p.category) changes.push(`Moved ${p.name} to ${next.category}`)
    }
  }
  for (const p of after.products)
    if (!before.products.some(item => item.name === p.name)) changes.push(`Added ${p.name}`)
  return changes.length ? (
    <section>
      <strong>What changed</strong>
      <ul>
        {changes.map((c, i) => (
          <li key={i}>{c}</li>
        ))}
      </ul>
    </section>
  ) : (
    <p>No changes to shop details or products.</p>
  )
}
function Assistant({ shop, apply, back }: { shop?: ShopDraft; apply: (value: ShopDraft) => void; back?: () => void }) {
  const [text, describe] = useState(''),
    [raw, paste] = useState(''),
    [local, enable] = useState(false),
    [busy, wait] = useState(false)
  const [copy, setCopy] = useState(''),
    [error, fail] = useState(''),
    [review, show] = useState<ShopDraft>()
  const request = useRef<AbortController | null>(null)
  useEffect(() => {
    void available().then(enable)
    return () => request.current?.abort()
  }, [])
  const prompt = instructions(text, shop)
  async function copyPrompt() {
    try {
      await navigator.clipboard.writeText(prompt)
      setCopy('Copied. Paste into your AI chat, then bring its reply back here.')
    } catch {
      setCopy('Open the request below and copy it manually.')
    }
  }
  function check(answer: string) {
    fail('')
    try {
      show(proposed(answer, shop))
    } catch (e) {
      fail(explain(e))
    }
  }
  async function ask() {
    const control = new AbortController()
    request.current = control
    wait(true)
    fail('')
    const timer = setTimeout(() => control.abort(), 60000)
    try {
      const answer = await generate(prompt, control.signal)
      if (!control.signal.aborted) {
        paste(answer)
        check(answer)
      }
    } catch {
      fail('The local assistant could not finish. Copy the request into your preferred AI chat or start with a sample.')
    } finally {
      clearTimeout(timer)
      wait(false)
    }
  }
  if (review)
    return (
      <div className="stack">
        <h2>Review the suggestion</h2>
        <p>Check all prices, quantities and tax. This is a private practice copy.</p>
        {shop && <Changes before={shop} after={review} />}
        {shop && (
          <details>
            <summary>Compare with my current draft</summary>
            <Summary shop={shop} />
          </details>
        )}
        <Summary shop={review} />
        <div className="tools">
          <button className="primary" onClick={() => apply(review)}>
            Use this draft
          </button>
          <button onClick={() => show(undefined)}>Change request</button>
          {back && <button onClick={back}>Discard suggestion</button>}
        </div>
      </div>
    )
  return (
    <div className="stack">
      <label>
        {shop ? 'What would you like to change?' : 'Describe your shop'}
        <textarea
          id="request-shop"
          rows={4}
          maxLength={2400}
          disabled={busy}
          placeholder={
            shop
              ? 'Add a small and a large size. Keep the rest.'
              : 'A flower stall in Bristol. Tulips £7.50, bouquets £24. Write a warm thank you.'
          }
          value={text}
          onChange={e => {
            describe(e.target.value)
            setCopy('')
          }}
        />
      </label>
      {!text && (
        <button
          onClick={() => {
            describe(
              shop
                ? 'Keep all my products and shorten the receipt message to five words.'
                : 'My shop is Blooms. I sell tulips for £7.50, bouquets for £24 and greeting cards for £3.25. Stock is 8, 6 and 10 respectively. Use GBP and 0% tax included for practice. Thank customers for supporting a local grower.'
            )
            document.getElementById('request-shop')?.focus()
          }}
        >
          Use an example request
        </button>
      )}
      <small>
        Only use public shop information. Leave out passwords, wallet details and customer data.
        {shop ? ' The request includes your current draft.' : ''}
      </small>
      {local && (
        <>
          <button className="primary" disabled={!text.trim() || busy} onClick={ask}>
            {busy ? 'Preparing a draft…' : 'Draft with on-device AI'}
          </button>
          {busy && <button onClick={() => request.current?.abort()}>Stop</button>}
        </>
      )}
      <div className="tools">
        <button className={local ? '' : 'primary'} disabled={!text.trim() || busy} onClick={copyPrompt}>
          Copy AI request
        </button>
        {back && <button onClick={back}>Back to edits</button>}
      </div>
      <p role="status">{copy || 'Paste the request into an AI assistant you trust. Nothing is sent automatically.'}</p>
      <details>
        <summary>Read the request</summary>
        <pre>{prompt}</pre>
      </details>
      <label>
        Paste the AI reply
        <textarea
          rows={3}
          disabled={busy}
          value={raw}
          onChange={e => {
            paste(e.target.value)
            fail('')
          }}
          placeholder="Copy the entire answer here."
        />
      </label>
      <button disabled={!raw.trim() || busy} onClick={() => check(raw)}>
        Review reply
      </button>
      {error && <p role="alert">{error}</p>}
    </div>
  )
}

function Edit({ value, update }: { value: ShopDraft; update: (d: ShopDraft) => void }) {
  const set = (v: Partial<ShopDraft>) => update({ ...value, ...v })
  return (
    <>
      <label>
        Shop name
        <input maxLength={80} value={value.name} onChange={e => set({ name: e.target.value })} />
      </label>
      <div>
        <b>Shop currency</b>
        <div className="tools">
          {currencies.map(c => (
            <button key={c} aria-pressed={value.currency === c} onClick={() => set({ currency: c })}>
              {c}
            </button>
          ))}
        </div>
        <small>Changing currency keeps the numbers. Check prices again.</small>
      </div>
      <label>
        Tax rate (%)
        <input value={value.taxPercent} inputMode="decimal" onChange={e => set({ taxPercent: e.target.value })} />
      </label>
      <div className="tools">
        {['Tax included', 'Add tax at checkout'].map((label, i) => (
          <button key={i} aria-pressed={value.included === !i} onClick={() => set({ included: !i })}>
            {label}
          </button>
        ))}
      </div>
      <label>
        Receipt message
        <input maxLength={80} value={value.footer} onChange={e => set({ footer: e.target.value })} />
      </label>
      <h2>Products · {value.products.length}/40</h2>
      {value.products.map((p, i) => {
        const change = (v: Partial<typeof p>) =>
          set({ products: value.products.map((row, j) => (j === i ? { ...row, ...v } : row)) })
        return (
          <fieldset key={i}>
            <legend>Product {i + 1}</legend>
            <label>
              Name
              <input maxLength={80} value={p.name} onChange={e => change({ name: e.target.value })} />
            </label>
            <label>
              Category
              <input maxLength={80} value={p.category} onChange={e => change({ category: e.target.value })} />
            </label>
            <label>
              Price ({value.currency})
              <input inputMode="decimal" value={p.price} onChange={e => change({ price: e.target.value })} />
            </label>
            <label>
              In stock
              <input
                inputMode="numeric"
                value={Number.isNaN(p.stock) ? '' : p.stock}
                onChange={e => {
                  if (/^\d{0,6}$/.test(e.target.value)) change({ stock: e.target.value ? Number(e.target.value) : NaN })
                }}
              />
            </label>
            <button
              disabled={value.products.length < 2}
              onClick={() => set({ products: value.products.filter((_, j) => i !== j) })}
            >
              Remove item
            </button>
          </fieldset>
        )
      })}
      <button
        disabled={value.products.length >= 40}
        onClick={() =>
          set({
            products: [
              ...value.products,
              { name: '', price: '', category: value.products.at(-1)?.category || 'General', stock: 0 }
            ]
          })
        }
      >
        + Add product
      </button>
    </>
  )
}

function Receipt({ shop, onPass }: { shop: ShopDraft; onPass?: () => void }) {
  const cfg = draftSettings(shop)
  let id = 0
  const items = draftItems(shop, cfg, [], () => String(id++))
  const [counts, change] = useState<number[]>(items.map((_, i) => (i ? 0 : 1)))
  const basket = { ...empty(), lines: items.map((i, n) => ({ ...i, qty: counts[n] })).filter(i => i.qty) }
  const sale = totals(basket, cfg)
  const cash = (v: number) => money(v, cfg.currency)
  return (
    <article className="stack paper">
      <small>Practice receipt · No funds</small>
      <h2>{shop.name}</h2>
      {items.map((item, i) => (
        <div className="line order" key={item.id}>
          <div>
            <b>{item.name}</b>
            <small>{cash(item.price)} each</small>
          </div>
          {onPass ? (
            <div className="tools">
              <button
                aria-label={'Remove ' + item.name}
                disabled={!counts[i]}
                onClick={() => change(counts.map((n, j) => (i === j ? n - 1 : n)))}
              >
                −
              </button>
              <b>{counts[i]}</b>
              <button
                aria-label={'Add ' + item.name}
                disabled={counts[i] >= 5 || sale.total + item.price * 2 > 100000000}
                onClick={() => change(counts.map((n, j) => (i === j ? n + 1 : n)))}
              >
                +
              </button>
            </div>
          ) : (
            <b>{cash(item.price)}</b>
          )}
        </div>
      ))}
      {onPass ? (
        <>
          <div className="line">
            Before tax <b>{cash(sale.subtotal)}</b>
          </div>
          <div className="line">
            Tax · {shop.taxPercent}% {shop.included ? 'included' : 'added'} <b>{cash(sale.tax)}</b>
          </div>
          <div className="line">
            <h2>Total</h2>
            <h2 aria-live="polite">{cash(sale.total)}</h2>
          </div>
          <small>Try quantities up to five. Practice ignores stock and never changes inventory.</small>
        </>
      ) : (
        <small>
          {shop.currency} · {shop.taxPercent}% tax {shop.included ? 'included' : 'added'}
        </small>
      )}
      <p>{shop.footer}</p>
      {onPass && (
        <button className="primary" disabled={!sale.total} onClick={onPass}>
          Finish practice sale
        </button>
      )}
    </article>
  )
}
function FeatureRequest() {
  const [goal, setGoal] = useState('')
  const [status, say] = useState('')
  const brief = `Help me adapt https://github.com/vincemedia/expo-merchant-tools in a separate working copy. My shop needs this change:
${goal.trim()}

First explain in plain language how the customer or cashier would use it. If a built-in setting works, show me where it is. Otherwise ask about any unclear details and propose the smallest reversible change. Wait for my agreement before editing.
Use sample data in a practice build. Keep the existing BSV payment checks, staff permissions and accounting rules. Never request secrets, access real customer data, move funds, publish or deploy. Show me a before-and-after example, test the change and explain how I can try it and undo it.`
  return (
    <details>
      <summary>Want to change the design or how the till works?</summary>
      <div className="stack">
        <p>
          Describe one change to take to an AI coding assistant. This request leaves out your shop file. Use invented
          examples.
        </p>
        <label>
          What should be easier?
          <textarea
            maxLength={1500}
            rows={3}
            value={goal}
            onChange={e => {
              setGoal(e.target.value)
              say('')
            }}
            placeholder="At the market I need larger product names so I can read them outdoors."
          />
        </label>
        <button
          disabled={!goal.trim()}
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(brief)
              say('Copied. Paste into your coding assistant and review its plan.')
            } catch {
              say('Select and copy the request below.')
            }
          }}
        >
          Copy feature request
        </button>
        <small role="status">{status}</small>
        {goal.trim() && <pre>{brief}</pre>}
      </div>
    </details>
  )
}
function Save({ shop, edit }: { shop: ShopDraft; edit: () => void }) {
  const [agree, confirm] = useState(false)
  const file = JSON.stringify(shop, null, 2)
  const [message, tell] = useState('')
  function download() {
    const url = URL.createObjectURL(new Blob([file], { type: 'application/json' }))
    const a = document.createElement('a')
    a.href = url
    a.download = 'merchant-tools-shop.json'
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 5000)
    tell('Keep the file for your till. You can also reopen it here to make changes.')
  }
  return (
    <article className="stack sale">
      <h2>Practice sale complete</h2>
      <p>No payment was sent. Check the draft before taking it to your standalone till.</p>
      <Summary shop={shop} />
      <label className="confirm">
        <input type="checkbox" checked={agree} onChange={e => confirm(e.target.checked)} />I checked the currency, tax,
        prices and opening stock.
      </label>
      <button className="primary" disabled={!agree} onClick={download}>
        Download my shop file
      </button>
      <p role="status">{message}</p>
      <button onClick={edit}>Change details</button>
      <h2>On your phone or tablet</h2>
      <ol>
        <li>
          Save the file to your device. In a new standalone shop, choose <b>Open a shop draft</b> and check the form
          before saving.
        </li>
        <li>
          In <b>Stock → Import CSV or shop draft</b>, choose the same file. Review the products and tap <b>Add</b>.
        </li>
      </ol>
      <p>
        You need a compatible Merchant Tools app build and a configured store. Live BSV also requires a receiving
        gateway.
      </p>
      <FeatureRequest />
      <Help label="Setup help" />
    </article>
  )
}
function App() {
  const [step, move] = useState<'start' | 'edit' | 'assist' | 'test' | 'save'>('start')
  const [draft, set] = useState<ShopDraft>(templates.Café)
  const [history, remember] = useState<ShopDraft[]>([])
  const [error, fail] = useState(''),
    [pending, review] = useState<ShopDraft>()
  const title = useRef<HTMLHeadingElement>(null)
  const [started, start] = useState(false)
  function go(next: typeof step) {
    move(next)
    fail('')
    window.scrollTo(0, 0)
  }
  useEffect(() => {
    title.current?.focus()
  }, [step])
  function update(d: ShopDraft) {
    remember(h => [...h.slice(-49), draft])
    set(d)
  }
  function pick(d: ShopDraft) {
    start(true)
    if (started) update(d)
    else set(d)
    review(undefined)
    go('edit')
  }
  let clean: ShopDraft | undefined,
    problem = ''
  try {
    clean = validateDraft(draft)
  } catch (e) {
    problem = explain(e)
  }
  return (
    <>
      <header className="line">
        <div className="brand">
          <img src="/icon.png" alt="" width="34" height="34" /> Merchant Tools
        </div>
        <b className="badge">Private draft</b>
      </header>
      <section className="intro">
        <small>Step {step === 'start' ? 1 : step === 'test' ? 3 : step === 'save' ? 4 : 2} of 4</small>
        <h1 ref={title} tabIndex={-1}>
          {
            {
              start: 'Make it your shop',
              edit: 'Make it yours',
              assist: 'Ask for changes',
              test: 'Try your own checkout',
              save: 'Take it to your till'
            }[step]
          }
        </h1>
        <p>
          {step === 'start'
            ? 'Start with an example or ask AI. You can edit everything before trying a sale.'
            : step === 'edit'
              ? 'These are practice settings. Verify tax and prices yourself.'
              : 'Nothing here changes a live shop.'}
        </p>
      </section>
      {step === 'start' && (
        <div className="overview">
          <article className="stack">
            {started && (
              <button className="primary" onClick={() => go('edit')}>
                Resume my draft
              </button>
            )}
            <button
              className="ask-shortcut primary"
              onClick={() => {
                document.getElementById('ai-heading')?.focus()
                document.getElementById('assistant')?.scrollIntoView?.()
              }}
            >
              Describe my shop with AI ↓
            </button>
            <h2>Start with a sample</h2>
            {Object.entries(templates).map(([label, d]) => (
              <button className="starter" key={label} onClick={() => pick(d)}>
                <strong>{label}</strong>
                <small>{d.products.map(p => p.name).join(' · ')}</small>
              </button>
            ))}
            <button
              onClick={() =>
                pick({
                  ...templates.Café,
                  name: '',
                  footer: '',
                  products: [{ name: '', category: 'General', price: '', stock: 0 }]
                })
              }
            >
              Start from scratch
            </button>
            <label>
              Reopen a saved shop
              <input
                type="file"
                accept=".json,application/json"
                onChange={async e => {
                  const file = e.target.files?.[0]
                  e.target.value = ''
                  if (!file) return
                  review(undefined)
                  try {
                    if (file.size > 64000) throw Error('Choose a file up to 64 KB.')
                    review(readShopDraft(await file.text()))
                    fail('')
                  } catch (e) {
                    fail(explain(e))
                  }
                }}
              />
            </label>
            {error && <p role="alert">{error}</p>}
            {pending && (
              <>
                <Summary shop={pending} />
                <button onClick={() => pick(pending)}>Edit this shop</button>
              </>
            )}
            <small>Drafts stay in this tab until downloaded. Refreshing clears unsaved work.</small>
            <Help label="How this works" />
          </article>
          <article className="stack" id="assistant">
            <h2 tabIndex={-1} id="ai-heading">
              Start with AI
            </h2>
            <Assistant apply={pick} />
          </article>
        </div>
      )}
      {step === 'assist' && (
        <article className="stack sale">
          <Assistant shop={clean} apply={pick} back={() => go('edit')} />
        </article>
      )}
      {step === 'edit' && (
        <>
          <div className="tools">
            <button
              disabled={!history.length}
              onClick={() => {
                set(history.at(-1)!)
                remember(history.slice(0, -1))
              }}
            >
              Undo
            </button>
            <button disabled={!clean} onClick={() => go('assist')}>
              Ask AI to change it
            </button>
            <button onClick={() => go('start')}>Other starting points</button>
          </div>
          <div className="counter edit">
            <article className="stack">
              <Edit value={draft} update={update} />
            </article>
            {clean ? (
              <Receipt shop={clean} />
            ) : (
              <article className="paper">
                <p role="alert">{problem}</p>
              </article>
            )}
          </div>
          <div className="tools proceed">
            <span>{problem || 'Ready for a practice sale'}</span>
            <button
              className="primary"
              disabled={!clean}
              onClick={() => {
                set(clean!)
                go('test')
              }}
            >
              Try a sale
            </button>
          </div>
        </>
      )}
      {step === 'test' && clean && (
        <>
          <Receipt shop={clean} onPass={() => go('save')} />
          <button onClick={() => go('edit')}>Edit my shop</button>
        </>
      )}
      {step === 'save' && clean && <Save shop={clean} edit={() => go('edit')} />}
    </>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
