export const MYSQL_TABLES = [
  {
    name: "users & roles",
    note: "Normalized identity table with foreign key to roles (admin/user), bcrypt password hash, 2FA flag, and Google OAuth support.",
    sql: `CREATE TABLE users (
  id CHAR(36) PRIMARY KEY,
  email VARCHAR(190) NOT NULL UNIQUE,
  password_hash VARCHAR(255) DEFAULT NULL,
  auth_provider VARCHAR(30) NOT NULL DEFAULT 'password',
  provider_subject VARCHAR(255) DEFAULT NULL,
  role_id SMALLINT UNSIGNED NOT NULL,
  email_verified_at DATETIME DEFAULT NULL,
  two_factor_enabled TINYINT(1) NOT NULL DEFAULT 0,
  FOREIGN KEY (role_id) REFERENCES roles (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;`,
  },
  {
    name: "player_progress",
    note: "One summary row per player: coins, diamonds, XP, cleared count, unlocked levels, equipped skin, and daily streak.",
    sql: `CREATE TABLE player_progress (
  user_id CHAR(36) PRIMARY KEY,
  coins INT UNSIGNED NOT NULL DEFAULT 0,
  diamonds INT UNSIGNED NOT NULL DEFAULT 0,
  xp INT UNSIGNED NOT NULL DEFAULT 0,
  levels_cleared INT UNSIGNED NOT NULL DEFAULT 0,
  total_runs INT UNSIGNED NOT NULL DEFAULT 0,
  total_deaths INT UNSIGNED NOT NULL DEFAULT 0,
  total_seconds DECIMAL(12,2) UNSIGNED NOT NULL DEFAULT 0,
  unlocked_levels INT UNSIGNED NOT NULL DEFAULT 1,
  selected_skin VARCHAR(60) NOT NULL DEFAULT 'pip',
  daily_claimed_on DATE DEFAULT NULL,
  daily_streak INT UNSIGNED NOT NULL DEFAULT 0,
  FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;`,
  },
  {
    name: "game_runs & level_bests",
    note: "Append-only clear history plus composite-key level_bests (user_id, level_index) for fast leaderboard queries.",
    sql: `CREATE TABLE game_runs (
  id CHAR(36) PRIMARY KEY,
  user_id CHAR(36) NOT NULL,
  level_index INT UNSIGNED NOT NULL,
  time_seconds DECIMAL(10,2) UNSIGNED NOT NULL,
  deaths INT UNSIGNED NOT NULL DEFAULT 0,
  is_best TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
  FOREIGN KEY (level_index) REFERENCES game_levels (level_index)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;`,
  },
  {
    name: "login_records & audit_logs",
    note: "Security monitoring for sign-ins, sign-ups, and intruders with IP address, browser user-agent, HTTP path, status code, and latency.",
    sql: `CREATE TABLE login_records (
  id CHAR(36) PRIMARY KEY,
  user_id CHAR(36) DEFAULT NULL,
  email VARCHAR(190) DEFAULT NULL,
  player_name VARCHAR(80) DEFAULT NULL,
  role_key VARCHAR(30) DEFAULT NULL,
  auth_method VARCHAR(30) DEFAULT NULL,
  ip_address VARCHAR(45) DEFAULT NULL,
  user_agent VARCHAR(255) DEFAULT NULL,
  request_method VARCHAR(12) DEFAULT NULL,
  request_path VARCHAR(160) DEFAULT NULL,
  status_code SMALLINT UNSIGNED DEFAULT NULL,
  latency_ms INT UNSIGNED DEFAULT NULL,
  outcome VARCHAR(20) NOT NULL,
  detail VARCHAR(255) DEFAULT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;`,
  },
  {
    name: "play_sessions & messages",
    note: "Tracks active gameplay visit duration (with CHECK constraint on timestamps) and player-admin inbox threads.",
    sql: `CREATE TABLE play_sessions (
  id CHAR(36) PRIMARY KEY,
  user_id CHAR(36) NOT NULL,
  started_at DATETIME NOT NULL,
  ended_at DATETIME DEFAULT NULL,
  seconds DECIMAL(12,2) UNSIGNED NOT NULL DEFAULT 0,
  FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
  CONSTRAINT chk_play_session_order CHECK (ended_at IS NULL OR ended_at >= started_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;`,
  },
  {
    name: "data_backups & views",
    note: "Admin JSON snapshots with transactional restore plus SQL views (vw_global_leaderboard, vw_player_summary) for aggregate reporting.",
    sql: `CREATE OR REPLACE VIEW vw_global_leaderboard AS
SELECT u.id AS user_id, pp.username,
       COALESCE(MAX(lb.level_index) + 1, 0) AS highest_level,
       pr.total_runs, ROUND(COALESCE(SUM(lb.time_seconds), 0), 2) AS total_best_seconds
FROM users u
JOIN player_profiles pp ON pp.user_id = u.id
JOIN player_progress pr ON pr.user_id = u.id
LEFT JOIN level_bests lb ON lb.user_id = u.id
GROUP BY u.id, pp.username, pr.total_runs;`,
  },
];
