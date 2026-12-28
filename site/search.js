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
  if (e.key === '/' && e.target !== field && !e.ctrlKey && !e.metaKey && !e.altKey) {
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
document.querySelectorAll('pre').forEach(pre => {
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
})
document.querySelectorAll('.mobile nav a, .toc a').forEach(a =>
  a.addEventListener('click', () => {
    reset()
    document.querySelector('.mobile').open = false
  })
)
window.addEventListener('pageshow', () => {
  if (field.value) search()
})
