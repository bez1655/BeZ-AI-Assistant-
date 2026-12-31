import { folderDatabase } from '@database'

import { getDefaultFolders } from '@/config/folders'
import { loggerService } from '@/services/LoggerService'
import type { Folder } from '@/types/assistant'
import { uuid } from '@/utils'

const logger = loggerService.withContext('FolderService')

type Listener = () => void

/**
 * Сервис управления папками и категориями чатов с локальным кешем и подпиской для React
 */
export class FolderService {
  private static instance: FolderService
  private cache: Folder[] = []
  private isLoaded = false
  private listeners = new Set<Listener>()

  private constructor() {}

  public static getInstance(): FolderService {
    if (!FolderService.instance) {
      FolderService.instance = new FolderService()
    }
    return FolderService.instance
  }

  public subscribe(listener: Listener): () => void {
    this.listeners.add(listener)
    return () => {
      this.listeners.delete(listener)
    }
  }

  private notify(): void {
    for (const listener of this.listeners) {
      listener()
    }
  }

  public getCachedFolders(): Folder[] {
    return this.cache
  }

  public async loadFolders(force = false): Promise<Folder[]> {
    if (this.isLoaded && !force) {
      return this.cache
    }

    try {
      let folders = await folderDatabase.getFolders()
      if (folders.length === 0) {
        const defaults = getDefaultFolders()
        await folderDatabase.upsertFolders(defaults)
        folders = defaults
      }
      this.cache = folders
      this.isLoaded = true
      this.notify()
      return this.cache
    } catch (error) {
      logger.error('Ошибка загрузки папок:', error as Error)
      return this.cache
    }
  }

  public async createFolder(params: { name: string; icon?: string; color?: string }): Promise<Folder> {
    const trimmed = params.name.trim()
    if (!trimmed) {
      throw new Error('Название папки не может быть пустым')
    }

    const now = Date.now()
    const nextSort = this.cache.reduce((max, folder) => Math.max(max, folder.sortOrder), 0) + 1
    const newFolder: Folder = {
      id: `folder-${uuid()}`,
      name: trimmed,
      icon: params.icon ?? 'folder',
      color: params.color ?? '#00F5D4',
      sortOrder: nextSort,
      isSystem: false,
      createdAt: now,
      updatedAt: now
    }

    await folderDatabase.upsertFolders(newFolder)
    this.cache = [...this.cache, newFolder]
    this.notify()
    return newFolder
  }

  public async updateFolder(folderId: string, updates: Partial<Pick<Folder, 'name' | 'icon' | 'color'>>): Promise<void> {
    const existing = this.cache.find(folder => folder.id === folderId)
    if (!existing) return

    const updated: Folder = {
      ...existing,
      ...updates,
      updatedAt: Date.now()
    }

    await folderDatabase.upsertFolders(updated)
    this.cache = this.cache.map(folder => (folder.id === folderId ? updated : folder))
    this.notify()
  }

  public async deleteFolder(folderId: string): Promise<void> {
    const existing = this.cache.find(folder => folder.id === folderId)
    if (!existing || existing.isSystem) return

    await folderDatabase.deleteFolderById(folderId)
    this.cache = this.cache.filter(folder => folder.id !== folderId)
    this.notify()
  }

  public clearCache(): void {
    this.cache = []
    this.isLoaded = false
    this.notify()
  }
}

export const folderService = FolderService.getInstance()
