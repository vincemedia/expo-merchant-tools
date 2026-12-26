// The briefing before a key is shown (the prototype's components/key-briefing):
// one point per screen, each acknowledged with a button that fills over four
// seconds first, so each one is actually read. The last screen leads on to
// the device check and the reveal.

import { appT } from '../i18n'

/** What's being shown: the 12 words, or the key in three slices. */
export type KeyKind = 'phrase' | 'slices'

/** How long each briefing button takes to fill before it can be tapped. */
export const FILL_MS = 4000

/** How long to press before the key shows. */
export const HOLD_MS = 1200

export interface BriefCard {
  title: string
  body: string
  button: string
  /** the promise it adds to the checklist before the reveal */
  promise?: string
}

export function briefing(kind: KeyKind): BriefCard[] {
  // the phrase and the slices each have their own sentence: one key per
  // sentence, so a language can inflect "is" and "are", "it" and "them"
  const k = kind === 'phrase' ? 'Phrase' : 'Slices'
  const card = (name: string, promise = false, byKind = false): BriefCard => {
    const base = `backup.briefing.${name}`
    return {
      title: appT(byKind ? `${base}.title${k}` : `${base}.title`),
      body: appT(`${base}.body${k}`),
      button: appT('backup.briefing.understand'),
      ...(promise ? { promise: appT(byKind ? `${base}.promise${k}` : `${base}.promise`) } : {})
    }
  }
  return [
    {
      title: appT('backup.briefing.private.title'),
      body: appT('backup.briefing.private.body'),
      button: appT('backup.briefing.private.button'),
      promise: appT('backup.briefing.private.promise')
    },
    card('what', true, true),
    card('take'),
    {
      title: appT('backup.briefing.share.title'),
      body: appT(`backup.briefing.share.body${k}`),
      button: appT('backup.briefing.understand'),
      promise: appT('backup.briefing.share.promise')
    },
    {
      title: appT('backup.briefing.write.title'),
      body: appT(`backup.briefing.write.body${k}`),
      button: appT('backup.briefing.understand'),
      promise: appT('backup.briefing.write.promise')
    },
    {
      title: appT('backup.briefing.lose.title'),
      body: appT(`backup.briefing.lose.body${k}`),
      button: appT('backup.briefing.understand'),
      promise: appT('backup.briefing.lose.promise')
    },
    {
      title: appT('backup.briefing.ready.title'),
      body: appT(`backup.briefing.ready.body${k}`),
      button: appT('backup.briefing.ready.button')
    }
  ]
}

/** The briefing's last screen (the same number of screens for phrase and slices). */
export const BRIEF_LAST = 6
