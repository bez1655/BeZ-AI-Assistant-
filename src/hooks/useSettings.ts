import { resolveDesignTheme } from '@/theme/themes'
import type { DesignThemeId } from '@/types'
import { ThemeMode } from '@/types'

import { usePreference } from './usePreference'

export function useSettings() {
  const [avatar, setAvatar] = usePreference('user.avatar')
  const [userName, setUserName] = usePreference('user.name')
  const [userId] = usePreference('user.id')
  const [theme, setTheme] = usePreference('ui.theme_mode')
  const [designTheme, setDesignThemeRaw] = usePreference('ui.design_theme')
  const [iconPack, setIconPack] = usePreference('ui.icon_pack')
  const [startScreen, setStartScreen] = usePreference('ui.start_screen')
  const [autoRouterEnabled, setAutoRouterEnabled] = usePreference('router.auto_enabled')
  const [preferFreeModels, setPreferFreeModels] = usePreference('router.prefer_free')
  const [allowPaidModels, setAllowPaidModels] = usePreference('router.allow_paid')
  const [dailyBudgetUsd, setDailyBudgetUsd] = usePreference('budget.daily_limit_usd')

  // При смене дизайнерской темы автоматически синхронизируем базовую светлую/тёмную полярность
  const setDesignTheme = async (themeId: DesignThemeId) => {
    const resolved = resolveDesignTheme(themeId)
    await setDesignThemeRaw(themeId)
    await setTheme(resolved.isDark ? ThemeMode.dark : ThemeMode.light)
  }

  return {
    avatar,
    userName,
    userId,
    theme,
    designTheme,
    iconPack,
    startScreen,
    autoRouterEnabled,
    preferFreeModels,
    allowPaidModels,
    dailyBudgetUsd,
    setAvatar,
    setUserName,
    setTheme,
    setDesignTheme,
    setIconPack,
    setStartScreen,
    setAutoRouterEnabled,
    setPreferFreeModels,
    setAllowPaidModels,
    setDailyBudgetUsd
  }
}
