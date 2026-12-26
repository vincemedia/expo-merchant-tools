// The looping screen recording at the head of the browser guide: the setup
// being done, so it is clear what the written steps mean.
//
// Muted, looping and without controls — it is an illustration, not something
// to watch. It is also never the only account of the steps: the words below
// it stand alone, which is why the clip is hidden from screen readers and why
// its absence costs nothing. Reduced motion stops the loop and gives back the
// controls, so it plays only if asked for.
import React from 'react'
import { StyleSheet, View } from 'react-native'
import { VideoView, useVideoPlayer } from 'expo-video'
import { SETUP_CLIP, SETUP_CLIP_ASPECT, setupClipLabel } from '../config/setupClips'
import { radii, usePalette } from '../theme'
import { useReducedMotion } from '../ui/motion'

/**
 * Big enough to read a settings row in -- which is the whole reason the clip
 * is a square window on the recording rather than the whole phone screen --
 * and still short enough to leave the steps under it on the same screen. The
 * width follows from the clip's own shape, so it is never letterboxed or
 * cropped to fit a frame it does not match.
 */
const HEIGHT = 320

export function SetupClip() {
  const palette = usePalette()
  const still = useReducedMotion()
  // hooks run whether or not there is a clip, so the early return comes after
  const player = useVideoPlayer(SETUP_CLIP, p => {
    p.muted = true
    p.loop = !still
    if (!still) p.play()
  })
  if (!SETUP_CLIP) return null
  return (
    <View
      style={[styles.frame, { backgroundColor: palette.secondary }]}
      accessible
      accessibilityRole="image"
      accessibilityLabel={setupClipLabel()}
    >
      <VideoView
        player={player}
        style={StyleSheet.absoluteFill}
        contentFit="contain"
        nativeControls={still}
        allowsPictureInPicture={false}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  frame: {
    height: HEIGHT,
    aspectRatio: SETUP_CLIP_ASPECT,
    alignSelf: 'center',
    borderRadius: radii.lg,
    overflow: 'hidden'
  }
})
