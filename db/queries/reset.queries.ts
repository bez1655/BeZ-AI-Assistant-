import { loggerService } from '@/services/LoggerService'

import { db } from '..'
import {
  assistants,
  files,
  folders,
  mcp,
  messageBlocks,
  messages,
  preferenceTable,
  providers,
  topics,
  websearch_providers
} from '../schema'

const logger = loggerService.withContext('Reset Database')

/**
 * Очищает все таблицы базы данных, сохраняя их структуру
 */
export async function clearAllTables(): Promise<void> {
  try {
    logger.info('Starting to clear all database tables...')

    await db.transaction(async tx => {
      // Удаляем записи в порядке соблюдения внешних ключей
      // 1. Блоки сообщений
      await tx.delete(messageBlocks)
      logger.info('Cleared message_blocks table')

      // 2. Сообщения
      await tx.delete(messages)
      logger.info('Cleared messages table')

      // 3. Топики (чаты)
      await tx.delete(topics)
      logger.info('Cleared topics table')

      // 4. Папки категорий
      await tx.delete(folders)
      logger.info('Cleared folders table')

      // 5. Ассистенты
      await tx.delete(assistants)
      logger.info('Cleared assistants table')

      // 5. 删除其他独立的表
      await tx.delete(providers)
      logger.info('Cleared providers table')

      await tx.delete(websearch_providers)
      logger.info('Cleared websearch_providers table')

      await tx.delete(files)
      logger.info('Cleared files table')

      await tx.delete(preferenceTable)
      logger.info('Cleared preference table')

      await tx.delete(mcp)
      logger.info('Cleared mcp table')
    })

    logger.info('Successfully cleared all database tables')
  } catch (error) {
    logger.error('Error clearing database tables:', error)
    throw error
  }
}

export async function resetDatabase() {
  try {
    logger.info('Starting database reset to initial state...')
    await clearAllTables()
  } catch (error) {
    logger.error('Error clearing database tables:', error)
    throw error
  }
}
