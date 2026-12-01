# Развертывание

## Локально / проверка

```bash
cp .env.example .env   # заполнить BOT_TOKEN и GROQ_KEY
docker compose up -d --build
docker compose logs -f
```

## На сервере

Скопировать проект (модели из `models/` обязательны):

```bash
rsync -avz --exclude node_modules --exclude .git --exclude dist ./ user@server:/opt/glados-bot/
```

Создать `.env` на сервере и запустить:

```bash
ssh user@server
cd /opt/glados-bot
cp .env.example .env && nano .env
docker compose up -d --build
```

## Обновление

```bash
rsync -avz --exclude node_modules --exclude .git --exclude dist ./ user@server:/opt/glados-bot/
ssh user@server 'cd /opt/glados-bot && docker compose up -d --build'
```

## Полезное

```bash
docker compose logs -f          # логи
docker compose restart          # перезапуск
docker compose down             # остановить
```

Секреты хранятся в `.env` (в образ не попадает). Модели лежат в `models/` и копируются в образ при сборке.
