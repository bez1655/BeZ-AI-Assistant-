import { index, integer, sqliteTable, text } from 'drizzle-orm/sqlite-core'

import { assistants } from './assistants'
import { createUpdateTimestamps } from './columnHelpers'
import { folders } from './folders'

export const topics = sqliteTable(
  'topics',
  {
    id: text('id').notNull().unique().primaryKey(),
    assistant_id: text('assistant_id')
      .notNull()
      .references(() => assistants.id, { onDelete: 'cascade' }),
    name: text('name').notNull(),
    isLoading: integer('isLoading', { mode: 'boolean' }),
    /** Ссылка на папку/категорию чата */
    folder_id: text('folder_id').references(() => folders.id, { onDelete: 'set null' }),
    /** Признак избранного чата */
    is_favorite: integer('is_favorite', { mode: 'boolean' }).default(false),
    /** Определённая категория задачи */
    category: text('category'),
    ...createUpdateTimestamps
  },
  table => [
    index('idx_topics_assistant_id').on(table.assistant_id),
    index('idx_topics_created_at').on(table.created_at),
    index('idx_topics_assistant_id_created_at').on(table.assistant_id, table.created_at),
    index('idx_topics_folder_id').on(table.folder_id)
  ]
)
