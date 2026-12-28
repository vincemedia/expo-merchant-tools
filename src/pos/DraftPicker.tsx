import React, { useState } from 'react'
import { copy } from '../i18n/merchant'
import { B, T } from './ui'
import { check, type Settings } from './store'
import { readShopDraft, draftSettings, type ShopDraft } from './shopDraft'

export function DraftPicker({ apply }: { apply: (settings: Settings) => void }) {
  const [draft, set] = useState<ShopDraft>()
  const [message, tell] = useState('')
  const [busy, wait] = useState(false)
  async function choose() {
    wait(true)
    tell('')
    try {
      const { getDocumentAsync } = await import('expo-document-picker')
      const result = await getDocumentAsync({ copyToCacheDirectory: true })
      if (result.canceled) return
      const { File } = await import('expo-file-system')
      const file = new File(result.assets[0].uri)
      check(file.size <= 64000, copy('draftSize'))
      const text = await file.text()
      try {
        set(readShopDraft(text))
      } catch (e) {
        tell(e instanceof Error ? e.message : copy('draftError'))
      }
    } catch {
      tell(copy('draftError'))
    } finally {
      wait(false)
    }
  }
  return draft ? (
    <>
      <T bold>
        {draft.name} · {draft.currency}
      </T>
      <T>
        {draft.taxPercent}% · {draft.included ? copy('draftIncluded') : copy('draftAdded')}
      </T>
      {!!draft.footer && <T>{draft.footer}</T>}
      <T muted>{copy('draftNext')}</T>
      <B
        soft
        label={copy('draftUse')}
        on={() => {
          apply(draftSettings(draft))
          set(undefined)
          tell(copy('draftReview'))
        }}
      />
      <B quiet label={copy('draftDismiss')} on={() => set(undefined)} />
    </>
  ) : (
    <>
      <B soft label={copy('draftOpen')} disabled={busy} on={() => void choose()} />
      {!!message && <T>{message}</T>}
    </>
  )
}
