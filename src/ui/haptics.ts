import { Platform } from 'react-native'
import * as feedback from 'expo-haptics'

export const haptics = {
  success() {
    void feedback.notificationAsync(feedback.NotificationFeedbackType.Success).catch(() => {})
  },
  tap() {
    const tick =
      Platform.OS === 'android'
        ? feedback.performAndroidHapticsAsync(feedback.AndroidHaptics.Clock_Tick)
        : feedback.selectionAsync()
    void tick.catch(() => {})
  }
}
