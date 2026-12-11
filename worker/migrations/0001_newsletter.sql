CREATE TABLE IF NOT EXISTS subscribers (
  email TEXT PRIMARY KEY,
  created_at TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active'
);

CREATE TABLE IF NOT EXISTS article_view_keys (
  article_id TEXT NOT NULL,
  view_day TEXT NOT NULL,
  visitor_hash TEXT NOT NULL,
  PRIMARY KEY (article_id, view_day, visitor_hash)
);
CREATE INDEX IF NOT EXISTS article_view_keys_day_idx ON article_view_keys(view_day);

