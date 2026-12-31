/**
 * Схема настроек и значения по умолчанию для BeZ AI Assistant
 */

import { ThemeMode } from '@/types'

import type { PreferenceSchemas } from './preferenceTypes'

/**
 * Значения по умолчанию для первичного заполнения БД и fallback
 */
export const DefaultPreferences: PreferenceSchemas = {
  default: {
    // === Пользователь ===
    'user.avatar': '',
    'user.name': 'BeZ AI Assistant',
    'user.id': 'uuid()',

    // === Интерфейс и темы ===
    'ui.theme_mode': ThemeMode.dark,
    'ui.design_theme': 'cyber-neon',
    'ui.icon_pack': 'neon',
    'ui.start_screen': 'hub',

    // === Состояние чата ===
    'topic.current_id': '',

    // === Веб-поиск ===
    'websearch.search_with_time': true,
    'websearch.max_results': 5,
    'websearch.override_search_service': true,
    'websearch.content_limit': 2000,

    // === Чат ===
    'chat.auto_scroll': true,

    // === Auto-Router моделей и бюджет ===
    'router.auto_enabled': true,
    'router.prefer_free': true,
    'router.allow_paid': false,
    'budget.daily_limit_usd': 1.0,

    // === Состояние приложения ===
    'app.initialization_version': 0,
    'app.dismissed_update_version': '',
    'app.developer_mode': false
  }
}

/**
 * Человекочитаемые описания параметров
 */
export const PreferenceDescriptions: Record<keyof PreferenceSchemas['default'], string> = {
  'user.avatar': 'Путь или URL аватара пользователя',
  'user.name': 'Отображаемое имя пользователя',
  'user.id': 'Уникальный идентификатор пользователя (UUID)',
  'ui.theme_mode': 'Полярность темы (light/dark/system)',
  'ui.design_theme': 'Дизайнерская тема BeZ AI Assistant (cyber-neon/bio-light/art-deco/dark-metal)',
  'ui.icon_pack': 'Стиль оформления иконок (neon/crystal/morf)',
  'ui.start_screen': 'Стартовый экран после входа (hub/chat)',
  'topic.current_id': 'ID текущего открытого чата',
  'websearch.search_with_time': 'Добавлять текущую дату в поисковые запросы',
  'websearch.max_results': 'Максимальное количество результатов поиска (1-20)',
  'websearch.override_search_service': 'Переопределить сервис веб-поиска по умолчанию',
  'websearch.content_limit': 'Лимит длины контента результатов поиска (символы)',
  'chat.auto_scroll': 'Автопрокрутка вниз при потоковой генерации ответа',
  'router.auto_enabled': 'Автоматический локальный подбор модели под тип задачи',
  'router.prefer_free': 'Отдавать приоритет бесплатным моделям (FREE)',
  'router.allow_paid': 'Разрешать платные модели при автоподборе или превышении',
  'budget.daily_limit_usd': 'Дневной лимит расходов на ИИ в USD',
  'app.initialization_version': 'Текущая версия миграции начальных данных',
  'app.dismissed_update_version': 'Версия обновления, скрытая пользователем',
  'app.developer_mode': 'Режим разработчика с дополнительными инструментами'
}
