/**
 * Декларативный реестр расширяемых возможностей BeZ AI Assistant.
 * Новые модули, команды и расширения подключаются в этом реестре без ломки ядра Cherry Studio.
 */

export interface QuickSlashCommand {
  id: string
  command: string
  label: string
  description: string
  template: string
  category: 'coding' | 'analysis' | 'creative' | 'general'
}

export interface FeatureExtensionItem {
  id: string
  titleKey: string
  description: string
  route: string
  accentColor: string
  enabled: boolean
}

/** Встроенные быстрые слэш-шаблоны промптов для поля ввода */
export const QUICK_SLASH_COMMANDS: QuickSlashCommand[] = [
  {
    id: 'cmd-summary',
    command: '/summary',
    label: 'Кратко',
    description: 'Сделать сжатое резюме по пунктам',
    template: 'Сделай краткое структурированное резюме следующего текста по пунктам:\n\n',
    category: 'analysis'
  },
  {
    id: 'cmd-code',
    command: '/code',
    label: 'Код',
    description: 'Написать чистый типизированный код',
    template: 'Напиши чистую типизированную реализацию с комментариями на русском языке:\n\n',
    category: 'coding'
  },
  {
    id: 'cmd-debug',
    command: '/debug',
    label: 'Отладка',
    description: 'Найти причину ошибки и предложить патч',
    template: 'Найди первопричину ошибки, объясни её простым языком и дай минимальный патч:\n\n',
    category: 'coding'
  },
  {
    id: 'cmd-explain',
    command: '/explain',
    label: 'Объяснить',
    description: 'Разобрать тему простым языком',
    template: 'Объясни понятным языком с конкретным примером:\n\n',
    category: 'analysis'
  },
  {
    id: 'cmd-plan',
    command: '/plan',
    label: 'План',
    description: 'Разбить задачу на пошаговый план',
    template: 'Составь пошаговый план действий с оценкой рисков для задачи:\n\n',
    category: 'general'
  },
  {
    id: 'cmd-translate',
    command: '/tr',
    label: 'Перевод',
    description: 'Перевести текст с сохранением смысла',
    template: 'Выполни точный и естественный перевод на русский язык:\n\n',
    category: 'general'
  },
  {
    id: 'cmd-ideas',
    command: '/ideas',
    label: 'Идеи',
    description: 'Сгенерировать 5 нестандартных идей',
    template: 'Предложи 5 сильных и практичных идей с кратким плюсом и минусом для каждой:\n\n',
    category: 'creative'
  }
]

const customSlashCommands: QuickSlashCommand[] = []
const customExtensions: FeatureExtensionItem[] = []

/** Регистрирует пользовательскую слэш-команду во время выполнения */
export function registerSlashCommand(command: QuickSlashCommand): void {
  const idx = customSlashCommands.findIndex(item => item.id === command.id)
  if (idx >= 0) {
    customSlashCommands[idx] = command
  } else {
    customSlashCommands.push(command)
  }
}

/** Возвращает все доступные слэш-команды */
export function getSlashCommands(): QuickSlashCommand[] {
  return [...QUICK_SLASH_COMMANDS, ...customSlashCommands]
}

/** Фильтрует слэш-команды по введённому префиксу (например `/c`) */
export function filterSlashCommands(query: string): QuickSlashCommand[] {
  const normalized = query.trim().toLowerCase()
  if (!normalized.startsWith('/')) return []
  return getSlashCommands().filter(
    item => item.command.toLowerCase().startsWith(normalized) || item.label.toLowerCase().includes(normalized.slice(1))
  )
}

/** Регистрирует новый модуль-расширение BeZ AI Assistant */
export function registerFeatureExtension(extension: FeatureExtensionItem): void {
  const idx = customExtensions.findIndex(item => item.id === extension.id)
  if (idx >= 0) {
    customExtensions[idx] = extension
  } else {
    customExtensions.push(extension)
  }
}

/** Возвращает список активных модулей-расширений */
export function getFeatureExtensions(): FeatureExtensionItem[] {
  return customExtensions.filter(item => item.enabled)
}
