import { isFreeModel } from '@/config/models/free'
import type { Model, Provider } from '@/types/assistant'
import type { RoutingMeta } from '@/types/message'

export type RouterTaskType = RoutingMeta['taskType']
export type RouterComplexity = RoutingMeta['complexity']

export interface AutoRouteClassification {
  taskType: RouterTaskType
  taskLabel: string
  complexity: RouterComplexity
  reason: string
}

export interface AutoRouteOptions {
  prompt: string
  hasImages?: boolean
  hasFiles?: boolean
  providers: Provider[]
  fallbackModel?: Model
  preferFree: boolean
  allowPaid: boolean
  isBudgetExceeded?: boolean
}

const TASK_LABELS: Record<RouterTaskType, string> = {
  coding: 'Программирование',
  math: 'Математика',
  creative: 'Творчество',
  science: 'Наука и анализ',
  vision: 'Анализ изображений',
  general: 'Общение'
}

const CYR_BOUNDARY = '(?:^|[^a-zA-Zа-яА-ЯёЁ0-9_])'

function buildWordPattern(keywords: string[]): RegExp {
  return new RegExp(`${CYR_BOUNDARY}(${keywords.join('|')})`, 'i')
}

const CODING_PATTERNS = [
  /```/,
  buildWordPattern([
    'function',
    'const',
    'let',
    'var',
    'class',
    'import',
    'export',
    'async',
    'await',
    'def',
    'return',
    'SELECT',
    'INSERT',
    'UPDATE'
  ]),
  buildWordPattern([
    'код',
    'программ',
    'скрипт',
    'ошибк',
    'баг',
    'рефактор',
    'типизац',
    'api',
    'json',
    'sql',
    'python',
    'typescript',
    'javascript',
    'kotlin',
    'react',
    'expo',
    'docker',
    'nginx',
    'git'
  ])
]

const MATH_PATTERNS = [
  /[=+\-*/^∫∑√π]{2,}|\\frac|\\sum|\\int|\d+[a-zA-Z]\^\d+|\d+\s*[+\-*/=]\s*\d+/,
  buildWordPattern([
    'вычисли',
    'реши',
    'уравнени',
    'интеграл',
    'производн',
    'матриц',
    'вероятност',
    'теорем',
    'формул',
    'процент',
    'логарифм',
    'calculate',
    'solve',
    'equation',
    'matrix'
  ])
]

const CREATIVE_PATTERNS = [
  buildWordPattern([
    'напиши',
    'придумай',
    'сочини',
    'рассказ',
    'стих',
    'слоган',
    'сценари',
    'пост',
    'реклам',
    'письмо',
    'идеи',
    'креатив',
    'метафор',
    'story',
    'poem',
    'essay',
    'brainstorm'
  ])
]

const SCIENCE_PATTERNS = [
  buildWordPattern([
    'объясни',
    'исследован',
    'физик',
    'хими',
    'биолог',
    'квантов',
    'архитектур',
    'сравни',
    'проанализируй',
    'стратег',
    'гипотез',
    'доказательств',
    'explain',
    'analyze',
    'compare',
    'research'
  ])
]

/** Приоритетные фрагменты ID моделей по типу задачи */
const MODEL_PREFERENCES: Record<RouterTaskType, string[]> = {
  coding: ['deepseek', 'coder', 'claude', 'gpt-4.1', 'qwen', 'llama'],
  math: ['reasoner', 'r1', 'o3', 'o4', 'qwen', 'deepseek', 'gemini-2.5-pro', 'claude'],
  creative: ['claude', 'gpt-4o', 'mixtral', 'mistral', 'gemini', 'llama'],
  science: ['gemini-2.5-pro', 'claude', 'deepseek', 'qwen', 'o3', 'gpt-4.1'],
  vision: ['gpt-4o', 'gemini', 'claude', 'qwen-vl', 'vision'],
  general: ['flash', 'mini', '8b', '7b', 'llama', 'qwen', 'glm']
}

/**
 * Локальная классификация запроса пользователя без дополнительных API вызовов.
 */
export function classifyPromptTask(
  prompt: string,
  hasImages = false,
  hasFiles = false
): AutoRouteClassification {
  const clean = prompt.trim()
  const length = clean.length

  let taskType: RouterTaskType = 'general'
  let reason = 'Короткий диалоговый запрос'

  if (hasImages) {
    taskType = 'vision'
    reason = 'Во вложении есть изображение'
  } else if (CODING_PATTERNS.some(pattern => pattern.test(clean))) {
    taskType = 'coding'
    reason = 'Обнаружены ключевые слова кода или технический контекст'
  } else if (MATH_PATTERNS.some(pattern => pattern.test(clean))) {
    taskType = 'math'
    reason = 'Обнаружены математические выражения или расчётная задача'
  } else if (CREATIVE_PATTERNS.some(pattern => pattern.test(clean))) {
    taskType = 'creative'
    reason = 'Запрос на генерацию текста, идей или творческую задачу'
  } else if (SCIENCE_PATTERNS.some(pattern => pattern.test(clean))) {
    taskType = 'science'
    reason = 'Аналитический или исследовательский запрос'
  } else if (hasFiles) {
    taskType = 'science'
    reason = 'Требуется анализ прикреплённого документа'
  }

  let complexity: RouterComplexity = 'SIMPLE'
  if (length > 550 || hasFiles || (clean.match(/```/g)?.length ?? 0) >= 2) {
    complexity = 'COMPLEX'
  } else if (length > 160 || taskType === 'coding' || taskType === 'math' || taskType === 'science') {
    complexity = 'MEDIUM'
  }

  return {
    taskType,
    taskLabel: TASK_LABELS[taskType],
    complexity,
    reason
  }
}

function getCandidateModels(providers: Provider[]): Model[] {
  const enabledProviders = providers.filter(provider => provider.enabled !== false)
  const candidates: Model[] = []

  for (const provider of enabledProviders) {
    // Провайдер без ключа пропускаем, кроме встроенного бесплатного cherryai
    const hasAccess = provider.id === 'cherryai' || Boolean(provider.apiKey?.trim())
    if (!hasAccess) continue

    for (const model of provider.models ?? []) {
      candidates.push(model)
    }
  }

  return candidates
}

function scoreModelForTask(model: Model, taskType: RouterTaskType, complexity: RouterComplexity): number {
  const hay = `${model.id} ${model.name} ${model.group}`.toLowerCase()
  const preferences = MODEL_PREFERENCES[taskType]
  let score = 0

  for (let i = 0; i < preferences.length; i++) {
    if (hay.includes(preferences[i])) {
      score += (preferences.length - i) * 10
      break
    }
  }

  if (complexity === 'COMPLEX' && (hay.includes('70b') || hay.includes('72b') || hay.includes('pro') || hay.includes('sonnet'))) {
    score += 18
  }
  if (complexity === 'SIMPLE' && (hay.includes('flash') || hay.includes('mini') || hay.includes('8b') || hay.includes('7b'))) {
    score += 15
  }

  return score
}

/**
 * Подбирает оптимальную модель локально и возвращает модель + метаданные маршрутизации.
 */
export function selectModelAutomatically(options: AutoRouteOptions): {
  model: Model | undefined
  routingMeta: RoutingMeta
} {
  const classification = classifyPromptTask(options.prompt, options.hasImages, options.hasFiles)
  const allCandidates = getCandidateModels(options.providers)

  const mustUseFree = !options.allowPaid || Boolean(options.isBudgetExceeded)
  const freeCandidates = allCandidates.filter(model => isFreeModel(model) || model.provider === 'cherryai')

  let pool: Model[] = []
  if (mustUseFree && freeCandidates.length > 0) {
    pool = freeCandidates
  } else if (options.preferFree && freeCandidates.length > 0) {
    pool = freeCandidates
  } else {
    pool = allCandidates
  }

  if (pool.length === 0) {
    pool = freeCandidates.length > 0 ? freeCandidates : allCandidates
  }

  const ranked = [...pool].sort(
    (a, b) =>
      scoreModelForTask(b, classification.taskType, classification.complexity) -
      scoreModelForTask(a, classification.taskType, classification.complexity)
  )

  const chosen = ranked[0] ?? options.fallbackModel
  const chosenFree = chosen ? isFreeModel(chosen) || chosen.provider === 'cherryai' : true

  const routingMeta: RoutingMeta = {
    mode: 'auto',
    taskType: classification.taskType,
    taskLabel: classification.taskLabel,
    complexity: classification.complexity,
    reason: options.isBudgetExceeded
      ? `${classification.reason} (активирован эконом-режим: лимит бюджета)`
      : classification.reason,
    selectedModelId: chosen?.id ?? 'default',
    selectedModelName: chosen?.name ?? 'Default Model',
    providerId: chosen?.provider ?? 'cherryai',
    isFreeModel: chosenFree,
    estimatedCostUsd: 0
  }

  return { model: chosen, routingMeta }
}
