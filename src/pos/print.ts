import { taxBands, type Sale, money } from './store'
function escapeText(text: string) {
  return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
}
export function receiptHTML(s: Sale, text: string, roll = false) {
  const logo = s.config.logo
  return (
    '<html><head><meta charset="utf-8"><style>@page{margin:4mm;' +
    (roll ? 'size:80mm 297mm' : '') +
    '}body{max-width:72mm;margin:auto;font:14px monospace}img{display:block;margin:auto;border-radius:12px;width:62px}pre{white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.55}</style></head><body>' +
    (logo && /^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(logo) ? '<img alt="" src="' + logo + '">' : '') +
    '<pre>' +
    escapeText(
      [
        text,
        ...taxBands(s, s.config).map(b => b.rate / 100 + '% · ' + money(b.tax, s.config.currency)),
        s.config.footer
      ]
        .filter(Boolean)
        .join('\n')
    ) +
    '</pre></body></html>'
  )
}
export async function paper(s: Sale, text: string, mode: 'PDF' | 'Print' | '80 mm') {
  const print = await import('expo-print')
  const html = receiptHTML(s, text, mode === '80 mm')
  if (mode === 'PDF') {
    const file = await print.printToFileAsync({ html })
    const share = await import('expo-sharing')
    await share.shareAsync(file.uri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf' })
  } else await print.printAsync({ html, ...(mode === '80 mm' ? { width: 227, height: 842 } : {}) })
}
