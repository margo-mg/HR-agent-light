# HR Interview Simulator

Симулятор интервью с рекрутёрами: сценарии по профессиям, чат и оценка после завершения.

## Локальная разработка

```bash
npm install
npm run dev
```

Сборка:

```bash
npm run build
```

Проверка прод-режима на компьютере (после `npm run build`):

```bash
VITE_SUPABASE_URL=https://....supabase.co VITE_SUPABASE_ANON_KEY=eyJ... npm run start
```

Открой в браузере `http://localhost:3000`.

Линт:

```bash
npm run lint
```

## Supabase (сохранение сессий и оценок)

1. Создайте проект на [Supabase](https://supabase.com).
2. В **SQL Editor** выполните скрипт из [supabase/schema.sql](supabase/schema.sql) целиком (создаёт таблицу `interview_sessions`, индекс по дате, RLS: анонимы могут только **вставлять** строки, **читать** через API с anon-ключом нельзя).
3. В **Project Settings → API** скопируйте **Project URL** и **anon public** ключ.
4. В корне проекта скопируйте [.env.example](.env.example) в `.env` и вставьте значения в `VITE_SUPABASE_URL` и `VITE_SUPABASE_ANON_KEY`.

Без этих переменных при сохранении оценки покажется сообщение об ошибке (данные в Supabase не уйдут).

### Выгрузка за период (CSV)

В Supabase: **Table Editor** → таблица `interview_sessions` → фильтр по колонке `created_at` → **Export as CSV**. Файл открывается в Excel; переписка лежит в колонке `messages` в формате JSON.

Ключ **service_role** в фронт и в Git не добавляйте — только anon и RLS выше.

## Деплой на Amvera

В [документации Amvera](https://docs.amvera.ru/applications/configuration/variables.html) сказано: **переменные из кабинета на этапе сборки не подставляются** (они доступны уже **запущенному** приложению). У Vite переменные `VITE_*` вшиваются в бандл **во время `npm run build`**, поэтому при классической статике на Amvera запросы в Supabase **не появлялись бы** даже при правильных переменных в интерфейсе.

Здесь сделано так:

- тип приложения **Node.JS Server** ([документация](https://docs.amvera.ru/applications/environments/nodejs-server.html));
- [amvera.yml](amvera.yml): `npm run build`, затем `npm run start`;
- [server.mjs](server.mjs) отдаёт собранный фронт из `dist` и отвечает на **`GET /api/supabase-config`** JSON-ом из `process.env` (то есть из **переменных Amvera** при работе контейнера);
- [src/main.tsx](src/main.tsx) перед рендером один раз запрашивает `/api/supabase-config` и подставляет URL и ключ для Supabase.

**Что сделать в кабинете Amvera:**

1. В разделе **«Переменные»** задайте **`VITE_SUPABASE_URL`** и **`VITE_SUPABASE_ANON_KEY`** (те же значения, что в локальном `.env`). Допустимо и дублирование без префикса **`SUPABASE_URL`** и **`SUPABASE_ANON_KEY`** — сервер подхватит их, если так удобнее назвать в кабинете.
2. Залейте в репозиторий Amvera актуальный код (с `amvera.yml`, `server.mjs`, `package.json`) и дождитесь **успешной сборки и запуска**.
3. После деплоя откройте **логи приложения** (не nginx): при старте Node должна быть строка  
   `[hr-recruiter] listening on … | supabase env: ok`  
   Если там **`MISSING`** — переменные в контейнер не попали (имя, опечатка, не тот проект).
4. Если переменные меняли после деплоя — **перезапустите** приложение в Amvera.

Пуш в ветку **`master`** у репозитория Amvera обычно сам запускает сборку.

## Другие хостинги

Если на хостинге переменные **доступны при сборке**, достаточно `npm run build` с `VITE_*` в окружении и отдать папку `dist` как статику — тогда `server.mjs` не нужен.
