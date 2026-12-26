// Classifies the domain of a complete typed address (peerpay, legacy paymail,
// unsupported, failed). Waits 400 ms so a half-typed domain is never asked.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { classifyPaymailDomainDetailed } from '@bsv/expo-wallet-toolbox/core/identity/handleRegistry/classify'
import { parsePaymailInput } from './paymailRecipient'
import { usePaymailTools } from './usePaymailTools'

export type PaymailCheck =
  | { state: 'idle' }
  | { state: 'checking'; paymail: string }
  | { state: 'peerpay'; paymail: string }
  | { state: 'legacy'; paymail: string }
  | { state: 'unsupported'; paymail: string; reason: 'unsecured' | 'no_capabilities' }
  | { state: 'failed'; paymail: string }

type Answer =
  | { kind: 'peerpay' }
  | { kind: 'legacy' }
  | { kind: 'unsupported'; reason: 'unsecured' | 'no_capabilities' }
  | { kind: 'failed' }

const DEBOUNCE_MS = 400

export function usePaymailCheck(query: string): { check: PaymailCheck; retry: () => void } {
  const tools = usePaymailTools()
  const toolsRef = useRef(tools)
  toolsRef.current = tools

  const parsed = useMemo(() => parsePaymailInput(query), [query])
  const domain = parsed && !tools.own.some((d) => d.toLowerCase() === parsed.domain) ? parsed.domain : null

  const [answer, setAnswer] = useState<{ domain: string; value: Answer } | null>(null)
  const [retryCount, setRetryCount] = useState(0)
  const requestId = useRef(0)
  const immediate = useRef(false)

  useEffect(() => {
    if (!domain) return
    const id = ++requestId.current
    const run = async () => {
      let value: Answer
      try {
        value = (await classifyPaymailDomainDetailed(
          { resolver: toolsRef.current.resolver, ownDomains: toolsRef.current.own },
          domain
        )) as Answer
      } catch {
        value = { kind: 'failed' }
      }
      if (id === requestId.current) setAnswer({ domain, value })
    }
    let timer: ReturnType<typeof setTimeout> | undefined
    if (immediate.current) {
      immediate.current = false
      void run()
    } else {
      timer = setTimeout(() => void run(), DEBOUNCE_MS)
    }
    return () => {
      if (timer) clearTimeout(timer)
      // A newer query (or unmount) makes any pending answer stale.
      requestId.current++
    }
  }, [domain, retryCount])

  const retry = useCallback(() => {
    if (!domain) return
    toolsRef.current.resolver.clearCache(domain)
    immediate.current = true
    setAnswer(null)
    setRetryCount((n) => n + 1)
  }, [domain])

  let check: PaymailCheck = { state: 'idle' }
  if (parsed && domain) {
    const paymail = parsed.paymail
    const value = answer && answer.domain === domain ? answer.value : null
    if (!value) check = { state: 'checking', paymail }
    else if (value.kind === 'unsupported') check = { state: 'unsupported', paymail, reason: value.reason }
    else check = { state: value.kind, paymail }
  }
  return { check, retry }
}
