-- Migration: create firmware_update_schedules table
-- Run this SQL against your relational DB (Postgres/MySQL/SQLite)

CREATE TABLE IF NOT EXISTS firmware_update_schedules (
  id TEXT PRIMARY KEY,
  device_group_id TEXT NOT NULL,
  firmware_version TEXT NOT NULL,
  scheduled_at DATETIME NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  dispatch_token TEXT NULL,
  created_by TEXT NULL,
  last_error TEXT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_fus_device_group_id ON firmware_update_schedules(device_group_id);
CREATE INDEX IF NOT EXISTS idx_fus_status ON firmware_update_schedules(status);
CREATE INDEX IF NOT EXISTS idx_fus_scheduled_at ON firmware_update_schedules(scheduled_at);
