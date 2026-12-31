jest.mock('@database', () => ({
  messageDatabase: { getAllMessages: jest.fn(async () => []) },
  topicDatabase: { getTopics: jest.fn(async () => []) }
}))

jest.mock('@/services/FolderService', () => ({
  folderService: { loadFolders: jest.fn(async () => []) }
}))

import { computeStatsSummary } from '@/services/StatsService'
import type { Folder, Topic } from '@/types/assistant'
import { AssistantMessageStatus, type Message } from '@/types/message'

const NOW = new Date('2026-12-31T10:00:00Z').getTime()

describe('StatsService', () => {
  it('корректно считает чаты, сообщения, избранное и распределение по папкам', () => {
    const folders: Folder[] = [
      { id: 'f1', name: 'Работа', icon: 'briefcase', color: '#00F5D4', sortOrder: 1, createdAt: NOW, updatedAt: NOW },
      { id: 'f2', name: 'Наука', icon: 'microscope', color: '#38BDF8', sortOrder: 2, createdAt: NOW, updatedAt: NOW }
    ]

    const topics: Topic[] = [
      { id: 't1', assistantId: 'default', name: 'Чат 1', createdAt: NOW, updatedAt: NOW, folderId: 'f1', isFavorite: true },
      { id: 't2', assistantId: 'default', name: 'Чат 2', createdAt: NOW, updatedAt: NOW, folderId: 'f1' },
      { id: 't3', assistantId: 'default', name: 'Чат 3', createdAt: NOW, updatedAt: NOW, folderId: null }
    ]

    const messages: Message[] = [
      { id: 'm1', role: 'user', assistantId: 'default', topicId: 't1', createdAt: NOW, status: AssistantMessageStatus.SUCCESS, blocks: [] },
      { id: 'm2', role: 'assistant', assistantId: 'default', topicId: 't1', createdAt: NOW, status: AssistantMessageStatus.SUCCESS, blocks: [] }
    ]

    const summary = computeStatsSummary(topics, messages, folders, 1.0, NOW)
    expect(summary.totalChats).toBe(3)
    expect(summary.totalMessages).toBe(2)
    expect(summary.favoriteChats).toBe(1)
    expect(summary.distribution[0].name).toBe('Работа')
    expect(summary.distribution[0].count).toBe(2)
    expect(summary.distribution[1].id).toBe('uncategorized')
    expect(summary.distribution[1].count).toBe(1)
  })
})
