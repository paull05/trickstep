ALTER TABLE users
  ADD COLUMN auth_provider VARCHAR(30) NOT NULL DEFAULT 'password' AFTER password_hash,
  ADD COLUMN provider_subject VARCHAR(255) DEFAULT NULL AFTER auth_provider,
  ADD UNIQUE KEY uq_users_provider_subject (auth_provider, provider_subject);
