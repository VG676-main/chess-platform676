# База данных

PostgreSQL. Доступ через Prisma и SQL-миграции в `migrations`.

## Основные таблицы

- `accounts`, `sessions`, `auth_tokens`, `login_attempts`, `email_outbox`
- `matches`, `match_moves`, `notifications`, `games`, `rating_points`
- `bot_games`, `bot_game_moves`, `bot_series`, `bot_tournaments`
- `game_history`
- `account_achievements`
- `puzzle_progress`, `puzzle_daily`
- `opening_book`, `training_progress`

Оформление и коллекции хранятся в таблицах миграций `007_appearance`, `008_collections` и `009_presets`. Разборы хранятся в `game_history.analysis_json`.

## Миграции

Файлы применяются по имени и записываются в журнал миграций. Повторный запуск не удаляет пользовательские строки: команды используют `IF NOT EXISTS` и добавление колонок.

Не удаляйте базу ради обновления схемы.

## Резервная копия

```bash
npm run db:backup
```

Скрипт пишет дамп в `backups/`. Каталог не попадает в git.

Проверка восстановления создаёт отдельную базу `kaissa_restore_check`, загружает дамп и сравнивает число аккаунтов. Рабочая база `kaissa` при этом не перезаписывается.

```bash
npm run db:restore-check
```

GitHub хранит код. Пользовательские партии и аккаунты хранит только база.
