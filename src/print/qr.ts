// A QR code as SVG, for the pages this app prints: a backup note's wallet ID
// and recovery phrase (src/print/printBackup.ts), and the link on a payment's
// receipt that proves it (src/activity/receipt.ts).
//
// Transparent rather than white, in the notes' own ink, so it sits on
// whatever the design puts behind it.
import QRCode from 'qrcode'

/** The phrase's is at the highest error correction, to carry its PRIVATE badge. */
export const qrSvg = (data: string, level: 'M' | 'H' = 'M') =>
  QRCode.toString(data, {
    type: 'svg',
    margin: 0,
    errorCorrectionLevel: level,
    color: { dark: '#141414', light: '#0000' }
  })
