import { BEZ_ICON_PACK_LIST, BEZ_THEME_LIST } from '@/theme/themes'
import { ThemeMode } from '@/types'

export const themeOptions = [
  { value: ThemeMode.light, label: 'settings.general.theme.light' },
  { value: ThemeMode.dark, label: 'settings.general.theme.dark' },
  { value: ThemeMode.system, label: 'settings.general.theme.auto' }
]

export const designThemeOptions = BEZ_THEME_LIST.map(theme => ({
  value: theme.id,
  label: theme.labelKey,
  isDark: theme.isDark,
  previewColors: theme.previewColors
}))

export const iconPackOptions = BEZ_ICON_PACK_LIST.map(pack => ({
  value: pack.id,
  label: pack.labelKey,
  description: pack.description,
  previewAccent: pack.previewAccent
}))
