import { useEffect, useState, useSyncExternalStore } from 'react'

import { folderService } from '@/services/FolderService'
import { loggerService } from '@/services/LoggerService'

const logger = loggerService.withContext('useFolders')

const EMPTY_SERVER_SNAPSHOT: ReturnType<typeof folderService.getCachedFolders> = []

function subscribe(callback: () => void) {
  return folderService.subscribe(callback)
}

function getSnapshot() {
  return folderService.getCachedFolders()
}

function getServerSnapshot() {
  return EMPTY_SERVER_SNAPSHOT
}

/**
 * Реактивный хук списка папок и категорий чатов
 */
export function useFolders() {
  const folders = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
  const [isLoading, setIsLoading] = useState(folders.length === 0)

  useEffect(() => {
    let active = true
    folderService
      .loadFolders()
      .catch(error => {
        logger.error('Не удалось загрузить папки:', error as Error)
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const refreshFolders = async () => {
    setIsLoading(true)
    try {
      await folderService.loadFolders(true)
    } finally {
      setIsLoading(false)
    }
  }

  return {
    folders,
    isLoading,
    refreshFolders,
    createFolder: folderService.createFolder.bind(folderService),
    updateFolder: folderService.updateFolder.bind(folderService),
    deleteFolder: folderService.deleteFolder.bind(folderService)
  }
}
