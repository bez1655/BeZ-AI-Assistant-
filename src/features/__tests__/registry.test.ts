import {
  filterSlashCommands,
  getFeatureExtensions,
  getSlashCommands,
  registerFeatureExtension,
  registerSlashCommand
} from '@/features/registry'

describe('FeatureRegistry', () => {
  it('фильтрует встроенные слэш-команды по префиксу', () => {
    expect(getSlashCommands().length).toBeGreaterThanOrEqual(5)
    expect(filterSlashCommands('/co').some(cmd => cmd.command === '/code')).toBe(true)
    expect(filterSlashCommands('обычный текст')).toHaveLength(0)
  })

  it('регистрирует новые слэш-команды и расширения без дублирования id', () => {
    registerSlashCommand({
      id: 'custom-test',
      command: '/audit',
      label: 'Аудит',
      description: 'Тестовая команда',
      template: 'Проведи аудит:',
      category: 'analysis'
    })
    expect(filterSlashCommands('/aud')).toHaveLength(1)

    registerFeatureExtension({
      id: 'ext-demo',
      titleKey: 'demo.title',
      description: 'Демо модуль',
      route: 'StatsScreen',
      accentColor: '#00F5D4',
      enabled: true
    })
    expect(getFeatureExtensions().some(item => item.id === 'ext-demo')).toBe(true)
  })
})
