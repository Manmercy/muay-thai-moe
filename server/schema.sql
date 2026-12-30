CREATE TABLE IF NOT EXISTS ping (id INTEGER PRIMARY KEY AUTOINCREMENT, t INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS counters (k TEXT PRIMARY KEY, n INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS rate (k TEXT NOT NULL, b INTEGER NOT NULL, n INTEGER NOT NULL, PRIMARY KEY (k, b));
-- Seeds: all-time totals from PostHog up to 8 Dec 2026 (US test automation left out). INSERT OR IGNORE keeps live counts on later deploys.
INSERT OR IGNORE INTO counters (k, n) VALUES ('fight', 3283), ('week', 1693), ('camp', 95);
CREATE TABLE IF NOT EXISTS hof (camp TEXT NOT NULL, kind TEXT NOT NULL, name TEXT NOT NULL, fighter TEXT NOT NULL, wk INTEGER NOT NULL, t INTEGER NOT NULL, PRIMARY KEY (camp, kind));
CREATE INDEX IF NOT EXISTS hof_kind_wk ON hof (kind, wk, t);
-- v1.91.375 (Man: "just show it — simple rankings like how many fights"): every camp's running totals, sent by the game at week end (players can switch it off).
CREATE TABLE IF NOT EXISTS lb (camp TEXT PRIMARY KEY, name TEXT NOT NULL, fights INTEGER NOT NULL, wins INTEGER NOT NULL, weeks INTEGER NOT NULL, lv INTEGER NOT NULL, star TEXT NOT NULL, honors INTEGER NOT NULL, t INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS lb_wins ON lb (wins DESC, t);
CREATE INDEX IF NOT EXISTS lb_weeks ON lb (weeks DESC, t);
CREATE INDEX IF NOT EXISTS lb_lv ON lb (lv DESC, t);
CREATE INDEX IF NOT EXISTS lb_honors ON lb (honors DESC, t);
CREATE INDEX IF NOT EXISTS lb_fights ON lb (fights DESC, t);
-- v1.91.469 (Man): camp cards sent from the game to the staff-only contest room (one row per camp; the Discord message holds the picture).
CREATE TABLE IF NOT EXISTS xshow (camp TEXT PRIMARY KEY, name TEXT NOT NULL, n INTEGER NOT NULL, t INTEGER NOT NULL);
-- v1.91.470 (Man, 15 Dec): invite a friend. One row per new camp that came in through a friend's link (camp = the new save's own id).
-- ok = 1 once that camp has trained 4 weeks. Only the short invite code and the new camp's random id are stored.
CREATE TABLE IF NOT EXISTS inv (camp TEXT PRIMARY KEY, code TEXT NOT NULL, ok INTEGER NOT NULL DEFAULT 0, t INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS inv_code ON inv (code, ok);
-- v1.91.500 (Man): Quick Mode online board. One row per player (their best run only). ms = minutes of play in ms (0 = unknown, sorts last on ties).
CREATE TABLE IF NOT EXISTS qlb (id TEXT PRIMARY KEY, name TEXT NOT NULL, p TEXT NOT NULL, g TEXT NOT NULL, sc INTEGER NOT NULL, w INTEGER NOT NULL, l INTEGER NOT NULL, res TEXT NOT NULL, ms INTEGER NOT NULL, mk INTEGER NOT NULL, at INTEGER NOT NULL, t INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS qlb_rank ON qlb (sc DESC, mk, at);
-- v1.91.506 (Man, 18 Dec: "push the PvP server"): Shadow Battles. One row per camp: its best three as a "shadow" (stats, level, style, skills — no save, nothing personal).
CREATE TABLE IF NOT EXISTS pvp (camp TEXT PRIMARY KEY, name TEXT NOT NULL, team TEXT NOT NULL, pw REAL NOT NULL, r INTEGER NOT NULL DEFAULT 1000, w INTEGER NOT NULL DEFAULT 0, l INTEGER NOT NULL DEFAULT 0, t INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS pvp_r ON pvp (r, t);
-- opponents served to a camp today: a result only counts against an opponent the server offered, once
CREATE TABLE IF NOT EXISTS pvpq (camp TEXT NOT NULL, opp TEXT NOT NULL, day INTEGER NOT NULL, done INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (camp, opp, day));
-- v1.91.577 (Man, 28 Dec: "a leaderboard in each mini-game"): one row per camp and game, its best score only.
CREATE TABLE IF NOT EXISTS mg (camp TEXT NOT NULL, g TEXT NOT NULL, name TEXT NOT NULL, sc INTEGER NOT NULL, lv INTEGER NOT NULL, t INTEGER NOT NULL, PRIMARY KEY (camp, g));
CREATE INDEX IF NOT EXISTS mg_rank ON mg (g, sc DESC, t);
-- v1.91.614 (Man, 31 Dec 2026: vote for the favourite): one row per device and vote. id is a random string made for the vote on that device, nothing else is stored.
CREATE TABLE IF NOT EXISTS vote (k TEXT NOT NULL, id TEXT NOT NULL, pick TEXT NOT NULL, t INTEGER NOT NULL, PRIMARY KEY (k, id));
CREATE INDEX IF NOT EXISTS vote_pick ON vote (k, pick);
