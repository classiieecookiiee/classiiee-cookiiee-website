CREATE TABLE IF NOT EXISTS auth_challenges(token_hash TEXT PRIMARY KEY,email TEXT NOT NULL COLLATE NOCASE,display_name TEXT NOT NULL,expires_at INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS auth_challenges_exp_idx ON auth_challenges(expires_at);
CREATE TABLE IF NOT EXISTS customer_sessions(token_hash TEXT PRIMARY KEY,customer_id TEXT NOT NULL REFERENCES customers(id),expires_at INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS customer_sessions_exp_idx ON customer_sessions(expires_at);
CREATE TABLE IF NOT EXISTS auth_limits(key TEXT NOT NULL,bucket INTEGER NOT NULL,count INTEGER NOT NULL,PRIMARY KEY(key,bucket));
