import { pointCount } from '../src/i18n/points'
import { passLinks } from './passes'
import { checkClaim, matchingCode, readClaim, timeLeft, type RequestCode } from '../src/pos/rewards/claim'
import type { Card, Session, Stamps } from './wallet'
import type { scanQR } from './scan'

type Actions = {
  connect: (request?: RequestCode) => Promise<Session>
  inspect: (card: Card, network: Session['network']) => Promise<Stamps>
  sign: (session: Session, card: Card, request: RequestCode, active: () => boolean) => Promise<string>
  read: (raw: string) => Promise<{ network: Session['network']; state: Stamps }>
  qr: (canvas: HTMLCanvasElement, text: string) => Promise<void>
  scan: typeof scanQR
}

function el<K extends keyof HTMLElementTagNameMap>(tag: K, text = '', style = '') {
  const node = document.createElement(tag)
  node.className = style
  node.textContent = text
  return node
}
function button(label: string, action: () => void, style = '') {
  const b = el('button', label, style)
  b.onclick = action
  return b
}
const heading = (text: string) => el('h1', text)
const note = (text: string) => el('p', text)
const flag = (text: string) => el('strong', text, 'flag')
function progress({ points, goal, offers, changes }: Stamps) {
  const box = el('div', '', 'stack')
  const dots = el('div', '', 'stamps')
  dots.setAttribute('aria-hidden', 'true')
  const count = Math.min(30, goal),
    marked = Math.floor((points * count) / goal)
  for (let i = 0; i < count; i++) dots.append(el('span', i < marked ? '✓' : '', i < marked ? 'full' : ''))
  box.append(
    el('h2', points + ' / ' + goal + ' points'),
    dots,
    flag(points >= goal ? 'Enough points for a reward' : pointCount(goal - points) + ' to go')
  )
  if (offers?.length) {
    const list = el('details')
    list.append(el('summary', 'Rewards · ' + offers.length))
    for (const [cost, name] of offers)
      list.append(
        note(
          name + ' · ' + pointCount(cost) + ' · ' + (points >= cost ? 'Ready' : pointCount(cost - points) + ' to go')
        )
      )
    list.append(note('As of your last update. Ask the shop about current availability.'))
    box.append(list)
  }
  if (changes?.length) {
    const history = el('details')
    history.append(el('summary', 'Card history'))
    for (const c of changes)
      history.append(
        note(
          (c.delta > 0 ? '+' : '') +
            pointCount(c.delta) +
            (c.reward ? ' · ' + c.reward : '') +
            ' · Balance ' +
            c.balance
        )
      )
    box.append(history)
  }
  return box
}

export function mount(actions: Actions, now = Date.now) {
  const view = document.getElementById('view')!
  const status = document.getElementById('status')!
  const badge = document.getElementById('network')!
  let session: Session | undefined
  let epoch = 0,
    timer = 0
  let stopCamera: (() => void) | undefined
  let refreshClock: (() => void) | undefined
  function clear() {
    epoch++
    window.clearInterval(timer)
    refreshClock = undefined
    stopCamera?.()
    stopCamera = undefined
    view.replaceChildren()
    status.textContent = ''
    status.className = ''
  }
  function message(text: string, error = false) {
    status.className = error ? 'error' : ''
    status.textContent = text
  }
  function show(...nodes: Node[]) {
    clear()
    const panel = el('section')
    panel.append(...nodes)
    view.append(panel)
    const title = panel.querySelector('h1')
    if (title) {
      title.tabIndex = -1
      title.focus()
    }
    badge.textContent = session ? (session.network === 'test' ? 'Testnet' : 'Mainnet') : ''
    return epoch
  }
  const back = () => button('Back to my cards', home, 'link')
  const cancel = () => button('Cancel', home, 'link')
  const scanButton = () => button('Scan a reward code', scan, 'secondary')
  const pasteButton = () => button('Use a till link', () => paste(), 'link')
  function insertQr(value: string, label: string) {
    const current = epoch
    const frame = el('canvas')
    frame.setAttribute('role', 'img')
    frame.setAttribute('aria-label', label)
    const spot = view.querySelector('.qr')!
    spot.textContent = 'Preparing QR…'
    void actions
      .qr(frame, value)
      .then(() => {
        if (current !== epoch) return
        // The QR renderer sets inline dimensions to the bitmap resolution.
        // Keep the high-resolution pixels and let the page size the square.
        frame.style.removeProperty('width')
        frame.style.removeProperty('height')
        spot.replaceChildren(frame)
      })
      .catch(() => {
        if (current === epoch) spot.replaceChildren(button('Try loading QR again', () => insertQr(value, label)))
      })
  }
  const placeholder = () => el('div', '', 'qr')
  function copyLink(r: RequestCode) {
    return button(
      'Copy link for my wallet',
      async () => {
        const current = epoch
        try {
          await window.navigator.clipboard.writeText(window.location.origin + '/card.html#' + r.fragment)
          if (current === epoch) message('Open the card page in your wallet and choose “Use a till link”.')
        } catch {
          if (current === epoch) message('Open the card page in your wallet and scan the till QR again.', true)
        }
      },
      'secondary'
    )
  }
  function home() {
    if (!session) {
      const art = document.getElementById('art') as HTMLTemplateElement
      show(
        art.content.cloneNode(true),
        heading('My loyalty card'),
        note(
          'Show your wallet’s identity QR to join, earn points or check rewards. To spend points, open the till link in that wallet.'
        ),
        button('Connect wallet', () => connect()),
        scanButton(),
        pasteButton(),
        button('Check points without connecting', () => paste(true), 'link')
      )
    } else if (!session.cards.length) receive()
    else
      show(
        heading('My cards'),
        ...session.cards.map(card => cardButton(card)),
        scanButton(),
        pasteButton(),
        button('Receive a new card', receive, 'secondary'),
        button('Refresh cards', () => connect(), 'secondary'),
        disconnect()
      )
  }
  function disconnect() {
    return button(
      'Close wallet session',
      () => {
        session = undefined
        home()
      },
      'link'
    )
  }
  function receive() {
    if (!session) return
    show(
      heading('Receive a new card'),
      note(
        'Show this QR to join or earn points. If your wallet supports Collectibles, accept the card there and refresh to see it here.'
      ),
      el('div', '', 'qr receive-qr'),
      button('Refresh cards', () => connect()),
      session.cards.length ? back() : disconnect()
    )
    insertQr(session.identity, 'Wallet identity for receiving a new card')
  }
  function cardButton(card: Card, request?: RequestCode) {
    const b = button(
      '',
      () => {
        try {
          if (session) sessionStorage.setItem('mt.last.' + session.network + '.' + session.identity, card.serial)
        } catch {
          /* Browsing without storage is supported. */
        }
        void openCard(card, request)
      },
      'card'
    )
    b.append(el('strong', card.shop), el('span', card.title))
    return b
  }
  function paste(readOnly = false, problem = '') {
    const field = el('textarea')
    field.id = 'code'
    field.maxLength = 1600
    field.spellcheck = false
    field.autocapitalize = 'none'
    field.autocomplete = 'off'
    const label = el('label', readOnly ? 'Card code starting with mt-card:' : 'Reward link from the cashier')
    label.htmlFor = field.id
    show(
      heading(readOnly ? 'Check points' : 'Use a till link'),
      ...(problem ? [el('strong', problem, 'error')] : []),
      note(
        readOnly
          ? 'You can see the points history with a card code. To claim a reward, connect your wallet.'
          : 'Paste the full link here. Older tills may give you a 32-character code instead.'
      ),
      label,
      field,
      button(readOnly ? 'Check points' : 'Review reward', () => (readOnly ? read(field.value) : begin(field.value))),
      ...(readOnly ? [] : [scanButton()]),
      cancel()
    )
  }
  async function read(raw: string) {
    const current = show(heading('Checking points…'), cancel())
    try {
      const { network, state } = await actions.read(raw)
      if (current !== epoch) return
      show(
        heading('Points balance'),
        flag(network === 'test' ? 'Testnet' : 'Mainnet'),
        progress(state),
        note('Read only. A card code can’t verify the shop or who holds the card.'),
        button('Check again', () => read(raw)),
        back()
      )
    } catch {
      if (current === epoch) paste(true, 'Check the full card code and your connection, then try again.')
    }
  }
  function scan() {
    const video = el('video')
    video.playsInline = true
    video.muted = true
    const current = show(
      heading('Scan the till QR'),
      note('Ask the cashier for a reward or profile QR. Keep it inside the square.'),
      video,
      pasteButton(),
      cancel()
    )
    const failed = () => {
      if (current === epoch) paste(false, 'Camera unavailable. Ask the cashier to share the reward link.')
    }
    stopCamera = actions.scan(
      video,
      raw => {
        if (current === epoch) begin(raw)
      },
      failed
    )
    if (current === epoch) timer = window.setTimeout(failed, 60000)
  }
  function problem(detail: string) {
    show(heading('Let’s try again'), note(detail), scanButton(), pasteButton(), back())
  }
  function expired() {
    problem('Time’s up. If the cashier already scanned your QR, check with them first. Otherwise, ask for a new code.')
  }
  function timed(request: RequestCode, ...nodes: Node[]) {
    const clock = el('span', '', 'timer')
    const current = show(clock, ...nodes)
    function tick() {
      if (epoch !== current) return
      const left = request.expires - now()
      if (left <= 0) return expired()
      clock.className = 'timer' + (left <= 30000 ? ' urgent' : '')
      clock.textContent =
        request.serial === undefined
          ? 'Older till · Check the time at the counter'
          : 'Time left · ' + timeLeft(request.expires, now())
    }
    refreshClock = tick
    timer = window.setInterval(tick, 500)
    tick()
    return current
  }
  const match = (r: RequestCode) =>
    r.serial === undefined
      ? note('Check the item and point cost with the cashier. Older tills don’t show a matching code.')
      : el('div', 'Code ' + matchingCode(r), 'match')
  const reward = (r: RequestCode) =>
    heading(r.serial === undefined ? 'Claim a free item' : r.goal === 0 ? 'Open private profile' : 'Free ' + r.reward)
  function begin(raw: string) {
    let r: RequestCode
    try {
      r = readClaim(raw, window.location.origin, now())
    } catch (e) {
      return problem((e as Error).message)
    }
    if (session && !(r.serial && r.credential)) return choose(r)
    timed(
      r,
      reward(r),
      ...(r.serial ? [flag(r.goal === 0 ? 'No points spent' : pointCount(r.goal))] : []),
      match(r),
      note(
        'Check this request at the till. Connect the wallet that holds your card to review the points. Connecting won’t use any points.'
      ),
      button('Connect wallet', () => connect(r)),
      copyLink(r),
      cancel()
    )
  }
  async function connect(r?: RequestCode) {
    const nodes = [
      heading('Opening your wallet…'),
      note(
        r?.serial && r.credential
          ? 'Checking the wallet you showed at the till.'
          : 'Allow access to Collectibles to find your card.'
      ),
      cancel()
    ]
    const current = r ? timed(r, ...nodes) : show(...nodes)
    try {
      const next = await actions.connect(r)
      if (current !== epoch) return
      session = next
      let known = ''
      try {
        known = sessionStorage.getItem('mt.last.' + next.network + '.' + next.identity) || ''
      } catch {
        /* No saved card. */
      }
      const returning = next.cards.find(c => c.serial === known)
      if (r) choose(r)
      else if (returning) void openCard(returning)
      else home()
    } catch {
      if (current !== epoch) return
      const nodes = [
        heading('Open in your wallet'),
        note(
          r?.serial && r.credential
            ? 'Open this link inside the same wallet you showed the cashier. Check the network and ask the till to scan again if the card moved.'
            : 'Unlock BSV Desktop or a compatible wallet and allow access to Collectibles. If you opened this in a browser, scan again from the card page in your wallet.'
        ),
        button('Try again', () => connect(r)),
        ...(r ? [copyLink(r)] : []),
        cancel()
      ]
      if (r) timed(r, ...nodes)
      else show(...nodes)
    }
  }
  function choose(r: RequestCode) {
    if (!session) return home()
    const wrongNetwork = r.serial !== undefined && r.network !== session.network
    const cards = session.cards.filter(c => !r.serial || c.serial === r.serial)
    if (wrongNetwork || !cards.length) {
      timed(
        r,
        heading(wrongNetwork ? 'Different wallet network' : 'Card not found'),
        note(
          'Open the wallet that holds this card, then reconnect. If you just received the card, accept it in Collectibles first.'
        ),
        button('Reconnect wallet', () => connect(r)),
        cancel()
      )
    } else if (cards.length === 1) void openCard(cards[0], r)
    else timed(r, heading('Choose your card'), ...cards.map(card => cardButton(card, r)), cancel())
  }
  async function openCard(card: Card, r?: RequestCode, refreshed?: { state: Stamps; previous: number }) {
    if (!session) return home()
    const nodes = [heading('Checking the latest points…'), cancel()]
    const current = r ? timed(r, ...nodes) : show(...nodes)
    try {
      const state = refreshed?.state ?? (await actions.inspect(card, session.network))
      if (current !== epoch) return
      if (r) return review(session, card, state, r)
      const reference = 'mt-card:' + session.network + ':' + card.serial + ':' + card.outpoint
      const passes = passLinks(reference)
      const currentCard = show(
        heading(state.shop || card.shop),
        progress(state),
        ...(state.points >= state.goal
          ? [
              button(state.reward && !state.offers?.length ? 'Claim free ' + state.reward : 'Claim a reward', scan),
              pasteButton()
            ]
          : []),
        note('Show this QR to the cashier to collect points.'),
        placeholder(),
        ...(passes.length
          ? [
              note('A pass shares the public card code with the pass issuer. Use your wallet to approve rewards.'),
              ...passes
            ]
          : []),
        button('Refresh points', () => openCard(card), 'secondary'),
        button('Scan profile QR', scan, 'secondary'),
        back()
      )
      insertQr(reference, 'Card for collecting points')
      if (refreshed) message(state.points > refreshed.previous ? 'Points delivered.' : 'Card updated.')
      const network = session.network
      let checking = false
      timer = window.setInterval(async () => {
        if (checking || document.hidden || currentCard !== epoch) return
        checking = true
        try {
          const latest = await actions.inspect(card, network)
          if (currentCard !== epoch) return
          if (latest.txid !== state.txid) {
            await openCard(card, undefined, { state: latest, previous: state.points })
          }
        } catch {
          if (currentCard === epoch)
            message('Could not refresh automatically. Check your wallet before claiming.', true)
        } finally {
          checking = false
        }
      }, 15000)
    } catch {
      if (current !== epoch) return
      const nodes = [
        heading('Couldn’t check your card'),
        note('Check your connection. If the card moved to another wallet, refresh your cards first.'),
        button('Try again', () => openCard(card, r)),
        back()
      ]
      if (r) timed(r, ...nodes)
      else show(...nodes)
    }
  }
  function review(s: Session, card: Card, state: Stamps, r: RequestCode) {
    try {
      checkClaim(r, s.network, card.serial, state, now())
    } catch (e) {
      return problem((e as Error).message)
    }
    if (r.serial && r.goal === 0) {
      timed(
        r,
        flag(state.shop || card.shop),
        reward(r),
        match(r),
        note(
          'Only approve if you are at this till. This lets staff view and edit your profile and newsletter preference for this visit. It never uses points or sends money.'
        ),
        button('Allow profile access', () => approve(s, card, state, r)),
        cancel()
      )
      return
    }
    const legacy = r.serial === undefined
    timed(
      r,
      flag(state.shop || card.shop),
      reward(r),
      note(
        legacy
          ? pointCount(state.points) + ' on this card.'
          : pointCount(state.points) + ' now · ' + pointCount(state.points - r.goal) + ' left after collection.'
      ),
      match(r),
      ...(legacy ? [] : [note('Only approve if the item, cost and code match the till.')]),
      note('Your wallet signs one message to confirm you hold the card. No payment is requested.'),
      button(legacy ? 'Approve this reward' : 'Use ' + pointCount(r.goal), () => approve(s, card, state, r)),
      cancel()
    )
  }
  async function approve(s: Session, card: Card, state: Stamps, r: RequestCode) {
    const current = timed(
      r,
      heading('Approve in your wallet'),
      note('Then come back here to show the cashier your QR.'),
      cancel()
    )
    const active = () => current === epoch && r.expires > now()
    try {
      const proof = await actions.sign(s, card, r, active)
      if (active()) confirmation(s, card, state, r, proof)
      else if (current === epoch) expired()
    } catch {
      if (current !== epoch) return
      timed(
        r,
        heading('No confirmation created'),
        note('Approval was cancelled or the card changed. Check the card again before you retry.'),
        button('Check card again', () => openCard(card, r)),
        cancel()
      )
    }
  }
  function confirmation(s: Session, card: Card, state: Stamps, r: RequestCode, proof: string) {
    const check = button(
      'Check updated points',
      async () => {
        check.disabled = true
        message('Checking points…')
        try {
          const latest = await actions.inspect(card, s.network)
          if (current !== epoch) return
          if (latest.txid === state.txid) message('Still waiting. Keep this QR open and check with the cashier.')
          else
            show(
              heading('Your points changed'),
              progress(latest),
              note('Ask the cashier to confirm your free item before you collect it.'),
              back()
            )
        } catch {
          if (current === epoch) message('Couldn’t refresh yet. Ask the cashier to check their till.', true)
        } finally {
          check.disabled = false
        }
      },
      'secondary'
    )
    const current = timed(
      r,
      heading('Show this QR to the cashier'),
      match(r),
      placeholder(),
      note(
        r.serial && r.goal === 0
          ? 'Only show it at this till. Tap Done on the till to close your profile.'
          : 'Only show it at this till. Wait for the cashier to confirm your free item.'
      ),
      ...(r.serial && r.goal === 0 ? [] : [check]),
      button('Hide QR and close', home, 'link'),
      el(
        'small',
        'Closing this page won’t cancel a QR you’ve already shared. Ask the cashier to cancel it at the till.'
      )
    )
    if (current === epoch) insertQr(proof, 'One-time reward confirmation for the cashier')
  }
  function route() {
    const hash = window.location.hash
    if (!hash) return home()
    window.history.replaceState(null, '', window.location.pathname + window.location.search)
    begin(hash)
  }
  window.addEventListener('hashchange', route)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && stopCamera) home()
    if (!document.hidden) refreshClock?.()
  })
  window.addEventListener('pagehide', () => {
    clear()
    session = undefined
  })
  window.addEventListener('pageshow', e => {
    if (e.persisted) route()
  })
  route()
}
