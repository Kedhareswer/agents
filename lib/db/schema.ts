import { pgTable, text, timestamp, jsonb, integer, uuid, serial } from 'drizzle-orm/pg-core';

export const datasets = pgTable('datasets', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: text('name').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  nRows: integer('n_rows'),
  nCols: integer('n_cols'),
  status: text('status').notNull().default('pending'),
  sampleJson: jsonb('sample_json'),
  metadataJson: jsonb('metadata_json'),
  columnTypes: jsonb('column_types'),
});

export const edaRuns = pgTable('eda_runs', {
  id: uuid('id').primaryKey().defaultRandom(),
  datasetId: uuid('dataset_id').references(() => datasets.id).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  summaryJson: jsonb('summary_json'),
  correlationJson: jsonb('correlation_json'),
  plotsJson: jsonb('plots_json'),
  textSummary: text('text_summary'),
});

export const chatSessions = pgTable('chat_sessions', {
  id: uuid('id').primaryKey().defaultRandom(),
  datasetId: uuid('dataset_id').references(() => datasets.id).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  title: text('title'),
  threadId: text('thread_id').notNull().unique(),
});

export const chatMessages = pgTable('chat_messages', {
  id: serial('id').primaryKey(),
  sessionId: uuid('session_id').references(() => chatSessions.id).notNull(),
  role: text('role').notNull(),
  content: text('content').notNull(),
  toolCalls: jsonb('tool_calls'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const checkpoints = pgTable('checkpoints', {
  threadId: text('thread_id').primaryKey(),
  checkpointId: text('checkpoint_id').notNull(),
  parentCheckpointId: text('parent_checkpoint_id'),
  checkpoint: jsonb('checkpoint').notNull(),
  metadata: jsonb('metadata'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});
