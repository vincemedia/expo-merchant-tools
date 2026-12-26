// A link to a page this app does not have (an old shortcut, a mistyped
// bsv-wallet:// link). Without this file Expo Router shows its own
// "Unmatched Route" page, with a link to a sitemap of every route.
// Home decides where a phone with no wallet goes.
import { HomeRedirect } from '../src/nav/home'

export default function NotFound() {
  return <HomeRedirect />
}
