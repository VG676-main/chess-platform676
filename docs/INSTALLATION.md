# Установка

## Требования

- Node.js 20 или новее
- PostgreSQL 16
- npm

## База

```bash
createdb kaissa
```

Скопируйте `.env.example` в `.env` и укажите `DATABASE_URL`.

## Зависимости и запуск

```bash
npm install
npm run db:setup
npm run dev
```

`npm run db:setup` применяет миграции и начальные данные. При первом обращении сервер тоже применяет ещё не выполненные миграции.

Откройте `http://localhost:3000`.

## Переменные

| Имя | Назначение |
| --- | --- |
| `DATABASE_URL` | Строка подключения PostgreSQL |
| `APP_URL` | Адрес в письмах подтверждения и сброса пароля |
| `STOCKFISH_PATH` | Необязательный путь к другому бинарнику Stockfish |
| `RESEND_API_KEY` | Ключ отправки писем |
| `MAIL_FROM` | Адрес отправителя |

Без почтовых переменных письма разработки сохраняются на `/dev/mailbox`. В production эта страница закрыта.

## Движок

Пакет `stockfish` ставится вместе с зависимостями. Сервер ищет `node_modules/stockfish/bin/stockfish-19-single.js`. Если нужен другой файл, задайте `STOCKFISH_PATH`.
