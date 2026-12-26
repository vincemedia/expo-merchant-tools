// Some tests read a screen's source to check a control is there and says the
// right thing. Since the screens read their words from src/i18n, the source
// holds `t('area.key')` where it used to hold the English. This puts the
// English back in, so those tests check the same words they always did:
//
//   label={t('k')}      ->  label="English"
//   t('k') / appT('k')  ->  'English'
//   t(c ? 'k1' : 'k2')  ->  t(c ? 'English 1' : 'English 2')
//
// Placeholders stay as `{{name}}`. A key the table does not have is left as
// it is, so a test that wants that English fails loudly.
import { en } from '../../src/i18n/en'

function walk(key: string): string | undefined {
  let node: unknown = en
  for (const part of key.split('.')) {
    if (typeof node !== 'object' || node === null) return undefined
    node = (node as Record<string, unknown>)[part]
  }
  return typeof node === 'string' ? node : undefined
}

/** The English for a key; a plural group reads as its `other` form. */
const english = (key: string) => walk(key) ?? walk(`${key}_other`)

// the values a call passes, if any, are kept beside the English as a comment,
// so a test can still see what was passed in
const CALL = /\b(?:t|tr|at|appT|rich)\(\s*'([\w.]+)'(?:\s*,\s*(\{[^{}]*\}))?\s*\)/g

export function inlineEnglish(source: string): string {
  return (
    source
      .replace(new RegExp(`=\\{${CALL.source}\\}`, 'g'), (whole, key: string, params?: string) => {
        const text = english(key)
        if (text === undefined) return whole
        return params ? `={'${text}' /* ${params} */}` : `="${text}"`
      })
      .replace(CALL, (whole, key: string, params?: string) => {
        const text = english(key)
        if (text === undefined) return whole
        return params ? `'${text}' /* ${params} */` : `'${text}'`
      })
      // a key chosen in code, `t(isKey ? 'a.b' : 'a.c')`, reads as its English too
      .replace(/'([a-z]\w*(?:\.\w+)+)'/g, (whole, key: string) => {
        const text = english(key)
        return text === undefined ? whole : `'${text}'`
      })
  )
}
