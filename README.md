# Kaissa

Шахматная платформа: аккаунты, профили и визуальная основа игровой страницы.

## Стек

- Next.js 16, React 19, TypeScript
- Tailwind CSS 4
- Prisma ORM 7
- PostgreSQL

## Локальный запуск

1. Поднимите PostgreSQL и создайте базу `kaissa`.
2. Скопируйте `.env.example` в `.env`.
3. Выполните:

```bash
npm install
npm run db:setup
npm run dev
```

Пока `RESEND_API_KEY` и `MAIL_FROM` не заданы, письма в режиме разработки сохраняются на странице `/dev/mailbox`. В production эта страница закрыта. Для писем на опубликованном адресе задайте `APP_URL`.

## Основные адреса

- `/register`, `/login`, `/forgot-password`, `/reset-password`, `/verify-email`
- `/profile`, `/settings`, `/u/[nickname]`
- `/play`
