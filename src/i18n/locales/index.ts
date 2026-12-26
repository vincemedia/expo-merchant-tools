// Every language the app's own words are translated into, besides English.
//
// The list is the toolbox's `supportedLanguages` (core/i18n/translations.tsx):
// the app follows whatever language the core picked, so a language the core
// does not offer would never be shown. German and Icelandic need toolbox
// 0.29.0 or later; with an older toolbox the core never picks `de` or `is`,
// and those tables are not read. Each table has exactly the English
// keys, with the plural forms its language needs; __tests__/i18nCatalog.test.ts
// holds them to that.
import { es } from './es'
import { zh } from './zh'
import { hi } from './hi'
import { fr } from './fr'
import { ar } from './ar'
import { pt } from './pt'
import { bn } from './bn'
import { ru } from './ru'
import { id } from './id'
import { ja } from './ja'
import { pl } from './pl'
import { de } from './de'
import { is } from './is'

export const BUNDLES: Record<string, unknown> = { es, zh, hi, fr, ar, pt, bn, ru, id, ja, pl, de, is }
