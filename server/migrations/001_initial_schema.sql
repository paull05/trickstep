CREATE TABLE IF NOT EXISTS roles (
  id SMALLINT UNSIGNED NOT NULL AUTO_INCREMENT,
  role_key VARCHAR(30) NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_roles_key (role_key)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT IGNORE INTO roles (id, role_key) VALUES (1, 'admin'), (2, 'user');

CREATE TABLE IF NOT EXISTS game_levels (
  level_index INT UNSIGNED NOT NULL,
  name VARCHAR(120) NOT NULL,
  PRIMARY KEY (level_index),
  UNIQUE KEY uq_game_levels_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT IGNORE INTO game_levels (level_index, name) VALUES
  (0, 'Soft Landing'),
  (1, 'Hollow Walk'),
  (2, 'Sleeping Thorns'),
  (3, 'Drifting Planks'),
  (4, 'Two Places'),
  (5, 'Cargo Weather'),
  (6, 'The Press'),
  (7, 'Liar''s Ribbon'),
  (8, 'Unseen Hands'),
  (9, 'Trickhouse'),
  (10, 'Cold Open'),
  (11, 'Sawmill'),
  (12, 'Signal Failure'),
  (13, 'Glass Bridge'),
  (14, 'Blade Garden'),
  (15, 'Laser Grid'),
  (16, 'Thin Air'),
  (17, 'The Gauntlet'),
  (18, 'No Mercy'),
  (19, 'Trickstep');

CREATE TABLE IF NOT EXISTS users (
  id CHAR(36) NOT NULL,
  email VARCHAR(190) NOT NULL,
  password_hash VARCHAR(255) DEFAULT NULL,
  role_id SMALLINT UNSIGNED NOT NULL,
  email_verified_at DATETIME DEFAULT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_users_email (email),
  KEY idx_users_role (role_id),
  CONSTRAINT fk_users_role FOREIGN KEY (role_id) REFERENCES roles (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS email_verification_tokens (
  id CHAR(36) NOT NULL,
  user_id CHAR(36) NOT NULL,
  token_hash CHAR(64) NOT NULL,
  expires_at DATETIME NOT NULL,
  consumed_at DATETIME DEFAULT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_verification_token_hash (token_hash),
  KEY idx_verification_user (user_id, expires_at),
  CONSTRAINT fk_verification_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS auth_sessions (
  id CHAR(36) NOT NULL,
  user_id CHAR(36) NOT NULL,
  token_hash CHAR(64) NOT NULL,
  expires_at DATETIME NOT NULL,
  revoked_at DATETIME DEFAULT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_auth_session_token (token_hash),
  KEY idx_auth_session_user (user_id, expires_at),
  CONSTRAINT fk_auth_session_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS player_profiles (
  user_id CHAR(36) NOT NULL,
  username VARCHAR(32) NOT NULL,
  display_name VARCHAR(80) NOT NULL,
  avatar_uri VARCHAR(500) DEFAULT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id),
  UNIQUE KEY uq_player_profiles_username (username),
  CONSTRAINT fk_player_profile_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS player_progress (
  user_id CHAR(36) NOT NULL,
  coins INT UNSIGNED NOT NULL DEFAULT 0,
  diamonds INT UNSIGNED NOT NULL DEFAULT 0,
  xp INT UNSIGNED NOT NULL DEFAULT 0,
  levels_cleared INT UNSIGNED NOT NULL DEFAULT 0,
  total_runs INT UNSIGNED NOT NULL DEFAULT 0,
  total_deaths INT UNSIGNED NOT NULL DEFAULT 0,
  total_seconds DECIMAL(12,2) UNSIGNED NOT NULL DEFAULT 0,
  unlocked_levels INT UNSIGNED NOT NULL DEFAULT 1,
  last_played_at DATETIME DEFAULT NULL,
  daily_claimed_on DATE DEFAULT NULL,
  daily_streak INT UNSIGNED NOT NULL DEFAULT 0,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id),
  CONSTRAINT fk_player_progress_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS game_runs (
  id CHAR(36) NOT NULL,
  user_id CHAR(36) NOT NULL,
  level_index INT UNSIGNED NOT NULL,
  time_seconds DECIMAL(10,2) UNSIGNED NOT NULL,
  deaths INT UNSIGNED NOT NULL DEFAULT 0,
  is_best TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_game_runs_user_created (user_id, created_at),
  KEY idx_game_runs_leaderboard (level_index, time_seconds, deaths),
  CONSTRAINT fk_game_run_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
  CONSTRAINT fk_game_run_level FOREIGN KEY (level_index) REFERENCES game_levels (level_index),
  CONSTRAINT chk_game_run_time CHECK (time_seconds > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS level_bests (
  user_id CHAR(36) NOT NULL,
  level_index INT UNSIGNED NOT NULL,
  best_run_id CHAR(36) NOT NULL,
  time_seconds DECIMAL(10,2) UNSIGNED NOT NULL,
  deaths INT UNSIGNED NOT NULL DEFAULT 0,
  achieved_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, level_index),
  KEY idx_level_bests_rank (level_index, time_seconds, deaths),
  CONSTRAINT fk_level_best_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
  CONSTRAINT fk_level_best_level FOREIGN KEY (level_index) REFERENCES game_levels (level_index),
  CONSTRAINT fk_level_best_run FOREIGN KEY (best_run_id) REFERENCES game_runs (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS play_sessions (
  id CHAR(36) NOT NULL,
  user_id CHAR(36) NOT NULL,
  started_at DATETIME NOT NULL,
  ended_at DATETIME DEFAULT NULL,
  seconds DECIMAL(12,2) UNSIGNED NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_play_sessions_user_started (user_id, started_at),
  CONSTRAINT fk_play_session_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
  CONSTRAINT chk_play_session_order CHECK (ended_at IS NULL OR ended_at >= started_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS skins (
  skin_key VARCHAR(60) NOT NULL,
  coin_price INT UNSIGNED NOT NULL DEFAULT 0,
  diamond_price INT UNSIGNED NOT NULL DEFAULT 0,
  is_available TINYINT(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (skin_key)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS user_skins (
  user_id CHAR(36) NOT NULL,
  skin_key VARCHAR(60) NOT NULL,
  purchased_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, skin_key),
  CONSTRAINT fk_user_skin_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
  CONSTRAINT fk_user_skin_skin FOREIGN KEY (skin_key) REFERENCES skins (skin_key)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS achievements (
  achievement_key VARCHAR(80) NOT NULL,
  PRIMARY KEY (achievement_key)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS user_achievements (
  user_id CHAR(36) NOT NULL,
  achievement_key VARCHAR(80) NOT NULL,
  earned_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, achievement_key),
  CONSTRAINT fk_user_achievement_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
  CONSTRAINT fk_user_achievement_achievement FOREIGN KEY (achievement_key) REFERENCES achievements (achievement_key)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS player_messages (
  id CHAR(36) NOT NULL,
  to_user_id CHAR(36) NOT NULL,
  from_user_id CHAR(36) DEFAULT NULL,
  subject VARCHAR(200) DEFAULT NULL,
  body TEXT NOT NULL,
  read_at DATETIME DEFAULT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_player_messages_inbox (to_user_id, read_at, created_at),
  CONSTRAINT fk_message_recipient FOREIGN KEY (to_user_id) REFERENCES users (id) ON DELETE CASCADE,
  CONSTRAINT fk_message_sender FOREIGN KEY (from_user_id) REFERENCES users (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS login_records (
  id CHAR(36) NOT NULL,
  user_id CHAR(36) DEFAULT NULL,
  email VARCHAR(190) DEFAULT NULL,
  auth_method VARCHAR(30) DEFAULT NULL,
  ip_address VARCHAR(45) DEFAULT NULL,
  user_agent VARCHAR(255) DEFAULT NULL,
  outcome VARCHAR(20) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_login_records_user_created (user_id, created_at),
  KEY idx_login_records_email_created (email, created_at),
  CONSTRAINT fk_login_record_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS audit_logs (
  id CHAR(36) NOT NULL,
  actor_user_id CHAR(36) DEFAULT NULL,
  action VARCHAR(80) NOT NULL,
  target_type VARCHAR(60) DEFAULT NULL,
  target_id VARCHAR(80) DEFAULT NULL,
  request_id CHAR(36) DEFAULT NULL,
  ip_address VARCHAR(45) DEFAULT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_audit_logs_actor_created (actor_user_id, created_at),
  KEY idx_audit_logs_action_created (action, created_at),
  CONSTRAINT fk_audit_log_actor FOREIGN KEY (actor_user_id) REFERENCES users (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
