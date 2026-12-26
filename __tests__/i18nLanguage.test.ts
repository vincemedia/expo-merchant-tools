// The app's own words follow the language the core picked, plural forms
// included. Everything else about i18n is tested in English (the instance is
// never started there); this starts it, the way the core does on a phone.
import i18n from 'i18next'

describe('a phone in another language', () => {
  beforeAll(async () => {
    await i18n.init({ lng: 'ru', fallbackLng: 'en', interpolation: { escapeValue: false }, resources: {} })
  })

  it('reads the app’s words in that language', () => {
    const { appT } = require('../src/i18n')
    const { ru } = require('../src/i18n/locales/ru')
    expect(appT('common.continue')).toBe(ru.common.continue)
    expect(appT('common.continue')).not.toBe('Continue')
  })

  it('takes the plural form the language needs', () => {
    const { appT } = require('../src/i18n')
    const { ru } = require('../src/i18n/locales/ru')
    // Russian: 3 is "few", 5 is "many", 21 is "one"
    expect(appT('stuck.title.many', { count: 3 })).toBe(ru.stuck.title.many_few.replace('{{count}}', '3'))
    expect(appT('stuck.title.many', { count: 5 })).toBe(ru.stuck.title.many_many.replace('{{count}}', '5'))
    expect(appT('stuck.title.many', { count: 21 })).toBe(ru.stuck.title.many_one.replace('{{count}}', '21'))
  })

  it('follows a change of language, and comes back to English', async () => {
    const { appT } = require('../src/i18n')
    const { ar } = require('../src/i18n/locales/ar')
    await i18n.changeLanguage('ar')
    expect(appT('stuck.title.many', { count: 2 })).toBe(ar.stuck.title.many_two.replace('{{count}}', '2'))
    // Icelandic: 21 is "one", 11 is "other"
    const { is } = require('../src/i18n/locales/is')
    await i18n.changeLanguage('is')
    expect(appT('stuck.title.many', { count: 21 })).toBe(is.stuck.title.many_one.replace('{{count}}', '21'))
    expect(appT('stuck.title.many', { count: 11 })).toBe(is.stuck.title.many_other.replace('{{count}}', '11'))
    await i18n.changeLanguage('en')
    expect(appT('stuck.title.many', { count: 3 })).toBe('3 payments need you')
    expect(appT('common.continue')).toBe('Continue')
  })
})
