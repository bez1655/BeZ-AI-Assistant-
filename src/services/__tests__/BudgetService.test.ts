import { calculateBudgetSummary, estimateMessageCostUsd, formatUsd } from '@/services/BudgetService'
import { AssistantMessageStatus, type Message } from '@/types/message'

const NOW = new Date('2026-12-31T10:00:00Z').getTime()
const YESTERDAY = new Date('2026-12-30T10:00:00Z').getTime()

function createMsg(overrides: Partial<Message>): Message {
  return {
    id: 'm1',
    role: 'assistant',
    assistantId: 'default',
    topicId: 't1',
    createdAt: NOW,
    status: AssistantMessageStatus.SUCCESS,
    blocks: [],
    ...overrides
  }
}

describe('BudgetService', () => {
  it('возвращает 0 для бесплатных моделей', () => {
    const cost = estimateMessageCostUsd(
      { prompt_tokens: 1000, completion_tokens: 500, total_tokens: 1500 },
      { id: 'qwen/qwen-2.5:free', name: 'Qwen Free', provider: 'openrouter', group: 'Qwen' }
    )
    expect(cost).toBe(0)
  })

  it('использует явное поле usage.cost при наличии', () => {
    const cost = estimateMessageCostUsd(
      { prompt_tokens: 100, completion_tokens: 50, total_tokens: 150, cost: 0.0123 },
      { id: 'openai/gpt-4o', name: 'GPT-4o', provider: 'openrouter', group: 'OpenAI' }
    )
    expect(cost).toBeCloseTo(0.0123, 6)
  })

  it('учитывает только сообщения за текущий день и определяет статус превышения бюджета', () => {
    const messages = [
      createMsg({ id: 'm-old', createdAt: YESTERDAY, usage: { prompt_tokens: 1000, completion_tokens: 1000, total_tokens: 2000, cost: 5 } }),
      createMsg({ id: 'm-today', createdAt: NOW, usage: { prompt_tokens: 1000, completion_tokens: 500, total_tokens: 1500, cost: 0.85 } })
    ]

    const warnSummary = calculateBudgetSummary(messages, 1.0, NOW)
    expect(warnSummary.spentTodayUsd).toBeCloseTo(0.85, 4)
    expect(warnSummary.status).toBe('warning')
    expect(formatUsd(warnSummary.remainingUsd)).toBe('0.1500')

    const exceededSummary = calculateBudgetSummary(messages, 0.5, NOW)
    expect(exceededSummary.status).toBe('exceeded')
    expect(exceededSummary.remainingUsd).toBe(0)
  })
})
