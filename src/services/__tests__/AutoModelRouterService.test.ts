import { classifyPromptTask, selectModelAutomatically } from '@/services/AutoModelRouterService'
import type { Provider } from '@/types/assistant'

const mockProviders: Provider[] = [
  {
    id: 'openrouter',
    type: 'openai',
    name: 'OpenRouter',
    apiKey: 'sk-test',
    apiHost: 'https://openrouter.ai/api/v1',
    enabled: true,
    models: [
      { id: 'deepseek/deepseek-coder:free', name: 'DeepSeek Coder Free', provider: 'openrouter', group: 'DeepSeek' },
      { id: 'qwen/qwen-2.5-72b-instruct:free', name: 'Qwen 2.5 72B Free', provider: 'openrouter', group: 'Qwen' },
      { id: 'anthropic/claude-sonnet-4', name: 'Claude Sonnet 4', provider: 'openrouter', group: 'Anthropic' },
      { id: 'openai/gpt-4o', name: 'GPT-4o', provider: 'openrouter', group: 'OpenAI' }
    ]
  },
  {
    id: 'disabled-provider',
    type: 'openai',
    name: 'Disabled',
    apiKey: 'sk-hidden',
    apiHost: 'https://example.com',
    enabled: false,
    models: [{ id: 'gpt-4o-mini', name: 'GPT-4o Mini', provider: 'disabled-provider', group: 'OpenAI' }]
  }
]

describe('AutoModelRouterService', () => {
  it('классифицирует задачи программирования, математики, творчества и изображений', () => {
    expect(classifyPromptTask('Исправь ошибку в функции TypeScript ```const a = 1```').taskType).toBe('coding')
    expect(classifyPromptTask('Реши квадратное уравнение 2x^2 + 5x - 3 = 0').taskType).toBe('math')
    expect(classifyPromptTask('Придумай рассказ о космосе').taskType).toBe('creative')
    expect(classifyPromptTask('Что здесь?', true).taskType).toBe('vision')
    expect(classifyPromptTask('Привет!').taskType).toBe('general')
  })

  it('выбирает бесплатную модель при allowPaid=false', () => {
    const { model, routingMeta } = selectModelAutomatically({
      prompt: 'Напиши скрипт парсинга JSON на Python',
      providers: mockProviders,
      preferFree: true,
      allowPaid: false
    })

    expect(model?.id).toBe('deepseek/deepseek-coder:free')
    expect(routingMeta.isFreeModel).toBe(true)
    expect(routingMeta.mode).toBe('auto')
  })

  it('разрешает платную модель если allowPaid=true и preferFree=false', () => {
    const { model } = selectModelAutomatically({
      prompt: 'Напиши короткий стих про море',
      providers: mockProviders,
      preferFree: false,
      allowPaid: true
    })

    expect(model?.id).toBe('anthropic/claude-sonnet-4')
  })

  it('переходит на бесплатную модель при превышении дневного бюджета', () => {
    const { model, routingMeta } = selectModelAutomatically({
      prompt: 'Напиши стих',
      providers: mockProviders,
      preferFree: false,
      allowPaid: true,
      isBudgetExceeded: true
    })

    expect(model?.id.endsWith(':free')).toBe(true)
    expect(routingMeta.reason).toContain('эконом-режим')
  })
})
