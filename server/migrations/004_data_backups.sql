CREATE TABLE IF NOT EXISTS data_backups (
  id CHAR(36) NOT NULL,
  created_by_user_id CHAR(36) NOT NULL,
  label VARCHAR(120) NOT NULL,
  snapshot_json JSON NOT NULL,
  byte_size BIGINT UNSIGNED NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_data_backups_created (created_at),
  CONSTRAINT fk_data_backup_creator FOREIGN KEY (created_by_user_id)
    REFERENCES users (id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;