// The shared toolbox's own screens, in this app's colours.
//
// The core's screens (the debugging log, Trust, Troubleshoot,
// Vault) and its overlays (PermissionSheet, AlertHost, ToastHost, the vault
// ceremony) read every colour from the toolbox's ThemeContext. They are not
// restyled file by file: their logic is the shared core's — the trust
// provider's bounded manifest fetch, the wallet-repair ports, the YubiKey
// ceremonies — and an app-local copy of any of it would stop receiving the
// core's fixes. Instead this maps the prototype's palette (src/theme/tokens.ts)
// onto the core's token names, so one provider recolours all of them at once.
//
// What the mapping has to respect: the core uses `accent` as a fill *and* as a
// text colour, and some of its filled buttons take `background` as their label
// colour rather than `textOnAccent`. Gold on paper fails as text, so `accent`
// becomes the prototype's ink (its `primary`, the shadcn-style dark button) and
// gold is kept for `buttonBackground` — the core's AlertCard, ErrorBoundary and
// NearbyFlow CTAs, which is exactly where the prototype puts gold.
import React, { useEffect, useMemo } from 'react'
// Deep paths: the package root re-exports only ThemeProvider and useTheme,
// not the context itself or the contrast guard.
import { ThemeContext, type ThemeColors } from '@bsv/expo-wallet-toolbox/core/theme/ThemeContext'
import { assertThemeContrast } from '@bsv/expo-wallet-toolbox/core/theme/assertThemeContrast'
import { useIsDark, usePalette } from './index'
import type { Palette } from './tokens'

/** `#rrggbb` at an opacity, as the 8-digit hex React Native accepts. */
const alpha = (hex: string, a: number): string =>
  hex.length === 7 ? hex + Math.round(a * 255).toString(16).padStart(2, '0') : hex

function coreColors(p: Palette, dark: boolean): ThemeColors {
  const ink = p.foreground
  return {
    // Accent: the prototype's ink, which is what the core's black/white accent
    // is for — a fill that `textOnAccent` and `background` both read against.
    accent: p.primary,
    accentSecondary: p.foreground,

    // The core's `background` is its card colour and `backgroundSecondary` the
    // canvas under it, so they map to card and the prototype's paper/night.
    background: p.card,
    backgroundSecondary: p.background,
    backgroundTertiary: p.secondary,
    backgroundElevated: p.surfaceRaised,

    chromeBackground: alpha(p.card, 0.94),
    chromeBackgroundBlur: alpha(p.card, 0.72),
    sheetBackground: alpha(p.popover, 0.97),

    textPrimary: p.foreground,
    textSecondary: p.mutedForeground,
    textTertiary: alpha(ink, 0.45),
    textQuaternary: alpha(ink, 0.22),
    textOnAccent: p.primaryForeground,

    separator: p.border,
    separatorOpaque: p.input,

    fill: alpha(ink, 0.09),
    fillSecondary: alpha(ink, 0.07),
    fillTertiary: alpha(ink, 0.05),

    success: p.positive,
    error: p.destructive,
    warning: p.warning,
    // This app has no "info" hue. Its own info toast draws its glyph in the
    // popover's ink (src/ui/Toast.tsx) and a pending transaction is muted, not
    // tinted (src/activity/TxRow.tsx) — so the core's info glyphs and its
    // "Reconnect"/"Send now" action text read as ink too, rather than the
    // chart purple, which belongs to charts.
    info: p.foreground,

    // Money surfaces: the prototype's own surface ramp, canvas under cards.
    canvasTop: p.surface,
    canvasBase: p.background,
    surfaceRaised: p.surfaceRaised,
    surfaceRaisedBorder: p.border,
    surfaceRaisedPressed: p.secondary,
    // The well a row's glyph sits in — the core's ListRow, PayCellRow,
    // ActivityRow and PermissionSheet all use it for exactly that, which is
    // what Settings' own tiles are (src/settings/Rows.tsx's Tile). Same
    // colour, and no border, so a core row's tile matches a Settings row's.
    surfaceSunken: p.secondary,
    surfaceSunkenBorder: 'transparent',
    surfaceRowExpanded: p.surfaceRaised,
    hairline: alpha(ink, 0.06),
    successStrong: p.positive,
    successAmount: p.positive,
    sheetTop: p.popover,
    sheetBase: p.card,
    scrim: dark ? 'rgba(0, 0, 0, 0.62)' : 'rgba(38, 38, 40, 0.38)',

    // Permission approval: the prototype's chart colours, and gold for
    // spending, which is the one the prototype would make gold.
    permissionProtocol: p.chart3,
    permissionBasket: p.chart3,
    permissionIdentity: p.chart4,
    permissionSpending: p.gold,

    // Legacy aliases the core still reads.
    primary: p.primary,
    secondary: p.secondary,
    paperBackground: p.background,
    // Gold lands here: the core's filled CTAs (AlertCard, ErrorBoundary,
    // NearbyFlow, the payment-success overlay) take these two together.
    buttonBackground: p.gold,
    buttonText: p.goldForeground,
    buttonBackgroundDisabled: alpha(ink, 0.12),
    buttonTextDisabled: alpha(ink, 0.26),
    inputBackground: p.surfaceRaised,
    inputBorder: p.input,
    inputText: p.foreground,
    protocolApproval: p.chart3,
    basketApproval: p.chart3,
    identityApproval: p.chart4,
    renewalApproval: p.gold,

    gold: p.gold
  }
}

/**
 * Replaces the toolbox's own ThemeProvider in app/_layout.tsx. Same contract —
 * it follows the device appearance, which Settings → Dark mode sets — so
 * `useTheme()` keeps working everywhere in the core, with this app's colours.
 */
export function BrandCoreTheme({ children }: { children: React.ReactNode }) {
  const palette = usePalette()
  const isDark = useIsDark()
  const colors = useMemo(() => coreColors(palette, isDark), [palette, isDark])
  // The core's own dev-only guard: it warns if a mapping leaves a foreground
  // and its background at the same brightness.
  useEffect(() => {
    assertThemeContrast(colors, isDark ? 'dark' : 'light')
  }, [colors, isDark])
  const value = useMemo(
    () => ({ mode: 'system' as const, setThemeMode: () => {}, colors, isDark }),
    [colors, isDark]
  )
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}
