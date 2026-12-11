CREATE TABLE IF NOT EXISTS article_sessions (
  session_key TEXT PRIMARY KEY,
  visitor_key TEXT NOT NULL,
  article_id TEXT NOT NULL,
  slug TEXT NOT NULL,
  viewed_at TEXT NOT NULL,
  referrer_host TEXT NOT NULL DEFAULT 'Direct',
  device TEXT NOT NULL DEFAULT 'Desktop',
  country TEXT NOT NULL DEFAULT 'Unknown',
  max_scroll INTEGER NOT NULL DEFAULT 0,
  engaged_seconds INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS article_sessions_viewed_at_idx ON article_sessions(viewed_at);
CREATE INDEX IF NOT EXISTS article_sessions_article_viewed_idx ON article_sessions(article_id, viewed_at);
CREATE INDEX IF NOT EXISTS article_sessions_slug_viewed_idx ON article_sessions(slug, viewed_at);
