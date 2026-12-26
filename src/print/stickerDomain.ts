// Where printed links point: the app's link domain, or bitcoinsv.com.
//
// Its own module for the same reason src/links/linkDomain.ts is: a constant
// derived from an EXPO_PUBLIC_ value has to be importable without dragging in
// whatever else its neighbours import. useAcceptedSticker reaches the toolbox's
// `ui` barrel, which evaluates theme radii at module load — so anything that
// wants only the domain (app/contacts/add.tsx, app/pay.tsx) takes it from here.
import { LINK_DOMAIN } from '../links/linkDomain'

export const STICKER_DOMAIN = LINK_DOMAIN || 'bitcoinsv.com'
