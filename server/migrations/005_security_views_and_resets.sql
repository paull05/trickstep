CREATE TABLE IF NOT EXISTS password_reset_tokens (
  id CHAR(36) NOT NULL,
  user_id CHAR(36) NOT NULL,
  token_hash CHAR(64) NOT NULL,
  expires_at DATETIME NOT NULL,
  consumed_at DATETIME DEFAULT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_password_reset_token_hash (token_hash),
  KEY idx_password_reset_user (user_id, expires_at),
  CONSTRAINT fk_password_reset_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

ALTER TABLE users
  ADD COLUMN two_factor_enabled TINYINT(1) NOT NULL DEFAULT 0 AFTER email_verified_at;

ALTER TABLE login_records
  ADD COLUMN player_name VARCHAR(80) DEFAULT NULL AFTER email,
  ADD COLUMN role_key VARCHAR(30) DEFAULT NULL AFTER player_name,
  ADD COLUMN request_method VARCHAR(12) DEFAULT NULL AFTER user_agent,
  ADD COLUMN request_path VARCHAR(160) DEFAULT NULL AFTER request_method,
  ADD COLUMN status_code SMALLINT UNSIGNED DEFAULT NULL AFTER request_path,
  ADD COLUMN latency_ms INT UNSIGNED DEFAULT NULL AFTER status_code,
  ADD COLUMN origin VARCHAR(255) DEFAULT NULL AFTER latency_ms,
  ADD COLUMN protocol VARCHAR(16) DEFAULT NULL AFTER origin,
  ADD COLUMN detail VARCHAR(255) DEFAULT NULL AFTER outcome;

CREATE OR REPLACE VIEW vw_global_leaderboard AS
SELECT
  u.id AS user_id,
  pp.username,
  pp.display_name,
  pp.avatar_uri,
  COALESCE(MAX(lb.level_index) + 1, 0) AS highest_level,
  COUNT(lb.level_index) AS cleared_levels,
  pr.total_runs,
  ROUND(COALESCE(SUM(lb.time_seconds), 0), 2) AS total_best_seconds,
  COALESCE(SUM(lb.deaths), 0) AS total_best_deaths,
  pr.xp
FROM users u
JOIN player_profiles pp ON pp.user_id = u.id
JOIN player_progress pr ON pr.user_id = u.id
LEFT JOIN level_bests lb ON lb.user_id = u.id
GROUP BY u.id, pp.username, pp.display_name, pp.avatar_uri, pr.total_runs, pr.xp;

CREATE OR REPLACE VIEW vw_player_summary AS
SELECT
  u.id AS user_id,
  u.email,
  r.role_key AS role,
  u.email_verified_at,
  u.two_factor_enabled,
  u.created_at,
  pp.username,
  pp.display_name,
  pp.avatar_uri,
  pr.coins,
  pr.diamonds,
  pr.xp,
  pr.levels_cleared,
  pr.total_runs,
  pr.total_deaths,
  pr.total_seconds,
  pr.unlocked_levels,
  pr.selected_skin,
  pr.daily_claimed_on,
  pr.daily_streak,
  pr.last_played_at
FROM users u
JOIN roles r ON r.id = u.role_id
JOIN player_profiles pp ON pp.user_id = u.id
JOIN player_progress pr ON pr.user_id = u.id;
