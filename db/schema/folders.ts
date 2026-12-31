import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core'

import { createUpdateTimestamps } from './columnHelpers'

/**
 * Таблица папок и категорий чатов (Работа, Наука, Личное, Без категории и пользовательские)
 */
export const folders = sqliteTable('folders', {
  id: text('id').notNull().unique().primaryKey(),
  name: text('name').notNull(),
  icon: text('icon').notNull().default('folder'),
  color: text('color').notNull().default('#00F5D4'),
  sort_order: integer('sort_order').notNull().default(0),
  is_system: integer('is_system', { mode: 'boolean' }).notNull().default(false),
  ...createUpdateTimestamps
})
