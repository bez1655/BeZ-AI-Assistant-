import type { Folder } from '@/types/assistant'

/**
 * Системные папки по умолчанию для категоризации чатов
 */
export const DEFAULT_FOLDER_IDS = {
  WORK: 'folder-work',
  SCIENCE: 'folder-science',
  PERSONAL: 'folder-personal'
} as const

export function getDefaultFolders(): Folder[] {
  const now = Date.now()
  return [
    {
      id: DEFAULT_FOLDER_IDS.WORK,
      name: 'Работа',
      icon: 'briefcase',
      color: '#00F5D4',
      sortOrder: 1,
      isSystem: true,
      createdAt: now,
      updatedAt: now
    },
    {
      id: DEFAULT_FOLDER_IDS.SCIENCE,
      name: 'Наука',
      icon: 'microscope',
      color: '#38BDF8',
      sortOrder: 2,
      isSystem: true,
      createdAt: now,
      updatedAt: now
    },
    {
      id: DEFAULT_FOLDER_IDS.PERSONAL,
      name: 'Личное',
      icon: 'message-circle',
      color: '#D946EF',
      sortOrder: 3,
      isSystem: true,
      createdAt: now,
      updatedAt: now
    }
  ]
}
