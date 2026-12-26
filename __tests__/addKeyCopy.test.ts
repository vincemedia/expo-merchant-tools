// The add-key words say what is true: the new key is saved, and not active until a step is taken. Toolbox 0.26.0
// carries that meaning in every language; the older lines, which said the key could open deposits at once, are gone.
import i18n from '@bsv/expo-wallet-toolbox/core/i18n/translations'

const t = (k: string, o?: Record<string, unknown>) => i18n.t(k, o) as string

describe('add-key says the key is not active yet', () => {
  test('English', () => {
    expect(t('vault_key_added_toast')).toBe('Key saved. It is not active yet.')
    expect(t('vault_add_key_done', { nickname: 'Key 3' })).toContain('is saved but not active yet')
    expect(t('vault_add_key_done_over_limit', { nickname: 'Key 6' })).toContain('Removing it also makes Key 6 active')
  })

  test('every other language has its own line, and keeps the nickname', async () => {
    for (const lng of ['zh', 'hi', 'es', 'fr', 'ar', 'pt', 'bn', 'ru', 'id', 'ja', 'pl']) {
      for (const key of ['vault_add_key_done', 'vault_add_key_done_over_limit', 'vault_key_added_toast']) {
        const line = i18n.getResource(lng, 'translation', key) as string
        expect(typeof line).toBe('string')
        expect(line).not.toBe(i18n.getResource('en', 'translation', key))
        if (key !== 'vault_key_added_toast') expect(line).toContain('{{nickname}}')
      }
    }
  })
})
