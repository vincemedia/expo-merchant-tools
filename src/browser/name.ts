// What the phone's browser is called, and the title the guide goes by, with
// nothing else attached. The guide itself is a screen of components (down to
// expo-video for its clip), so anything that only wants the words -- Settings'
// row, the catalog of rows, a test -- reads them from here instead of pulling
// that whole tree along.
import { Platform } from 'react-native'
import { appT } from '../i18n'

/** What that browser is called, for the cards' own words. */
export const BROWSER = Platform.OS === 'ios' ? 'Safari' : 'Chrome'

/** The title both surfaces give the guide, in the language the app is in now. */
export const browserGuideTitle = () => appT('vault.browser.title', { browser: BROWSER })

/**
 * The same title in English: the guide's id in the Settings catalog
 * (src/settings/catalog.ts), never shown. `browserGuideTitle()` is what is read.
 */
export const BROWSER_GUIDE_TITLE = `Use this wallet in ${BROWSER}`
