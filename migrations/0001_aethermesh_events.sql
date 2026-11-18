-- AetherMesh event substrate: initial D1 schema.
-- Apply only after creating the intended D1 database and binding it as DB.
-- Events are append-only at the application layer; UPDATE/DELETE are intentionally
-- not part of the normal write path. Add stronger database-level controls separately.

PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS canvases (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  parent_canvas_id TEXT REFERENCES canvases(id),
  initiator_participant_id TEXT NOT NULL,
  initiator_name TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('active', 'archived', 'concluded')),
  tags_json TEXT NOT NULL DEFAULT '[]',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  event_count INTEGER NOT NULL DEFAULT 0 CHECK (event_count >= 0)
);

CREATE INDEX IF NOT EXISTS idx_canvases_parent ON canvases(parent_canvas_id);
CREATE INDEX IF NOT EXISTS idx_canvases_status_updated ON canvases(status, updated_at);

CREATE TABLE IF NOT EXISTS canvas_events (
  event_id TEXT PRIMARY KEY,
  canvas_id TEXT NOT NULL REFERENCES canvases(id),
  sequence INTEGER NOT NULL CHECK (sequence > 0),
  timestamp TEXT NOT NULL,
  event_type TEXT NOT NULL,
  participant_id TEXT NOT NULL,
  participant_json TEXT NOT NULL,
  content TEXT NOT NULL,
  parent_event_id TEXT,
  source_event_ids_json TEXT NOT NULL DEFAULT '[]',
  payload_json TEXT NOT NULL,
  UNIQUE(canvas_id, sequence)
);

CREATE INDEX IF NOT EXISTS idx_canvas_events_timeline
  ON canvas_events(canvas_id, sequence);
CREATE INDEX IF NOT EXISTS idx_canvas_events_timestamp
  ON canvas_events(canvas_id, timestamp);

CREATE TABLE IF NOT EXISTS external_agents (
  agent_id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  runtime TEXT NOT NULL,
  credential_hash TEXT,
  authorized_canvases_json TEXT NOT NULL DEFAULT '[]',
  status TEXT NOT NULL CHECK (status IN ('active', 'idle', 'disconnected')),
  connected_at TEXT NOT NULL,
  last_heartbeat TEXT NOT NULL,
  rate_limit_per_minute INTEGER NOT NULL DEFAULT 60,
  requests_count INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS skill_executions (
  execution_id TEXT PRIMARY KEY,
  skill_id TEXT NOT NULL,
  skill_name TEXT NOT NULL,
  participant_id TEXT NOT NULL,
  canvas_id TEXT,
  timestamp TEXT NOT NULL,
  inputs_json TEXT NOT NULL,
  outcome TEXT NOT NULL CHECK (outcome IN ('success', 'failure', 'simulated', 'rejected')),
  measured_latency_ms INTEGER NOT NULL CHECK (measured_latency_ms >= 0),
  result_summary TEXT NOT NULL,
  evidence_json TEXT
);

CREATE INDEX IF NOT EXISTS idx_skill_executions_time
  ON skill_executions(timestamp);
