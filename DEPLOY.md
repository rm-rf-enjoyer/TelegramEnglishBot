# Развертывание

## Локально / проверка

```bash
cp .env.example .env   # заполнить BOT_TOKEN и GROQ_KEY
# скачать модели (см. README, раздел «Модели озвучки»)
docker compose up -d --build
docker compose logs -f
```

## На сервере

### 1. Клонировать проект

```bash
git clone https://github.com/rm-rf-enjoyer/TelegramEnglishBot.git /opt/glados-bot
cd /opt/glados-bot
```

### 2. Загрузить модели

Создайте каталог и загрузите в него файлы модели `.onnx` и `.onnx.json`:

```bash
mkdir -p models
```

### 3. Настроить `.env`

```bash
cp .env.example .env
nano .env   # вписать BOT_TOKEN и GROQ_KEY
```

### 4. Запустить

```bash
docker compose up -d --build
docker compose logs -f
```

## Обновление

```bash
cd /opt/glados-bot
git pull
docker compose up -d --build
```

## Полезное

```bash
docker compose logs -f          # логи
docker compose restart          # перезапуск
docker compose down             # остановить
```

Секреты хранятся в `.env` (в образ не попадает). Модели лежат в `models/` и копируются в образ при сборке.
