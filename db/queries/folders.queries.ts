import { asc, eq } from 'drizzle-orm'

import { loggerService } from '@/services/LoggerService'
import type { Folder } from '@/types/assistant'

import { db } from '..'
import { transformDbToFolder, transformFolderToDb } from '../mappers'
import { folders } from '../schema'

const logger = loggerService.withContext('DataBase Folders')

/**
 * Создаёт или обновляет одну или несколько папок в транзакции
 */
export async function upsertFolders(foldersToUpsert: Folder | Folder[]): Promise<Folder[]> {
  const folderArray = Array.isArray(foldersToUpsert) ? foldersToUpsert : [foldersToUpsert]
  if (folderArray.length === 0) return []

  try {
    const dbRecords = folderArray.map(transformFolderToDb)

    const results = await db.transaction(async tx => {
      const promises = dbRecords.map(record =>
        tx
          .insert(folders)
          .values(record)
          .onConflictDoUpdate({
            target: folders.id,
            set: {
              name: record.name,
              icon: record.icon,
              color: record.color,
              sort_order: record.sort_order,
              is_system: record.is_system,
              updated_at: record.updated_at
            }
          })
          .returning()
      )

      const settled = await Promise.all(promises)
      return settled.flat()
    })

    return results.map(transformDbToFolder)
  } catch (error) {
    logger.error('Ошибка сохранения папок:', error)
    throw error
  }
}

/**
 * Возвращает список всех папок, отсортированных по sort_order и дате создания
 */
export async function getFolders(): Promise<Folder[]> {
  try {
    const results = await db.select().from(folders).orderBy(asc(folders.sort_order), asc(folders.created_at))
    return results.map(transformDbToFolder)
  } catch (error) {
    logger.error('Ошибка получения папок:', error)
    throw error
  }
}

/**
 * Получает папку по её идентификатору
 */
export async function getFolderById(folderId: string): Promise<Folder | undefined> {
  try {
    const results = await db.select().from(folders).where(eq(folders.id, folderId)).limit(1)
    if (results.length === 0) return undefined
    return transformDbToFolder(results[0])
  } catch (error) {
    logger.error(`Ошибка получения папки ${folderId}:`, error)
    throw error
  }
}

/**
 * Удаляет папку по идентификатору (связанные топики автоматически получают folder_id = null)
 */
export async function deleteFolderById(folderId: string): Promise<void> {
  try {
    await db.delete(folders).where(eq(folders.id, folderId))
  } catch (error) {
    logger.error(`Ошибка удаления папки ${folderId}:`, error)
    throw error
  }
}
