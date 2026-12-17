-- Anonymous page-view counts. No IPs, user agents, cookies or visitor ids.
-- page_views: one row per page per day (India time), for history and charts.
-- page_totals: running totals for fast reads. path '*' = whole site,
-- 'mcp:<tool>' = MCP tool calls, 'mcp:*' = all MCP tool calls.
CREATE TABLE IF NOT EXISTS page_views (
  path  TEXT    NOT NULL,
  day   TEXT    NOT NULL,
  views INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (path, day)
);

CREATE TABLE IF NOT EXISTS page_totals (
  path       TEXT    PRIMARY KEY,
  views      INTEGER NOT NULL DEFAULT 0,
  first_seen TEXT,
  last_seen  TEXT
);
