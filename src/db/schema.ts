import { relations } from 'drizzle-orm';
import {
  pgTable,
  text,
  integer,
  boolean,
  timestamp,
  jsonb,
  serial,
  real
} from 'drizzle-orm/pg-core';

export const targets = pgTable('targets', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  type: text('type').notNull(),
  url: text('url'),
  environment: text('environment'),
  authorization: text('authorization'),
  storagePath: text('storage_path'),
  techStack: jsonb('tech_stack').notNull(),
  createdAt: timestamp('created_at', { mode: 'string' }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { mode: 'string' }).notNull().defaultNow(),
  lastScanStatus: text('last_scan_status'),
  activeBugsCount: jsonb('active_bugs_count')
});

export const scans = pgTable('scans', {
  id: text('id').primaryKey(),
  targetId: text('target_id').references(() => targets.id).notNull(),
  targetName: text('target_name').notNull(),
  targetType: text('target_type').notNull(),
  targetUrlSnapshot: text('target_url_snapshot'),
  targetNameSnapshot: text('target_name_snapshot'),
  targetTypeSnapshot: text('target_type_snapshot'),
  environment: text('environment'),
  status: text('status').notNull(),
  progress: integer('progress').notNull().default(0),
  startedAt: timestamp('started_at', { mode: 'string' }).notNull().defaultNow(),
  completedAt: timestamp('completed_at', { mode: 'string' }),
  config: jsonb('config').notNull(),
  summary: jsonb('summary').notNull(),
  engineResults: jsonb('engine_results').notNull()
});

export const bugs = pgTable('bugs', {
  id: text('id').primaryKey(),
  bugId: text('bug_id').notNull(),
  scanId: text('scan_id').notNull(),
  targetId: text('target_id').notNull(),
  severity: text('severity').notNull(),
  confidence: real('confidence').notNull(),
  title: text('title').notNull(),
  description: text('description').notNull(),
  category: text('category').notNull(),
  affectedLayers: jsonb('affected_layers').notNull(),
  discoveredBy: jsonb('discovered_by').notNull(),
  location: jsonb('location'),
  exploitability: jsonb('exploitability'),
  reproduction: jsonb('reproduction').notNull(),
  suggestedFix: jsonb('suggested_fix'),
  correlatedFindings: jsonb('correlated_findings').notNull(),
  status: text('status').notNull(),
  createdAt: timestamp('created_at', { mode: 'string' }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { mode: 'string' }).notNull().defaultNow()
});

export const testItems = pgTable('test_items', {
  id: text('id').primaryKey(),
  targetId: text('target_id').notNull(),
  name: text('name').notNull(),
  type: text('type').notNull(),
  source: text('source').notNull(),
  language: text('language').notNull(),
  framework: text('framework').notNull(),
  debtScore: real('debt_score').notNull(),
  flakinessRate: real('flakiness_rate').notNull(),
  maintenanceFrequency: integer('maintenance_frequency').notNull(),
  coverageContribution: real('coverage_contribution').notNull(),
  executionTimeMs: integer('execution_time_ms').notNull(),
  lastRunAt: timestamp('last_run_at', { mode: 'string' }).notNull().defaultNow(),
  status: text('status').notNull(),
  originalSelector: text('original_selector'),
  healedSelector: text('healed_selector')
});

export const agentLogs = pgTable('agent_logs', {
  id: text('id').primaryKey(),
  agentName: text('agent_name').notNull(),
  actionType: text('action_type').notNull(),
  timestamp: timestamp('timestamp', { mode: 'string' }).notNull().defaultNow(),
  details: text('details').notNull(),
  status: text('status').notNull(),
  screenshotUrl: text('screenshot_url')
});
