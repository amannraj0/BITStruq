-- Idempotent: safe to run on every start, and compatible with the original tables.
CREATE TABLE IF NOT EXISTS custom_snippets (
    id          BIGSERIAL PRIMARY KEY,
    title       TEXT NOT NULL,
    language    TEXT NOT NULL,
    complexity  TEXT NOT NULL DEFAULT '',
    code        TEXT NOT NULL,
    notes       TEXT NOT NULL DEFAULT '',
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS custom_snippets_created_idx ON custom_snippets (created_at DESC);

CREATE TABLE IF NOT EXISTS campus_experiences (
    id          BIGSERIAL PRIMARY KEY,
    company     TEXT NOT NULL,
    role        TEXT NOT NULL,
    author      TEXT NOT NULL DEFAULT '',
    tags        TEXT NOT NULL DEFAULT '',
    experience  TEXT NOT NULL,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS campus_experiences_created_idx ON campus_experiences (created_at DESC);

CREATE TABLE IF NOT EXISTS feedback (
    id          BIGSERIAL PRIMARY KEY,
    kind        TEXT NOT NULL CHECK (kind IN ('feedback', 'contact')),
    name        TEXT NOT NULL DEFAULT '',
    message     TEXT NOT NULL,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
