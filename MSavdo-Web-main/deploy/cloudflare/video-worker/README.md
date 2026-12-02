# Видео товаров в Cloudflare R2

Сервер на Vultr сам находит новые видео товаров с Taobao/1688/Tmall и раз в минуту
отправляет их в Cloudflare R2. Покупатель смотрит видео с ближайшего узла Cloudflare
(для Таджикистана это Душанбе), а не из Китая. На диск Vultr видео не сохраняются.

При импорте товара ничего делать не нужно: видео появляется в R2 примерно через минуту.
Пока копии нет, сайт играет видео как раньше, с китайского CDN.

Настраивается один раз.

## 1. Аккаунт Cloudflare и R2

1. Зарегистрируйтесь на https://dash.cloudflare.com.
2. Откройте **R2 Object Storage** и включите R2. Cloudflare попросит привязать карту,
   но первые 10 ГБ бесплатные, а за отдачу видео плата не берётся.

## 2. Разверните Worker

В PowerShell из этой папки:

```powershell
cd C:\msavdo\MSavdo\MSavdo-Web-main\deploy\cloudflare\video-worker
```

```powershell
npx wrangler login
```

```powershell
npx wrangler r2 bucket create msavdo-videos
```

```powershell
npx wrangler deploy
```

После `deploy` wrangler напечатает адрес вида
`https://msavdo-video.<ваше-имя>.workers.dev`. Сохраните его.

## 3. Секрет между сервером и Worker

Придумайте случайную строку не короче 24 символов. Например, сгенерируйте её так:

```powershell
-join ((48..57)+(65..90)+(97..122) | Get-Random -Count 40 | % {[char]$_})
```

Сохраните её в Worker (wrangler попросит вставить значение):

```powershell
npx wrangler secret put MIRROR_SECRET
```

## 4. Включите копирование на сервере

Добавьте в `/opt/msavdo/MSavdo-Web-main/deploy/vultr/.env` на сервере Vultr три строки:

```
VIDEO_CDN_BASE_URL=https://msavdo-video.<ваше-имя>.workers.dev
VIDEO_MIRROR_WORKER_URL=https://msavdo-video.<ваше-имя>.workers.dev
VIDEO_MIRROR_SECRET=<та же строка, что в шаге 3>
```

Затем перезапустите API:

```
cd /opt/msavdo/MSavdo-Web-main && docker compose -f deploy/vultr/docker-compose.yml up -d api
```

Если хотя бы одной переменной нет, копирование просто выключено, а сайт работает как раньше.

## 5. Проверка

Через пару минут после перезапуска:

```
docker compose -f deploy/vultr/docker-compose.yml logs --since 10m api | grep "Video mirror"
```

Пустой вывод означает, что ошибок нет. Сколько видео уже скопировано:

```
docker compose -f deploy/vultr/docker-compose.yml exec api node -e "const {DatabaseSync}=require('node:sqlite');const db=new DatabaseSync('/data/msavdo.db',{readOnly:true});console.log(db.prepare('SELECT status, COUNT(*) n, MAX(last_error) err FROM video_mirrors GROUP BY status').all())"
```

Если у всех записей статус `failed` с ошибкой вида `source answered 403`, значит Cloudflare
не может скачивать с китайского CDN. В этом случае видео придётся отправлять в R2 из
расширения при импорте. Это отдельная доработка.

## Как это работает

- `GET /v/<ключ>.mp4` — публичная отдача видео, поддерживает перемотку (Range).
- `POST /ingest` — сервер просит Worker скачать видео в R2. Только с секретом.
- `DELETE /object` — удаляет копию, когда товар удалён навсегда. Только с секретом.
- Неудачные попытки повторяются через 10 мин, 20 мин, 40 мин и так далее, но не реже раза в сутки.
- Видео больше 100 МБ не копируются, они играют с исходного CDN.

## Стоимость и лимиты

- Хранение: $0.015 за ГБ в месяц сверх бесплатных 10 ГБ. 5000 видео по ~10 МБ — около $0.6 в месяц.
- Отдача видео бесплатная.
- Бесплатный план Workers даёт 100 000 запросов в сутки. Один просмотр — это от одного
  до нескольких запросов. Если посетителей станет много, понадобится Workers Paid ($5 в месяц,
  10 млн запросов) или свой домен на Cloudflare, подключённый к R2 напрямую.

## Свой домен (необязательно)

Позже можно подключить домен: Workers → msavdo-video → Settings → Domains & Routes.
После этого поменяйте `VIDEO_CDN_BASE_URL` на новый адрес. Старые ссылки сервер
пересчитает сам при перезапуске.
