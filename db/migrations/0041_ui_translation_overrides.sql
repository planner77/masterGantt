CREATE TABLE i18n_catalog_state (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  revision INTEGER NOT NULL CHECK (revision >= 1),
  published_revision INTEGER NOT NULL CHECK (published_revision >= 1),
  updated_at TEXT NOT NULL
) STRICT;
INSERT INTO i18n_catalog_state VALUES (1, 1, 1, strftime('%Y-%m-%dT%H:%M:%fZ', 'now'));

CREATE TABLE i18n_overrides (
  namespace TEXT NOT NULL CHECK (length(namespace) BETWEEN 1 AND 120),
  key TEXT NOT NULL CHECK (length(key) BETWEEN 1 AND 1000),
  locale TEXT NOT NULL CHECK (locale IN ('ko','en','vi')),
  source_signature TEXT NOT NULL CHECK (length(source_signature) BETWEEN 0 AND 32768),
  draft_value TEXT CHECK (draft_value IS NULL OR length(draft_value) <= 32768),
  draft_present INTEGER NOT NULL DEFAULT 0 CHECK (draft_present IN (0,1)),
  published_value TEXT CHECK (published_value IS NULL OR length(published_value) <= 32768),
  published_signature TEXT,
  updated_at TEXT NOT NULL,
  updated_by TEXT NOT NULL,
  revision INTEGER NOT NULL CHECK (revision >= 1),
  PRIMARY KEY(namespace,key,locale)
) STRICT;

CREATE TABLE i18n_published_history (
  revision INTEGER PRIMARY KEY CHECK (revision >= 1),
  snapshot_json TEXT NOT NULL CHECK (json_valid(snapshot_json)),
  created_at TEXT NOT NULL,
  actor TEXT NOT NULL,
  action TEXT NOT NULL CHECK (action IN ('INITIAL','PUBLISH','RETRACT','RESTORE'))
) STRICT;
INSERT INTO i18n_published_history VALUES (1, '[]', strftime('%Y-%m-%dT%H:%M:%fZ', 'now'), 'system', 'INITIAL');

CREATE TABLE i18n_audit (
  id INTEGER PRIMARY KEY,
  revision INTEGER NOT NULL CHECK (revision >= 1),
  published_revision INTEGER NOT NULL CHECK (published_revision >= 1),
  namespace TEXT NOT NULL,
  key TEXT NOT NULL,
  locale TEXT NOT NULL CHECK (locale IN ('ko','en','vi')),
  action TEXT NOT NULL CHECK (action IN ('SAVE_DRAFT','VALIDATE','PUBLISH','RETRACT','RESTORE')),
  before_value TEXT,
  after_value TEXT,
  created_at TEXT NOT NULL,
  actor TEXT NOT NULL
) STRICT;
CREATE INDEX i18n_audit_revision ON i18n_audit(revision,id);
