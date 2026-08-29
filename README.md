# AI Media Studio

Веб-приложение для генерации изображений и видео по текстовому промпту.

## Архитектура

- **Frontend**: Next.js 14 (App Router) + Tailwind CSS
- **Backend**: Next.js API routes + отдельный воркер-процесс
- **База данных**: PostgreSQL через Prisma (пользователи, задачи, кредиты)
- **Очередь**: Redis + BullMQ — генерация изображений/видео идёт асинхронно
- **Хранилище**: любой S3-совместимый бакет (Cloudflare R2 / AWS S3)
- **Провайдеры генерации**:
  - Изображения — OpenAI (DALL·E 3), `src/lib/providers/openai-image.ts`
  - Видео — Runway ML Gen-3, `src/lib/providers/runway-video.ts`

Оба провайдера подключены через отдельный файл-адаптер — чтобы заменить
Runway на Luma/Kling/Pika, нужно поменять только один файл.

## Как это работает

1. Пользователь отправляет промпт на `/api/generate/image` или `/api/generate/video`
2. API создаёт запись `Job` в БД (status = PENDING) и кладёт задачу в очередь BullMQ
3. Отдельный процесс-воркер (`npm run worker`) забирает задачу, вызывает провайдера,
   скачивает результат и загружает его в своё хранилище (S3/R2)
4. Frontend поллит `/api/jobs/[id]` каждые 3 секунды, пока статус не станет
   `COMPLETED` или `FAILED`
5. Для видео дополнительно есть вебхук `/api/webhooks/runway` — Runway может
   пушить статус напрямую, что быстрее, чем поллинг (воркер всё равно
   поллит как fallback, если вебхук не долетел)

## Запуск локально

```bash
npm install

cp .env.example .env
# заполнить DATABASE_URL, REDIS_URL, OPENAI_API_KEY, RUNWAY_API_KEY, S3_*

npx prisma migrate dev --name init

# в одном терминале — веб-приложение
npm run dev

# в другом терминале — воркер (обязателен, иначе задачи не будут обрабатываться)
npm run worker
```

Нужны локально запущенные Postgres и Redis (либо Docker, либо облачные:
Supabase/Neon для Postgres, Upstash для Redis).

## Получение API-ключей

- **OpenAI** (изображения) — platform.openai.com → API keys. Модель `dall-e-3`.
- **Runway** (видео) — dev.runwayml.com → API keys. Есть бесплатный лимит для теста.
- **Cloudflare R2** (хранилище) — дешевле AWS S3, полностью S3-совместимо,
  бесплатный исходящий трафик.

## Продакшн-деплой

- Frontend + API routes → Vercel (или любой Node-хостинг)
- Воркер → отдельный долгоживущий процесс (Railway, Render, Fly.io, k8s) —
  **важно**: это не serverless-функция, воркер должен работать постоянно
- Postgres → Supabase / Neon / RDS
- Redis → Upstash / Redis Cloud

## Дальнейшие шаги (не входит в MVP)

- Реальная авторизация (сейчас — заглушка `src/lib/auth.ts`, один dev-пользователь)
- Оплата/пополнение кредитов (Stripe)
- Rate limiting на уровне API
- Модерация промптов (OpenAI Moderation API) перед отправкой в провайдер
- Image-to-video (сейчас есть только text-to-video)
