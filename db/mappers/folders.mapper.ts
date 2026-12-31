import type { Folder } from '@/types/assistant'

/**
 * Преобразует запись БД в объект Folder
 */
export function transformDbToFolder(dbRecord: any): Folder {
  return {
    id: dbRecord.id,
    name: dbRecord.name,
    icon: dbRecord.icon ?? 'folder',
    color: dbRecord.color ?? '#00F5D4',
    sortOrder: dbRecord.sort_order ?? 0,
    isSystem: !!dbRecord.is_system,
    createdAt: dbRecord.created_at,
    updatedAt: dbRecord.updated_at
  }
}

/**
 * Преобразует объект Folder в формат записи SQLite
 */
export function transformFolderToDb(folder: Folder): any {
  return {
    id: folder.id,
    name: folder.name,
    icon: folder.icon,
    color: folder.color,
    sort_order: folder.sortOrder ?? 0,
    is_system: folder.isSystem ? 1 : 0,
    created_at: folder.createdAt,
    updated_at: folder.updatedAt
  }
}
