import { resolveDesignTheme, resolveIconPack } from '@/theme/themes'
import { ThemeMode } from '@/types'

import { usePreference } from './usePreference'

export function useTheme() {
  const [designThemeId] = usePreference('ui.design_theme')
  const [iconPackId] = usePreference('ui.icon_pack')
  const [themeSetting] = usePreference('ui.theme_mode')

  const bezTheme = resolveDesignTheme(designThemeId)
  const iconPack = resolveIconPack(iconPackId)

  // Полярность синхронизирована с выбранной дизайнерской темой
  const isDark = bezTheme.isDark
  const activeTheme = bezTheme.polarity
  const settedTheme = isDark ? ThemeMode.dark : ThemeMode.light

  return {
    themeSetting,
    settedTheme,
    activeTheme,
    isDark,
    designThemeId: bezTheme.id,
    bezTheme,
    iconPackId: iconPack.id,
    iconPack
  }
}
