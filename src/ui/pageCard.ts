// How wide the thing that slides is.
//
// A pushed screen arrives on a card, and the card is what the transition
// moves (src/ui/screenTransition.ts). On a phone the card is the window and
// there is nothing to say: the whole screen slides because the whole screen
// *is* the content. On a tablet the content is a column with several hundred
// points of glass each side, and sliding the window slides that glass too —
// which is a lot of nothing travelling, and it reads as the tablet lurching
// rather than as a page arriving.
//
// So the card is given the same ceiling the screen's own body keeps. The
// card is then exactly the page, the glass either side of it belongs to the
// app rather than to any screen, and only the page moves. A ceiling is inert
// below its own width, so a phone is unaffected by every line of this.
//
// Two warnings, both from @react-navigation/stack's CardContent:
//
//  - it is `overflow: hidden`. A ceiling here does not merely frame a screen,
//    it *clips* it. Only give one to a screen whose body is already capped —
//    `__tests__/layout.test.tsx` keeps the list of those.
//  - it is inside the view the interpolator transforms, not that view itself.
//    The swipe-back gesture is on the outer one, so it still starts from the
//    edge of the glass rather than from the edge of the page.
import { useEffect } from 'react'
import { StyleSheet, type ViewStyle } from 'react-native'
import { useNavigation } from 'expo-router'

/**
 * The card for a screen with a ceiling of `max`, or the whole window when it
 * has none — the camera, onboarding, and anything whose body spans the glass.
 */
export const cardFor = (backgroundColor: string, max?: number): ViewStyle =>
  max === undefined ? { backgroundColor } : { backgroundColor, width: '100%', maxWidth: max, alignSelf: 'center' }

/**
 * For a screen whose ceiling is not a constant: the three that are one column
 * or two depending on both the window and what they have to show. They cannot
 * be declared in app/_layout.tsx because nothing there knows whether the list
 * is empty, so they say so themselves as it changes.
 *
 * Pass `undefined` for the whole window.
 */
export function usePageCard(backgroundColor: string, max: number | undefined) {
  const navigation = useNavigation()
  useEffect(() => {
    // `setOptions` is typed against the navigator the route sits in, which
    // the router cannot know from here; the stack is the JS one and takes
    // cardStyle (app/_layout.tsx).
    ;(navigation.setOptions as (o: { cardStyle: ViewStyle }) => void)({ cardStyle: cardFor(backgroundColor, max) })
  }, [navigation, backgroundColor, max])
}

/**
 * Flattened, for the guard tests and for anything that needs to know how wide
 * the page on screen actually is.
 */
export const cardMax = (style: ViewStyle): number | undefined => StyleSheet.flatten(style).maxWidth as number | undefined
