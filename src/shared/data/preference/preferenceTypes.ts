import type { DesignThemeId, IconPackId, StartScreenMode, ThemeMode } from '@/types'

export type PreferenceDefaultScopeType = PreferenceSchemas['default']
export type PreferenceKeyType = keyof PreferenceDefaultScopeType

export type PreferenceUpdateOptions = {
  optimistic: boolean
}

/**
 * Схема типизированных пользовательских настроек в SQLite
 */
export interface PreferenceSchemas {
  default: {
    // Настройки пользователя
    'user.avatar': string
    'user.name': string
    'user.id': string

    // Настройки интерфейса и тем BeZ AI Assistant
    'ui.theme_mode': ThemeMode
    'ui.design_theme': DesignThemeId
    'ui.icon_pack': IconPackId
    'ui.start_screen': StartScreenMode

    // Состояние активного чата
    'topic.current_id': string

    // Настройки веб-поиска
    'websearch.search_with_time': boolean
    'websearch.max_results': number
    'websearch.override_search_service': boolean
    'websearch.content_limit': number | undefined

    // Настройки чата
    'chat.auto_scroll': boolean

    // Локальный Auto-Router моделей и контроль бюджета
    'router.auto_enabled': boolean
    'router.prefer_free': boolean
    'router.allow_paid': boolean
    'budget.daily_limit_usd': number

    // Служебные настройки приложения
    'app.initialization_version': number
    'app.dismissed_update_version': string
    'app.developer_mode': boolean
  }
}
