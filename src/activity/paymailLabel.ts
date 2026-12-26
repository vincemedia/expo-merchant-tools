// The wallet label `paymail:<address>` that the rails write for a legacy paymail payment.
import { isPaymailAddress } from '../pay/paymailRecipient'

const PREFIX = 'paymail:'

/** The first `paymail:` label that holds a strict, lower-cased address. Anything else gives undefined. */
export function paymailFromLabels(labels: readonly string[]): string | undefined {
  for (const label of labels) {
    if (typeof label !== 'string' || !label.startsWith(PREFIX)) continue
    const address = label.slice(PREFIX.length).toLowerCase()
    if (isPaymailAddress(address)) return address
  }
  return undefined
}
