import {
  deleteFolderById as _deleteFolderById,
  getFolderById as _getFolderById,
  getFolders as _getFolders,
  upsertFolders as _upsertFolders
} from '@db/queries/folders.queries'

import type { Folder } from '@/types/assistant'

export async function upsertFolders(folders: Folder | Folder[]) {
  return _upsertFolders(folders)
}

export async function getFolders() {
  return _getFolders()
}

export async function getFolderById(folderId: string) {
  return _getFolderById(folderId)
}

export async function deleteFolderById(folderId: string) {
  return _deleteFolderById(folderId)
}

export const folderDatabase = {
  upsertFolders,
  getFolders,
  getFolderById,
  deleteFolderById
}
