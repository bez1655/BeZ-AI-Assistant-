import { messageDatabase, topicDatabase } from '@database'

import { folderService } from '@/services/FolderService'
import { loggerService } from '@/services/LoggerService'
import type { Folder, Topic } from '@/types/assistant'
import type { Message } from '@/types/message'

import { type BudgetSummary, calculateBudgetSummary } from './BudgetService'

const logger = loggerService.withContext('StatsService')

export interface CategoryDistributionItem {
  id: string
  name: string
  color: string
  count: number
  ratio: number
}

export interface AppStatsSummary {
  totalChats: number
  totalMessages: number
  favoriteChats: number
  budget: BudgetSummary
  distribution: CategoryDistributionItem[]
}

/**
 * Вычисляет агрегированную статистику по готовым массивам данных (удобно для тестирования).
 */
export function computeStatsSummary(
  topics: Topic[],
  messages: Message[],
  folders: Folder[],
  dailyLimitUsd: number,
  now = Date.now()
): AppStatsSummary {
  const totalChats = topics.length
  const totalMessages = messages.length
  const favoriteChats = topics.filter(topic => topic.isFavorite).length
  const budget = calculateBudgetSummary(messages, dailyLimitUsd, now)

  const countsByFolder = new Map<string, number>()
  let uncategorizedCount = 0

  for (const topic of topics) {
    if (topic.folderId && folders.some(folder => folder.id === topic.folderId)) {
      countsByFolder.set(topic.folderId, (countsByFolder.get(topic.folderId) ?? 0) + 1)
    } else {
      uncategorizedCount += 1
    }
  }

  const distribution: CategoryDistributionItem[] = folders
    .map(folder => {
      const count = countsByFolder.get(folder.id) ?? 0
      return {
        id: folder.id,
        name: folder.name,
        color: folder.color,
        count,
        ratio: totalChats > 0 ? count / totalChats : 0
      }
    })
    .filter(item => item.count > 0)

  if (uncategorizedCount > 0 || distribution.length === 0) {
    distribution.push({
      id: 'uncategorized',
      name: 'Без категории',
      color: '#F59E0B',
      count: uncategorizedCount,
      ratio: totalChats > 0 ? uncategorizedCount / totalChats : 0
    })
  }

  distribution.sort((a, b) => b.count - a.count)

  return {
    totalChats,
    totalMessages,
    favoriteChats,
    budget,
    distribution
  }
}

/**
 * Загружает полную локальную статистику из SQLite БД.
 */
export async function loadAppStats(dailyLimitUsd: number): Promise<AppStatsSummary> {
  try {
    const [topics, messages, folders] = await Promise.all([
      topicDatabase.getTopics(),
      messageDatabase.getAllMessages(),
      folderService.loadFolders()
    ])
    return computeStatsSummary(topics, messages, folders, dailyLimitUsd)
  } catch (error) {
    logger.error('Ошибка расчёта статистики:', error as Error)
    return computeStatsSummary([], [], [], dailyLimitUsd)
  }
}
