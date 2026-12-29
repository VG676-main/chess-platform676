# Kaissa

Фундамент шахматной платформы: интерфейс, маршруты, backend-слой и PostgreSQL.

## Стек

- Next.js 16 (App Router) и React 19
- TypeScript
- Tailwind CSS 4
- Prisma ORM 7
- PostgreSQL

Frontend живёт в `src/app` и `src/components`. Backend-слой — в `src/server` и `src/app/api`. Схема данных описана в `prisma/schema.prisma`, а применяемые SQL-миграции лежат в `migrations/`.

## Локальный запуск

1. Поднимите PostgreSQL и создайте базу `kaissa`.
2. Скопируйте `.env.example` в `.env` и укажите `DATABASE_URL`.
3. Установите зависимости и запустите приложение:

```bash
npm install
npm run db:setup
npm run dev
```

Проверка базы: главная и профиль читают игроков и партии из PostgreSQL.

## Страницы

- `/` — главная
- `/play` — игровая страница
- `/profile` — профиль
- `/login` — вход
- `/register` — регистрация

Игровая механика, боты и социальные функции на этом этапе не реализованы. Формы входа и регистрации визуальные.
