ALTER TABLE player_progress
  ADD COLUMN selected_skin VARCHAR(60) NOT NULL DEFAULT 'pip' AFTER unlocked_levels;

INSERT IGNORE INTO skins (skin_key, coin_price, diamond_price) VALUES
  ('pip', 0, 0),
  ('ember', 150, 0),
  ('mint', 250, 0),
  ('frost', 380, 0),
  ('grape', 520, 0),
  ('shadow', 0, 10),
  ('gold', 0, 18),
  ('aegis', 640, 0),
  ('volt', 820, 0),
  ('crimson', 0, 20),
  ('phantom', 0, 30),
  ('titan', 980, 0),
  ('skyguard', 720, 0),
  ('shinobi', 900, 0),
  ('arcanist', 0, 26),
  ('regalia', 0, 34);

INSERT IGNORE INTO user_skins (user_id, skin_key)
SELECT user_id, 'pip' FROM player_progress;