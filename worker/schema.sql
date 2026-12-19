CREATE TABLE IF NOT EXISTS game_results (
  user_id TEXT NOT NULL,
  id TEXT NOT NULL,
  date TEXT NOT NULL,
  word TEXT NOT NULL,
  won INTEGER NOT NULL,
  attempts INTEGER NOT NULL,
  PRIMARY KEY (user_id, id)
);

CREATE INDEX IF NOT EXISTS game_results_user_date ON game_results (user_id, date DESC);
