CREATE TABLE IF NOT EXISTS ping (id INTEGER PRIMARY KEY AUTOINCREMENT, t INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS counters (k TEXT PRIMARY KEY, n INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS rate (k TEXT NOT NULL, b INTEGER NOT NULL, n INTEGER NOT NULL, PRIMARY KEY (k, b));
-- Seeds: all-time totals from PostHog up to 8 Dec 2026 (US test automation left out). INSERT OR IGNORE keeps live counts on later deploys.
INSERT OR IGNORE INTO counters (k, n) VALUES ('fight', 3283), ('week', 1693), ('camp', 95);
