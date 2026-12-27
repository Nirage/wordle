CREATE TABLE IF NOT EXISTS game_results (
  user_id TEXT NOT NULL,
  id TEXT NOT NULL,
  date TEXT NOT NULL,
  word TEXT NOT NULL,
  won INTEGER NOT NULL,
  attempts INTEGER NOT NULL,
  mode TEXT NOT NULL DEFAULT 'standard' CHECK (mode IN ('standard', 'hard')),
  PRIMARY KEY (user_id, id)
);

CREATE INDEX IF NOT EXISTS game_results_user_date ON game_results (user_id, date DESC);
