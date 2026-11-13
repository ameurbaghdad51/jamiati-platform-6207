import { sqliteTable, text, integer, uniqueIndex } from 'drizzle-orm/sqlite-core';
import { user } from './auth-schema';
export * from './auth-schema';

export const profiles = sqliteTable('profiles', {
  userId: text('user_id').primaryKey().references(() => user.id, { onDelete: 'cascade' }),
  role: text('role').notNull().default('student'), university: text('university').notNull().default(''),
});
export const categories = sqliteTable('categories', {
  id: integer('id').primaryKey({ autoIncrement: true }), name: text('name').notNull(),
  description: text('description').notNull().default(''), icon: text('icon').notNull().default('folder'),
  position: integer('position').notNull().default(0),
});
export const documents = sqliteTable('documents', {
  id: integer('id').primaryKey({ autoIncrement: true }), title: text('title').notNull(),
  description: text('description').notNull(), purpose: text('purpose').notNull().default(''),
  audience: text('audience').notNull().default(''), keywords: text('keywords').notNull().default(''),
  categoryId: integer('category_id').notNull().references(() => categories.id),
  format: text('format').notNull().default('PDF'), fileKey: text('file_key'), fileUrl: text('file_url'),
  filename: text('filename'), fileSize: integer('file_size').notNull().default(0),
  kind: text('kind').notNull().default('demo'), source: text('source').notNull().default(''),
  verified: integer('verified', { mode: 'boolean' }).notNull().default(false), verifiedAt: text('verified_at'),
  important: integer('important', { mode: 'boolean' }).notNull().default(false),
  archived: integer('archived', { mode: 'boolean' }).notNull().default(false),
  createdAt: text('created_at').notNull().$defaultFn(() => new Date().toISOString()),
  updatedAt: text('updated_at').notNull().$defaultFn(() => new Date().toISOString()),
});
export const instructions = sqliteTable('instructions', {
  documentId: integer('document_id').primaryKey().references(() => documents.id, { onDelete: 'cascade' }),
  requirements: text('requirements', { mode: 'json' }).$type<string[]>().notNull().default([]),
  steps: text('steps', { mode: 'json' }).$type<string[]>().notNull().default([]),
});
export const versions = sqliteTable('document_versions', {
  id: integer('id').primaryKey({ autoIncrement: true }), documentId: integer('document_id').notNull().references(() => documents.id, { onDelete: 'cascade' }),
  fileKey: text('file_key').notNull(), filename: text('filename').notNull(), createdAt: text('created_at').notNull().$defaultFn(() => new Date().toISOString()),
});
export const downloads = sqliteTable('downloads', {
  id: integer('id').primaryKey({ autoIncrement: true }), documentId: integer('document_id').notNull().references(() => documents.id, { onDelete: 'cascade' }),
  userId: text('user_id').references(() => user.id, { onDelete: 'set null' }), createdAt: text('created_at').notNull().$defaultFn(() => new Date().toISOString()),
});
export const favorites = sqliteTable('favorites', {
  id: integer('id').primaryKey({ autoIncrement: true }), documentId: integer('document_id').notNull().references(() => documents.id, { onDelete: 'cascade' }),
  userId: text('user_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
  folder: text('folder').notNull().default('عام'),
}, t => [uniqueIndex('favorite_unique').on(t.userId, t.documentId)]);
export const views = sqliteTable('views', {
  id: integer('id').primaryKey({ autoIncrement: true }), documentId: integer('document_id').notNull().references(() => documents.id, { onDelete: 'cascade' }),
  userId: text('user_id').notNull().references(() => user.id, { onDelete: 'cascade' }), createdAt: text('created_at').notNull().$defaultFn(() => new Date().toISOString()),
}, t => [uniqueIndex('view_unique').on(t.userId, t.documentId)]);
