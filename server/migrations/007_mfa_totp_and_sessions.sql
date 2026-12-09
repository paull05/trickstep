ALTER TABLE users
  ADD COLUMN totp_secret VARCHAR(64) DEFAULT NULL AFTER two_factor_enabled,
  ADD COLUMN totp_enabled TINYINT(1) NOT NULL DEFAULT 0 AFTER totp_secret,
  ADD COLUMN recovery_codes_json TEXT DEFAULT NULL AFTER totp_enabled;

ALTER TABLE auth_sessions
  ADD COLUMN ip_address VARCHAR(45) DEFAULT NULL AFTER token_hash,
  ADD COLUMN user_agent VARCHAR(255) DEFAULT NULL AFTER ip_address;
