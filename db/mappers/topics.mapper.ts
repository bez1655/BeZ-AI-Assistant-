import type { Topic } from '@/types/assistant'

/**
 * 将数据库记录转换为 Topic 类型。
 * @param dbRecord - 从数据库检索的记录。
 * @returns 一个 Topic 对象。
 */
export function transformDbToTopic(dbRecord: any): Topic {
  return {
    id: dbRecord.id,
    assistantId: dbRecord.assistant_id,
    name: dbRecord.name,
    createdAt: dbRecord.created_at,
    updatedAt: dbRecord.updated_at,
    // Преобразование числовых флагов SQLite (0 или 1) в булевы значения
    isLoading: !!dbRecord.isLoading,
    folderId: dbRecord.folder_id ?? null,
    isFavorite: !!dbRecord.is_favorite,
    category: dbRecord.category ?? null
  }
}

/**
 * Преобразует объект Topic в формат записи SQLite.
 * @param topic - Объект Topic.
 * @returns Запись для сохранения в базе данных.
 */
export function transformTopicToDb(topic: Topic): any {
  return {
    id: topic.id,
    assistant_id: topic.assistantId,
    name: topic.name,
    created_at: topic.createdAt,
    updated_at: topic.updatedAt,
    // Преобразование булевых значений в числовые (1 — true, 0 — false)
    isLoading: topic.isLoading ? 1 : 0,
    folder_id: topic.folderId ?? null,
    is_favorite: topic.isFavorite ? 1 : 0,
    category: topic.category ?? null
  }
}
