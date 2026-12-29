INSERT INTO players (id, handle, display_name, title, rating, country, bio) VALUES
  ('player-mira', 'mira', 'Мира Соколова', NULL, 1684, 'RU', 'Спокойный стиль, любит закрытые позиции и долгие эндшпили.'),
  ('player-lev', 'lev', 'Лев Орлов', 'FM', 2140, 'RU', 'Тактик. Играет быстрые партии и разбирает дебюты по вечерам.'),
  ('player-anna', 'anna', 'Анна Ветрова', NULL, 1512, 'KZ', 'Учится на классике и собирает партии для своего архива.'),
  ('player-noah', 'noah', 'Noah Berg', NULL, 1760, 'SE', 'Plays quiet openings and studies pawn structures.')
ON CONFLICT (id) DO NOTHING;

INSERT INTO games (id, white_id, black_id, result, time_control, played_at) VALUES
  ('game-1', 'player-mira', 'player-lev', '0-1', '10+0', '2026-12-18 16:20:00+00'),
  ('game-2', 'player-anna', 'player-mira', '1/2-1/2', '15+10', '2026-12-20 11:05:00+00'),
  ('game-3', 'player-mira', 'player-noah', '1-0', '5+3', '2026-12-22 19:40:00+00'),
  ('game-4', 'player-lev', 'player-noah', '1-0', '3+2', '2026-12-24 09:15:00+00')
ON CONFLICT (id) DO NOTHING;
