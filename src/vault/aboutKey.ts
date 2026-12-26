// What the Vault page tells a person about a YubiKey. Kept out of the route file so a test can read it.
// Each entry reads its words when asked, so a change of language shows the next time the sheet opens.
import { appT } from '../i18n'

const entry = (id: 'money' | 'opens' | 'safer' | 'which') => ({
  get h() {
    return appT(`vault.aboutKey.${id}.h`)
  },
  get p() {
    return appT(`vault.aboutKey.${id}.p`)
  }
})

export const ABOUT_KEY = [entry('money'), entry('opens'), entry('safer'), entry('which')]
