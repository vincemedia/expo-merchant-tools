import { receivingBalance } from './receiving'
import type { WalletInterface } from '@bsv/sdk'
import { haptics } from '../ui/haptics'
import type { CounterLayout } from './counterLayout'
import { wasReleased, recoverOutstanding, type GatewaySale, type Outcome } from './recovery'
import React from 'react'
import { useNetInfo } from '@react-native-community/netinfo'
import { cashCommand, stageCash, type CashEntry } from './offline'
import Storage from 'expo-sqlite/kv-store'
import { useWallet } from '@bsv/expo-wallet-toolbox/core/context/WalletContext'
import { randomId } from '@bsv/expo-wallet-toolbox/core/pos/protocol'
import { defaults, totals, apply, check, empty, fresh, type Action, type Quote, type Store, type Basket } from './store'
import { chain, client, receive, RejectedSale, type Config, type TillSigner, type Job, type Ticket } from './gateway'
import * as Auth from 'expo-local-authentication'
export type PageName =
  | 'Today'
  | 'Counter'
  | 'Sales'
  | 'More'
  | 'Stock'
  | 'Settings'
  | 'Reports'
  | 'Treasury'
  | 'Books'
  | 'Loyalty'
  | 'Queue'
  | 'Kitchen'
  | 'Readiness'
  | 'Payments'
  | 'Shift'
  | 'Team'
  | 'Audit'
  | 'Requests'
  | 'Tabs'
  | 'Receipt'
  | 'Payment'
  | 'Basket'
  | 'Checkout'
function storeKey(c: Config) {
  return c.owner === 'owner' ? 'sample' : [chain, c.owner, c.user].join('.')
}
const demoConfig = { owner: 'owner', user: 'owner', name: 'Alex Morgan', api: '', gateway: '' }
export function useTill() {
  const { managers, adminOriginator, selectedNetwork } = useWallet()
  const api = client(managers.permissionsManager as TillSigner, adminOriginator, selectedNetwork)
  const [config, C] = React.useState<Config>(),
    [s, S] = React.useState<Store>(fresh(undefined, true)),
    [b, B] = React.useState(empty),
    [page, P] = React.useState<PageName>('Counter'),
    [from, setFrom] = React.useState<PageName>('Counter'),
    [sale, R] = React.useState(''),
    [bsvReady, ready] = React.useState(false),
    [busy, L] = React.useState(false),
    [error, E] = React.useState(''),
    [ticket, T] = React.useState<Ticket>(),
    [job, J] = React.useState<Job>(),
    [q, Q] = React.useState<Quote>()
  const [releasedOrder, markReleased] = React.useState('')
  const [outcomes, report] = React.useState<Record<string, Outcome>>({})
  const [device] = React.useState(() => {
    const key = 'mt.device'
    const id = Storage.getItemSync(key) || randomId()
    Storage.setItemSync(key, id)
    return id
  })
  const net = useNetInfo()
  const offline = config?.owner !== 'owner' && (net.isConnected === false || net.isInternetReachable === false)
  const [queue, queueState] = React.useState<CashEntry[]>([]),
    [conflict, flag] = React.useState('')
  function storeQueue(rows: CashEntry[]) {
    save(prefix + '.cashQueue', rows)
    queueState(rows)
  }
  async function flush(rows = queue) {
    check(config && !demo && !ticket && !job, 'Finish the current payment first')
    revision.current++
    let rest = rows
    flag('')
    for (const entry of rows) {
      if (entry.rejected) {
        rest = [{ ...entry, rejected: false }, ...rest.slice(1)]
        storeQueue(rest)
      }
      try {
        const synced = await api.store(config, cashCommand(entry))
        if (entry.returned)
          check(
            !synced.sales.some(v => v.id === entry.id),
            'Sale already recorded. Ask the owner to review the cash return.'
          )
        else
          check(
            synced.sales.some(
              v => v.paid && v.user === user && v.id === entry.id && v.total === entry.action.offline?.total
            ),
            'Check sale in history'
          )
        cache(synced)
        rest = rest.slice(1)
        storeQueue(rest)
        flag('')
      } catch (e) {
        if (e instanceof RejectedSale && !entry.returned) {
          storeQueue([{ ...entry, rejected: true }, ...rest.slice(1)])
          flag(entry.id)
          await refresh().catch(() => undefined)
        }
        throw e
      }
    }
    go('Counter')
  }
  const running = React.useRef(false)
  const demo = config?.owner === 'owner',
    user = config?.user || '',
    owner = user === config?.owner
  const prefix = config ? storeKey(config) : ''
  const [layout, setLayout] = React.useState<CounterLayout>({})
  function setCounter(change: CounterLayout) {
    const value = { ...layout, ...change }
    save(prefix + '.layout', value)
    setLayout(value)
  }
  const [presenting, present] = React.useState(false)
  const [membership, attach] = React.useState<{
    serial: string
    points: number
    receipt?: string
    automatic?: boolean
    identity?: string
  }>()
  const [preferred, prefer] = React.useState<'Cash' | 'BSV'>('BSV')
  function rememberTender(v: string) {
    if (v === 'Cash' || v === 'BSV') {
      save(prefix + '.preferred', v)
      prefer(v)
    }
  }
  const revision = React.useRef(0)
  function save(key: string, value: unknown) {
    Storage.setItemSync(key, JSON.stringify(value))
  }
  function read(key: string) {
    return JSON.parse(Storage.getItemSync(key) || 'null')
  }
  const shift = s.shifts.find(x => x.user === user && !x.closed)
  const run = async (fn: () => Promise<unknown> | void) => {
    if (running.current) return
    running.current = true
    L(true)
    E('')
    try {
      await fn()
    } catch (e) {
      const message = e instanceof Error ? e.message : ''
      if (message === 'Waiting for cashier approval' && config && !owner) {
        lock()
        E('This till no longer has access. Ask the owner to check Team.')
      } else if (/network request failed|fetch failed|timed out|aborted|JSON Parse error/i.test(message))
        E('Can’t reach the service. Check the connection and retry the same order.')
      else if (!message || message.length > 240 || /https?:|[a-f0-9]{64}|^\s*[[{]/i.test(message))
        E('Unable to finish. Check the details and try again. Keep any pending payment open.')
      else E(message)
    } finally {
      L(false)
      running.current = false
    }
  }
  function go(p: PageName) {
    if (!['Payment', 'Receipt', 'Checkout'].includes(p)) present(false)
    if (p !== 'Payments') markReleased('')
    if (p !== page) setFrom(page)
    if (p === 'Counter') {
      R('')
      if (membership?.receipt) attach(undefined)
    }
    E('')
    P(p)
  }
  function basket(next: Basket) {
    if (!next.lines.length || next.tab !== b.tab) attach(undefined)
    save(prefix + '.basket', next)
    B(next)
  }
  function cache(next: Store, k = prefix) {
    revision.current++
    save(k + '.store', next)
    S(next)
  }
  function saveTicket(next: Ticket | undefined) {
    save(prefix + '.payment', next ?? null)
    T(next)
  }
  function saveJob(next: Job | undefined) {
    save(prefix + '.job', next ?? null)
    J(next)
  }
  async function connect(c = demoConfig, initial?: Store, preset?: CounterLayout, cashOnly = false) {
    const sample = c.owner === 'owner',
      k = storeKey(c)
    let state: Store
    if (sample) {
      state =
        read(k + '.store') ||
        fresh(
          {
            ...defaults,
            zone: Intl.DateTimeFormat().resolvedOptions().timeZone,
            legalName: 'Caffeine Corner · Demo',
            address: '1 Example Square',
            registration: 'DEMO'
          },
          true
        )
      if (!state.shifts.length)
        state = apply(state, c.owner, c.user, { id: randomId(), action: { type: 'open', float: 0 } }, Date.now(), true)
    } else {
      const result = await Auth.authenticateAsync({
        promptMessage: 'Unlock Merchant Tools',
        disableDeviceFallback: false
      })
      check(result.success, 'Unlock your device to start the shift')
      if (cashOnly || !c.gateway) {
        check((await api.identity()) === c.user, 'Wrong till wallet')
        ready(false)
      } else {
        const info = await api.info(c.gateway)
        check(
          info.user === c.user && info.owner === c.owner && (c.owner === c.user || info.cashier?.state === 'active'),
          'Check your registration and network'
        )
        ready(info.cashier?.state === 'active')
      }
      state = initial ? await api.create(c, initial.config, device) : await api.store(c)
      c = { ...c, name: c.user === c.owner ? state.config.name : c.name }
      save('connection.' + chain, c)
    }
    const t = read(k + '.payment')
    const j = read(k + '.job')
    report({})
    if (!sample && t && state.sales.some(x => x.id === t.id)) await api.checkTicket(c, t, state)
    cache(state, k)
    if (preset) save(k + '.layout', preset)
    setLayout((read(k + '.layout') as CounterLayout) || {})
    attach(undefined)
    prefer(cashOnly || (!sample && !c.gateway) || read(k + '.preferred') === 'Cash' ? 'Cash' : 'BSV')
    C(c)
    const queued: CashEntry[] = read(k + '.cashQueue') || []
    queueState(queued)
    flag(queued[0]?.rejected ? queued[0].id : '')
    const draft = read(k + '.basket')
    B(queued.length && draft?.queued === queued[queued.length - 1].id ? empty() : draft || empty())
    // A crash between store commit and clearing the outbox must reopen the receipt.
    const committed = state.sales.find(x => x.paid && x.user === c.user && x.id === (t?.id ?? j?.id))
    if (t && !sample && wasReleased(state, t.id, t.action.invoice)) {
      clearReleased(k, t.id)
      return
    }
    if (committed) {
      for (const suffix of ['.basket', '.payment', '.job']) save(k + suffix, null)
      T(undefined)
      J(undefined)
      B(empty())
      R(committed.id)
      go('Receipt')
      return
    }
    T(t ?? undefined)
    J(j ?? undefined)
    if (!sample && !t && !j && !queued.length && state.sales.some(x => x.user === c.user && !x.paid)) {
      go('Payments')
      return
    }
    if (
      !sample &&
      !t &&
      !j &&
      !queued.length &&
      !draft?.lines?.length &&
      c.user === c.owner &&
      !!c.gateway &&
      (initial || (!state.sales.length && !state.shifts.length))
    ) {
      go('Readiness')
      return
    }
    go(
      queued.length
        ? 'Queue'
        : t
          ? 'Payment'
          : state.shifts.some(x => x.user === c.user && !x.closed)
            ? 'Counter'
            : 'Shift'
    )
  }
  function lock() {
    attach(undefined)
    revision.current++
    R('')
    C(undefined)
    T(undefined)
    J(undefined)
    Q(undefined)
    B(empty())
    S(fresh())
    go('Counter')
  }
  async function refresh() {
    if (!config || demo) return
    const current = ++revision.current
    const state = await api.store(config, undefined, undefined, s).catch(e => {
      if (
        current === revision.current &&
        !owner &&
        e instanceof Error &&
        e.message === 'Waiting for cashier approval'
      ) {
        lock()
        E('This till no longer has access. Ask the owner to check Team.')
        return
      }
      throw e
    })
    if (state && current === revision.current) {
      cache(state)
      return state
    }
  }
  async function submit(action: Action, id = randomId(), proof?: Ticket) {
    check(config, 'Sign in again')
    check(!queue.length, 'Sync the saved cash sales first.')
    revision.current++
    const cmd = { id, action, device }
    let next: Store
    if (demo) next = apply(s, config.owner, user, cmd, Date.now(), true)
    else next = await api.store(config, cmd, proof, s)
    if (!demo && proof) await api.checkTicket(config, proof, next)
    cache(next)
    return next
  }
  async function quote() {
    const next = demo ? { source: 'Demo rate', rate: 5000, expires: Date.now() + 120000 } : await api.quote(config!)
    Q(next)
    return next
  }
  function finish(id: string) {
    haptics.success?.()
    basket(empty())
    if (membership && !membership.receipt) attach({ ...membership, receipt: id })
    Q(undefined)
    saveTicket(undefined)
    saveJob(undefined)
    R(id)
    go('Receipt')
  }
  async function retry(j = job) {
    check(j, 'No pending action')
    let next: Store
    try {
      next = await submit(j.action, j.id)
    } catch (e) {
      if (e instanceof RejectedSale) {
        saveJob(undefined)
        go('Basket')
        await refresh().catch(() => undefined)
        throw Error(e.message + ' · Sale not recorded. Return any cash collected.')
      }
      throw e
    }
    check(
      next.sales.some(x => x.id === j.id),
      'Check sale in history'
    )
    finish(j.id)
  }
  async function charge(action: Extract<Action, { type: 'checkout' }>) {
    check(!job && !ticket, 'Resolve the existing sale')
    check(shift, 'Open a shift first')
    const shown = totals(action.basket, s.config)
    action = { ...action, expected: { shift: shift.id, total: shown.total, tax: shown.tax } }
    if (!demo && (offline || queue.length)) {
      check(shift && action.tender === 'Cash', 'Only cash is available until the till syncs.')
      const at = Date.now(),
        id = randomId(),
        { total, tax } = totals(action.basket, s.config)
      const entry = { id, device, at, action: { ...action, offline: { shift: shift.id, at, total, tax } } }
      stageCash(s, config!.owner, user, queue, entry)
      // A restart between the durable queue write and clearing the draft must not recreate it.
      save(prefix + '.basket', { ...b, queued: id })
      storeQueue([...queue, entry])
      basket(empty())
      Q(undefined)
      go('Queue')
      return
    }
    if (action.tender !== 'BSV') {
      const cmd = { id: randomId(), action }
      apply(s, config!.owner, user, cmd, Date.now(), demo)
      saveJob(cmd)
      await retry(cmd)
      return
    }
    const t: Ticket = demo
      ? { id: randomId(), invoice: null!, action: { ...action, invoice: randomId() } }
      : await api.issue(config!, s, action.basket, action.cash, action.quote!)
    if (!demo)
      check(
        Math.min(t.invoice.payload.expires, action.quote!.expires) > Date.now() + 30000,
        'Refresh the price and review the new BSV amount.'
      )
    t.action.expected = action.expected
    apply(s, config!.owner, user, { id: t.id, action: t.action }, Date.now(), demo)
    saveTicket(t)
    go('Payment')
    await reserve(t)
  }
  async function reserve(t = ticket!) {
    try {
      await submit(t.action, t.id, t)
    } catch (e) {
      // Only a definitive rejection before the first QR is shown can clear a ticket.
      if (e instanceof RejectedSale && !t.frame && !t.receipt && !t.txid && !s.sales.some(x => x.id === t.id)) {
        saveTicket(undefined)
        go('Counter')
        await refresh().catch(() => {})
      }
      throw e
    }
    basket(empty())
  }
  async function accept(bytes?: Uint8Array, checkOnly = false) {
    check(ticket, 'No payment')
    let t = ticket
    if (!demo) {
      if (bytes) {
        t = receive(t, bytes)
        saveTicket(t)
      }
      const result = await api.settle(config!, t, checkOnly ? 'check' : bytes ? 'submit' : 'retry', s)
      if (!result) return
      t = result
      saveTicket(t)
    }
    const accepted = await submit(
      { type: 'accept', sale: t.id, txid: t.txid || randomId() + randomId() },
      'pay-' + t.id,
      t
    )
    check(
      t.txid === undefined || t.txid === accepted.sales.find(x => x.id === t.id && x.paid)?.txid,
      'Check the accepted sale in history'
    )
    finish(t.id)
  }
  function clearReleased(k: string, id: string) {
    save(k + '.basket', null)
    save(k + '.payment', null)
    T(undefined)
    B(empty())
    Q(undefined)
    go('Payments')
    markReleased(id)
  }
  async function checkOriginal() {
    check(ticket && config && !demo, 'No live payment')
    const state = await refresh()
    if (!state) return false
    if (wasReleased(state, ticket.id, ticket.action.invoice)) {
      clearReleased(prefix, ticket.id)
      return true
    }
    const sale = state.sales.find(x => x.id === ticket.id)
    if (!sale?.paid) return false
    await api.checkTicket(config, ticket, state)
    finish(ticket.id)
    return true
  }
  async function cancel(reviewPrice = false) {
    check(ticket && !ticket.frame, 'Already submitted')
    if (reviewPrice)
      check(
        !ticket.action.cash &&
          !ticket.action.basket.payment &&
          !ticket.txid &&
          !ticket.receipt &&
          Math.min(ticket.invoice.payload.expires, ticket.action.quote!.expires) <= Date.now(),
        'Check the original payment first'
      )
    if (!demo) {
      if (await checkOriginal()) return
      const r = await api.gateway<{ pending: boolean; receipt: unknown }>(config!.gateway, 'status', {
        invoice: ticket.action.invoice
      })
      check(r.pending === false && !r.receipt, 'Check the payment with the owner')
    }
    if (s.sales.some(x => x.id === ticket.id)) await submit({ type: 'cancel', sale: ticket.id })
    else if (!demo) {
      const state = await api.store(config!)
      if (state.sales.some(x => x.id === ticket.id)) await submit({ type: 'cancel', sale: ticket.id })
    }
    basket(ticket.action.basket.payment ? empty() : { ...ticket.action.basket, tab: undefined })
    saveTicket(undefined)
    Q(reviewPrice ? ticket.action.quote : undefined)
    go(reviewPrice ? 'Checkout' : 'Counter')
  }
  return {
    api,
    offline,
    queue,
    flush,
    conflict,
    device,
    async returnRejected() {
      check(config && queue[0]?.id === conflict && !!conflict, 'Check the saved order first')
      const next = [{ ...queue[0], returned: true, rejected: false }, ...queue.slice(1)]
      storeQueue(next)
      await flush(next)
    },
    setOwnerReady: ready,
    releasedOrder,
    outcomes,
    checkOriginal,
    async recover() {
      check(config && !demo && !ticket && !job && !offline, 'Reconnect the till to check payments.')
      const snapshot = await refresh().catch(error => {
        report({})
        throw error
      })
      if (!snapshot) return
      const result = await recoverOutstanding(
        snapshot.sales,
        config.owner,
        chain,
        () =>
          api.gateway<GatewaySale[]>(config.gateway, 'sales').catch(error => {
            report({})
            throw error
          }),
        async (x, receipt) => {
          revision.current++
          const next = await api.store(
            config,
            { id: 'pay-' + x.id, device, action: { type: 'accept', sale: x.id, txid: receipt.payload.txid } },
            { receipt }
          )
          check(
            next.sales.some(v => v.id === x.id && v.paid && v.txid === receipt.payload.txid),
            'Check sale in history'
          )
          cache(next)
        }
      )
      report(result)
    },
    async release(x: Store['sales'][number], reason: string) {
      check(owner && !demo && !offline && x.invoice && outcomes[x.id]?.state === 'unpaid', 'Check this payment again.')
      const next = await submit(
        { type: 'release', sale: x.id, invoice: x.invoice, reason, returned: x.cash },
        'release-' + x.id
      )
      check(wasReleased(next, x.id, x.invoice), 'Check sale in history')
      markReleased(x.id)
    },
    readBalance: () =>
      receivingBalance(
        config!,
        () => api.info(config!.gateway),
        async () => {
          const { sdk } = require('@bsv/wallet-toolbox-mobile') as typeof import('@bsv/wallet-toolbox-mobile')
          const wallet = managers.permissionsManager as WalletInterface
          const result = await wallet.listOutputs({ basket: sdk.specOpWalletBalance }, adminOriginator)
          return result.totalOutputs
        }
      ),
    loyalty: () =>
      (require('./rewards/wallet') as typeof import('./rewards/wallet')).rewards(
        config!.owner,
        user,
        demo,
        managers.permissionsManager as WalletInterface,
        adminOriginator,
        demo
          ? undefined
          : {
              device,
              async find(target) {
                const result = await api.grant(config!, { device, target, find: true })
                check(result.membership !== undefined, 'Update this shop service before scanning identities.')
                return result.membership
              },
              async register(sale, source, target, membership) {
                const result = await api.grant(config!, { device: source, target, sale, membership })
                check(typeof result.registered === 'boolean', 'Update this shop service and retry the saved card.')
                return result.registered
              }
            }
      ),
    s,
    b,
    page,
    from,
    sale,
    config,
    remember: (cfg: Config) => save('connection.' + chain, cfg),
    presenting,
    present,
    membership,
    attach,
    layout,
    setCounter,
    preferred,
    bsvReady: demo || bsvReady,
    enableOwner: async () => {
      check(config && owner && !demo, 'Owner access required')
      await api.enableOwner(config, s.config.name)
      ready(true)
    },
    rememberTender,
    resetDemo: () => {
      if (demo && !ticket && !job) {
        for (const k of ['.store', '.basket', '.preferred', '.layout', '.catalogueSize'])
          Storage.removeItemSync(prefix + k)
        Storage.removeItemSync(['mt', chain, 'owner', 'owner'].join('.'))
        lock()
      }
    },
    hasPractice: () => {
      const sample = Storage.getItemSync(storeKey(demoConfig) + '.store')
      return !!sample && sample !== 'null'
    },
    stored: read('connection.' + chain) as Config | null,
    demo,
    user,
    owner,
    shift,
    job,
    ticket,
    q,
    error,
    busy,
    run,
    go,
    basket,
    connect,
    lock,
    refresh,
    submit,
    quote,
    charge,
    reserve,
    retry,
    accept,
    cancel,
    receipt: (id: string) => {
      R(id)
      go('Receipt')
    },
    fail: E
  }
}
export type Till = ReturnType<typeof useTill>
