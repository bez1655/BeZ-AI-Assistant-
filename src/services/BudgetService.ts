import { isFreeModel } from '@/config/models/free'
import type { Model, Usage } from '@/types/assistant'
import type { Message } from '@/types/message'

export interface BudgetSummary {
  dailyLimitUsd: number
  spentTodayUsd: number
  remainingUsd: number
  progressRatio: number
  status: 'ok' | 'warning' | 'exceeded'
}

/** Приблизительные ориентиры цены (USD за 1 млн токенов), если модель не содержит pricing */
const FALLBACK_PRICING_PER_MILLION: Record<string, { input: number; output: number }> = {
  'gpt-4o': { input: 2.5, output: 10 },
  'gpt-4o-mini': { input: 0.15, output: 0.6 },
  'gpt-4.1': { input: 2.0, output: 8.0 },
  o3: { input: 10.0, output: 40.0 },
  'o4-mini': { input: 1.1, output: 4.4 },
  claude: { input: 3.0, output: 15.0 },
  gemini: { input: 1.25, output: 5.0 },
  'gemini-2.5-flash': { input: 0.15, output: 0.6 },
  deepseek: { input: 0.27, output: 1.1 },
  qwen: { input: 0.2, output: 0.6 },
  mistral: { input: 0.25, output: 0.75 },
  mixtral: { input: 0.24, output: 0.72 },
  llama: { input: 0.15, output: 0.4 }
}

/**
 * Рассчитывает стоимость запроса по usage и характеристикам модели.
 * Для бесплатных моделей (`:free`, `free` в ID/имени) всегда возвращает 0.
 */
export function estimateMessageCostUsd(usage?: Usage, model?: Model): number {
  if (!usage) return 0
  if (typeof usage.cost === 'number' && Number.isFinite(usage.cost) && usage.cost >= 0) {
    return usage.cost
  }
  if (model && isFreeModel(model)) {
    return 0
  }

  const inputTokens = usage.prompt_tokens ?? 0
  const outputTokens = usage.completion_tokens ?? 0
  if (inputTokens === 0 && outputTokens === 0) return 0

  if (model?.pricing) {
    return (
      (inputTokens * model.pricing.input_per_million_tokens) / 1_000_000 +
      (outputTokens * model.pricing.output_per_million_tokens) / 1_000_000
    )
  }

  const keyText = `${model?.id ?? ''} ${model?.name ?? ''}`.toLowerCase()
  const matchedKey = Object.keys(FALLBACK_PRICING_PER_MILLION).find(key => keyText.includes(key))
  const rate = matchedKey ? FALLBACK_PRICING_PER_MILLION[matchedKey] : { input: 0.5, output: 1.5 }

  return (inputTokens * rate.input) / 1_000_000 + (outputTokens * rate.output) / 1_000_000
}

/** Проверяет, принадлежит ли временная метка текущему календарному дню */
export function isTimestampToday(timestamp: number, now = Date.now()): boolean {
  const date = new Date(timestamp)
  const current = new Date(now)
  return (
    date.getFullYear() === current.getFullYear() &&
    date.getMonth() === current.getMonth() &&
    date.getDate() === current.getDate()
  )
}

/** Вычисляет сводку по расходам и дневному бюджету */
export function calculateBudgetSummary(
  messages: Message[],
  dailyLimitUsd: number,
  now = Date.now()
): BudgetSummary {
  const safeLimit = Number.isFinite(dailyLimitUsd) && dailyLimitUsd > 0 ? dailyLimitUsd : 1.0
  const spentTodayUsd = messages.reduce((sum, message) => {
    if (!isTimestampToday(message.createdAt, now)) return sum
    const costFromMeta = message.routingMeta?.estimatedCostUsd
    const cost = typeof costFromMeta === 'number' && !message.usage ? costFromMeta : estimateMessageCostUsd(message.usage, message.model)
    return sum + cost
  }, 0)

  const remainingUsd = Math.max(0, safeLimit - spentTodayUsd)
  const progressRatio = Math.min(1, spentTodayUsd / safeLimit)

  let status: BudgetSummary['status'] = 'ok'
  if (spentTodayUsd >= safeLimit) {
    status = 'exceeded'
  } else if (progressRatio >= 0.8) {
    status = 'warning'
  }

  return {
    dailyLimitUsd: safeLimit,
    spentTodayUsd,
    remainingUsd,
    progressRatio,
    status
  }
}

/** Форматирует сумму в USD до 4 знаков после запятой (как на дизайн-макетах) */
export function formatUsd(amount: number): string {
  if (!Number.isFinite(amount) || amount < 0) return '0.0000'
  return amount.toFixed(4)
}
