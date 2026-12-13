ALTER TABLE article_sessions ADD COLUMN utm_source TEXT;
ALTER TABLE article_sessions ADD COLUMN utm_medium TEXT;
ALTER TABLE article_sessions ADD COLUMN utm_campaign TEXT;

CREATE TABLE IF NOT EXISTS article_likes (
  article_id TEXT NOT NULL,
  visitor_key TEXT NOT NULL,
  created_at TEXT NOT NULL,
  PRIMARY KEY (article_id, visitor_key)
);

CREATE TABLE IF NOT EXISTS article_comments (
  id TEXT PRIMARY KEY,
  article_id TEXT NOT NULL,
  slug TEXT NOT NULL,
  visitor_key TEXT NOT NULL,
  display_name TEXT NOT NULL,
  body TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS article_comments_article_created_idx ON article_comments(article_id, created_at);
CREATE INDEX IF NOT EXISTS article_comments_visitor_created_idx ON article_comments(visitor_key, created_at);
