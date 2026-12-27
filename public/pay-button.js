// A storefront supplies its own authenticated same-origin checkout endpoint.
// No API token, price or payment decision belongs in the browser.
;(() => {
  if (customElements.get('pay-with-bsv')) return
  const provider = new URL(document.currentScript.src).origin
  customElements.define(
    'pay-with-bsv',
    class extends HTMLElement {
      connectedCallback() {
        if (this.shadowRoot) return
        const root = this.attachShadow({ mode: 'open' })
        root.innerHTML = `<style>
        :host{display:inline-block}button{font:700 16px system-ui;color:#211b0d;background:#ffaf00;border:0;border-radius:22px;box-shadow:0 3px #b97800;min-height:46px;padding:0 22px;cursor:pointer}
        button:focus-visible{outline:3px solid currentColor;outline-offset:4px}button:active{transform:translateY(2px);box-shadow:none}
        button:disabled{opacity:.72;cursor:progress}span{display:block;font:14px/1.45 system-ui;max-width:28em;margin-top:8px}
        </style><button type="button">Pay with BSV ↗</button><span role="status"></span>`
        const button = root.querySelector('button'),
          status = root.querySelector('span')
        button.onclick = async () => {
          if (button.disabled) return
          button.disabled = true
          status.textContent = 'Opening secure checkout…'
          try {
            const endpoint = new URL(this.getAttribute('endpoint') || '/checkout/bsv', location.href)
            if (endpoint.origin !== location.origin) throw Error()
            const res = await fetch(endpoint, {
              method: 'POST',
              credentials: 'same-origin',
              redirect: 'error',
              headers: { 'Content-Type': 'application/json', 'X-MT-Checkout': '1' },
              body: '{}',
              signal: AbortSignal.timeout(20000)
            })
            if (!res.ok) throw Error()
            const { url } = await res.json()
            const to = new URL(url)
            if (
              to.origin !== provider ||
              to.username ||
              to.password ||
              to.pathname !== '/pay.html' ||
              !/^#[a-f0-9-]{36}\.[a-f0-9]{64}$/.test(to.hash)
            )
              throw Error()
            location.assign(to.href)
          } catch {
            status.textContent = 'Could not open checkout. Retry this order or contact the shop.'
            button.disabled = false
          }
        }
      }
    }
  )
})()
