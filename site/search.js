const field = document.getElementById('find')
const matches = document.getElementById('matches')
const reading = document.getElementById('reading')
function search() {
  const words = field.value.toLowerCase().trim().split(/\s+/).filter(Boolean)
  matches.hidden = !words.length
  reading.hidden = !!words.length
  const results = matches.querySelector('div')
  results.replaceChildren()
  if (!words.length) return
  const scored = []
  for (const item of window.guideIndex) {
    const title = item.title.toLowerCase(),
      body = item.body.toLowerCase(),
      page = item.page.toLowerCase()
    if (!words.every(w => title.includes(w) || body.includes(w) || page.includes(w))) continue
    const score = words.reduce(
      (n, w) => n + (title.includes(w) ? 5 : 0) + (page.includes(w) ? 2 : 0) + (body.includes(w) ? 1 : 0),
      0
    )
    scored.push({ ...item, score })
  }
  scored.sort((a, b) => b.score - a.score)
  matches.querySelector('h2').textContent = scored.length
    ? scored.length + ' matching sections'
    : 'No matches. Try “gateway” or “order”.'
  for (const { url, title, body, page } of scored) {
    const link = document.createElement('a'),
      strong = document.createElement('b'),
      label = document.createElement('small')
    label.textContent = page
    strong.textContent = title
    const start = Math.max(0, body.toLowerCase().indexOf(words[0]) - 55)
    link.href = url
    link.append(
      label,
      strong,
      (start ? '…' : '') + body.slice(start, start + 160) + (body.length > start + 160 ? '…' : '')
    )
    link.addEventListener('click', () => {
      reset()
      if (link.pathname === location.pathname) {
        const heading = document.getElementById(link.hash.slice(1))
        if (heading) {
          heading.tabIndex = -1
          heading.focus()
        }
      }
    })
    results.append(link)
  }
  window.scrollTo(0, 0)
}
function reset() {
  field.value = ''
  search()
}
field.addEventListener('input', search)
document.addEventListener('keydown', e => {
  if (
    e.key === '/' &&
    !e.target.matches?.('input,textarea,[contenteditable]') &&
    !e.ctrlKey &&
    !e.metaKey &&
    !e.altKey
  ) {
    e.preventDefault()
    field.focus()
  }
  if (e.key === 'Escape' && !matches.hidden) {
    reset()
    field.focus()
  }
  if (e.key === 'Enter' && e.target === field && !matches.hidden) {
    matches.querySelector('a')?.click()
  }
})
function copyControl(pre) {
  const btn = document.createElement('button')
  btn.textContent = 'Copy'
  btn.onclick = async () => {
    try {
      await navigator.clipboard.writeText(pre.querySelector('code').textContent)
      btn.textContent = 'Copied'
    } catch {
      btn.textContent = 'Select code manually'
    }
    setTimeout(() => (btn.textContent = 'Copy'), 2000)
  }
  pre.prepend(btn)
}
document.querySelectorAll('pre').forEach(copyControl)
document.querySelectorAll('.mobile nav a, .toc a').forEach(a =>
  a.addEventListener('click', () => {
    reset()
    document.querySelector('.mobile').open = false
  })
)
window.addEventListener('pageshow', () => {
  if (field.value) search()
})

const hosting = document.getElementById('hosting')
if (hosting) {
  const shop = document.getElementById('shop-host'),
    gateway = document.getElementById('pay-host'),
    result = document.getElementById('host-result'),
    guide = document.getElementById('host-guide'),
    help = document.getElementById('route-help')
  const intro = help.textContent
  let route = 'new'
  function plan() {
    const host = input => {
      const value = input.value
        .trim()
        .toLowerCase()
        .replace(/^https:\/\//, '')
        .replace(/\/$/, '')
      return value.length <= 200 && /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}$/.test(value) ? value : ''
    }
    const a = host(shop),
      b = host(gateway),
      ready = route === 'ready'
    result.replaceChildren()
    if (!a || (!ready && (!b || b === a))) {
      if (shop.value || (!ready && gateway.value))
        result.textContent = ready
          ? 'Enter a public hostname without a path.'
          : 'Enter two different public hostnames without paths.'
      return
    }
    const link = document.createElement('a')
    link.href = 'https://' + a + '/dashboard.html#setup'
    link.rel = 'noreferrer'
    link.textContent = 'Open setup on ' + a + ' →'
    if (!ready) {
      const code = document.createElement('code')
      code.textContent =
        route === 'new'
          ? 'node scripts/preflight.mjs /srv ' + a + ' ' + b
          : 'CHECKOUT_ORIGIN=https://' + a + '\nMERCHANT_GATEWAY_URL=https://' + b
      const block = document.createElement('pre')
      block.append(code)
      copyControl(block)
      result.append(
        route === 'new'
          ? 'Run this host check from your installer directory before installing.'
          : 'Give these public settings to the store operator.',
        block,
        'Once installed, '
      )
    }
    result.append(link)
  }
  for (const button of hosting.querySelectorAll('button'))
    button.onclick = () => {
      route = button.dataset.route
      for (const option of hosting.querySelectorAll('button'))
        option.setAttribute('aria-pressed', String(option === button))
      document.getElementById('receiver-field').hidden = route === 'ready'
      help.textContent =
        route === 'ready'
          ? 'Use the shop hostname you verified with your operator. Check the address before connecting your wallet.'
          : route === 'split'
            ? 'Keep your receiving key on the separate BSV merchant gateway. The store needs PostgreSQL, a worker and its own unfunded cashier identity.'
            : intro
      guide.href =
        route === 'new'
          ? '/deployment.html#install-a-complete-test-shop'
          : '/deployment.html#run-the-shared-service-locally'
      guide.textContent = route === 'new' ? 'Install from source →' : 'Configure the store →'
      guide.hidden = route === 'ready'
      plan()
    }
  shop.oninput = gateway.oninput = plan
}
