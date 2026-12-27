import React, { createContext, useContext, useMemo, useState } from 'react'
import { useColorScheme } from 'react-native'
import Storage from 'expo-sqlite/kv-store'
import { ThemeContext, type ThemeColors, type ThemeMode } from '@bsv/expo-wallet-toolbox/core/theme/ThemeContext'
import { assertThemeContrast } from '@bsv/expo-wallet-toolbox/core/theme/assertThemeContrast'
import { dark, light, Palette } from './theme'

// Match wallet overlays to the till's appearance, including a manual override.
// Toolbox accent is used as both fill and text, so reserve gold for paired CTA colours.
const alpha = (hex: string, a: number): string =>
  hex.length === 7
    ? hex +
      Math.round(a * 255)
        .toString(16)
        .padStart(2, '0')
    : hex

function coreColors(p: typeof light, dark: boolean): ThemeColors {
  const ink = p.ink
  return {
    accent: p.primary,
    accentSecondary: p.ink,

    background: p.card,
    backgroundSecondary: p.bg,
    backgroundTertiary: p.well,
    backgroundElevated: p.raised,

    chromeBackground: alpha(p.card, 0.94),
    chromeBackgroundBlur: alpha(p.card, 0.72),
    sheetBackground: alpha(p.popover, 0.97),

    textPrimary: p.ink,
    textSecondary: p.muted,
    textTertiary: alpha(ink, 0.45),
    textQuaternary: alpha(ink, 0.22),
    textOnAccent: p.inverse,

    separator: p.edge,
    separatorOpaque: p.input,

    fill: alpha(ink, 0.09),
    fillSecondary: alpha(ink, 0.07),
    fillTertiary: alpha(ink, 0.05),

    success: p.green,
    error: p.red,
    warning: p.warning,
    info: p.ink,

    canvasTop: p.surface,
    canvasBase: p.bg,
    surfaceRaised: p.raised,
    surfaceRaisedBorder: p.edge,
    surfaceRaisedPressed: p.well,
    surfaceSunken: p.well,
    surfaceSunkenBorder: 'transparent',
    surfaceRowExpanded: p.raised,
    hairline: alpha(ink, 0.06),
    successStrong: p.green,
    successAmount: p.green,
    sheetTop: p.popover,
    sheetBase: p.card,
    scrim: dark ? 'rgba(0, 0, 0, 0.62)' : 'rgba(38, 38, 40, 0.38)',

    permissionProtocol: p.chartGreen,
    permissionBasket: p.chartGreen,
    permissionIdentity: p.purple,
    permissionSpending: p.gold,

    primary: p.primary,
    secondary: p.well,
    paperBackground: p.bg,
    buttonBackground: p.gold,
    buttonText: p.onGold,
    buttonBackgroundDisabled: alpha(ink, 0.12),
    buttonTextDisabled: alpha(ink, 0.26),
    inputBackground: p.raised,
    inputBorder: p.input,
    inputText: p.ink,
    protocolApproval: p.chartGreen,
    basketApproval: p.chartGreen,
    identityApproval: p.purple,
    renewalApproval: p.gold,

    gold: p.gold
  }
}

const Appearance = createContext<{ theme: string; setTheme: (theme: string) => void }>({
  theme: 'System',
  setTheme: () => {}
})
export const useAppearance = () => useContext(Appearance)

export function TillAppearance({ children }: { children: React.ReactNode }) {
  const [theme, set] = useState(() => Storage.getItemSync('appearance') || 'System')
  const system = useColorScheme()
  const isDark = theme === 'Dark' || (theme === 'System' && system === 'dark')
  const palette = isDark ? dark : light
  const preference = useMemo(
    () => ({
      theme,
      setTheme(value: string) {
        Storage.setItemSync('appearance', value)
        set(value)
      }
    }),
    [theme]
  )
  const value = useMemo(() => {
    const colors = coreColors(palette, isDark)
    assertThemeContrast(colors, isDark ? 'dark' : 'light')
    return {
      isDark,
      colors,
      mode: theme.toLowerCase() as ThemeMode,
      setThemeMode: (mode: ThemeMode) => preference.setTheme(mode[0].toUpperCase() + mode.slice(1))
    }
  }, [theme, preference, isDark, palette])
  return (
    <Appearance.Provider value={preference}>
      <Palette.Provider value={palette}>
        <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
      </Palette.Provider>
    </Appearance.Provider>
  )
}
