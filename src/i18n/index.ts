// The app's own words, in a bundle that can be translated.
//
// The toolbox ships twelve locales in core/i18n/translations.tsx, each
// reviewed by a native speaker, and this app renders a lot of them. What it
// writes itself has until now been English literals in the components —
// which means a French phone gets a French core inside an English app, and
// that reads as broken rather than as untranslated.
//
// So: one `app` namespace on the same i18next instance the core already set
// up. `i18next` is a singleton and the core calls `init` on it, so importing
// the package here is the same instance without pulling fifteen thousand
// lines of translations into every module that wants a sentence.
//
// Two rules make this safe to adopt a slice at a time:
//
//   - every call carries its English as `defaultValue`, taken from the same
//     table. A missing bundle, an instance that has not finished starting, a
//     test that never touches i18n at all — each still produces the English
//     the component used to hold. Nothing can render a raw key.
//   - `appT` works outside React, because half the words that matter are in
//     pure modules (src/pay/failureCopy.ts, src/activity/stuck.ts) that must
//     stay testable without a provider.
//
// What is migrated so far, and what is not, is in __tests__/i18nCoverage.test.ts.
import i18n from 'i18next'
import { Fragment, createElement, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { en } from './en'
import { BUNDLES } from './locales'

export const APP_NS = 'app'
export type AppStrings = typeof en
type Params = Record<string, unknown>

/** A dotted path into a table, or undefined when it does not end on a string. */
function walk(table: unknown, key: string): string | undefined {
  let node: unknown = table
  for (const part of key.split('.')) {
    if (typeof node !== 'object' || node === null) return undefined
    node = (node as Record<string, unknown>)[part]
  }
  return typeof node === 'string' ? node : undefined
}

const englishPlurals = typeof Intl !== 'undefined' && Intl.PluralRules ? new Intl.PluralRules('en') : null

/**
 * The English for a key: the fallback for every lookup.
 *
 * A string with a number in it is a plural group (`name_one`, `name_other`),
 * looked up as `name` with a `count`, the way i18next does it. Before i18next
 * is up there is nobody to pick the form, so this picks it.
 */
function english(key: string, params?: Params): string | undefined {
  const exact = walk(en, key)
  if (exact !== undefined || typeof params?.count !== 'number') return exact
  const form = englishPlurals?.select(params.count as number) ?? (params.count === 1 ? 'one' : 'other')
  return walk(en, `${key}_${form}`) ?? walk(en, `${key}_other`)
}

/** `{{name}}` filled in, for the paths that run before i18next is up. */
function fill(text: string, params?: Params): string {
  if (!params) return text
  return text.replace(/\{\{(\w+)\}\}/g, (whole, name: string) => (name in params ? String(params[name]) : whole))
}

/**
 * Every language's table goes on the core's instance under one namespace.
 * The core picks the language (from the phone, or the in-app choice), so the
 * app follows it with nothing of its own to keep in step.
 */
let registered = false
function register() {
  if (registered || !i18n.isInitialized) return
  try {
    i18n.addResourceBundle('en', APP_NS, en, true, false)
    for (const [lng, table] of Object.entries(BUNDLES)) i18n.addResourceBundle(lng, APP_NS, table, true, false)
    registered = true
  } catch {
    // The bundle is a convenience: `defaultValue` already carries the English
    // on every call, so a store that will not take it costs nothing.
  }
}
register()
i18n.on?.('initialized', register)

/**
 * One of the app's own strings, by dotted key.
 *
 * Usable anywhere, including pure modules and tests. It does not subscribe to
 * a language change — a component that must re-render on one uses `useAppT`.
 * Module-level copy calls this when it is shown, never at import, or it
 * would be fixed in whatever language the app started in.
 */
export function appT(key: string, params?: Params): string {
  const fallback = english(key, params)
  if (fallback === undefined) {
    if (__DEV__) console.warn(`[i18n] no English for app:${key}`)
    return key
  }
  if (!i18n.isInitialized) return fill(fallback, params)
  register()
  return i18n.t(key, { ns: APP_NS, defaultValue: fallback, ...params })
}

/**
 * One of the app's strings in English, whatever the app's language.
 *
 * For printed artwork (src/print): the recovery sheets, notes and labels are
 * laid out in millimetres for the English words, so another language's
 * longer lines would run off a fold or a label. Until each design is set
 * for each language, the artwork stays English, as a logo does; the screens
 * that make it are still translated.
 */
export function englishT(key: string, params?: Params): string {
  return fill(english(key, params) ?? key, params)
}

/**
 * The same lookup inside a component, re-rendering when the language changes.
 *
 * The instance is handed over rather than found: react-i18next looks for one
 * on a provider this app does not mount (the core calls `initReactI18next` on
 * the singleton instead), and without it every component would warn. Until
 * that instance is up — early in a cold start, and in any test that never
 * touches i18n — this is `appT`, which answers in English from the same table.
 * Suspense is off for the same reason: a namespace that is not ready must
 * render the English, not throw a promise at a tree with nothing to catch it.
 */
export function useAppT(): (key: string, params?: Params) => string {
  const { t, i18n: instance } = useTranslation(APP_NS, { i18n, useSuspense: false })
  return (key, params) =>
    instance?.isInitialized ? t(key, { defaultValue: english(key, params) ?? key, ...params }) : appT(key, params)
}

/**
 * A date or time format in the app's language.
 *
 * English keeps the locale each screen was written for (`english`: Activity's
 * day headings are British, its times American), so the English is
 * unchanged. Any other language formats the way that language does.
 */
const formats = new Map<string, Intl.DateTimeFormat>()
export function dateFormat(english: string, options: Intl.DateTimeFormatOptions): Intl.DateTimeFormat {
  const lng = i18n.isInitialized && i18n.language && !i18n.language.startsWith('en') ? i18n.language : english
  const id = `${lng}|${JSON.stringify(options)}`
  let format = formats.get(id)
  if (!format) {
    try {
      format = new Intl.DateTimeFormat(lng, options)
    } catch {
      format = new Intl.DateTimeFormat(english, options)
    }
    formats.set(id, format)
  }
  return format
}

/**
 * A sentence with a styled part in it: `'Tap <b>Back up</b> to start'`.
 *
 * The translator moves the tags with the words, so the bold part lands where
 * the language puts it. Tags do not nest. Each tag name maps to a function
 * that wraps its text; text outside any tag comes back as plain strings.
 */
export function richParts(text: string, tags: Record<string, (children: string) => ReactNode>): ReactNode[] {
  const out: ReactNode[] = []
  const re = /<(\w+)>([\s\S]*?)<\/\1>/g
  let last = 0
  let m: RegExpExecArray | null
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index))
    const wrap = tags[m[1]]
    out.push(createElement(Fragment, { key: out.length }, wrap ? wrap(m[2]) : m[2]))
    last = m.index + m[0].length
  }
  if (last < text.length) out.push(text.slice(last))
  return out
}

/** `useAppT` for a sentence with styled parts: see `richParts`. */
export function useAppRich(): (
  key: string,
  tags: Record<string, (children: string) => ReactNode>,
  params?: Params
) => ReactNode[] {
  const t = useAppT()
  return (key, tags, params) => richParts(t(key, params), tags)
}

export { en }
