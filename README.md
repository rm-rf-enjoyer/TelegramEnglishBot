# GLaDOS English Bot

Telegram-бот для практики английского в стиле GLaDOS. Принимает текст и голосовые сообщения, исправляет ошибки и отвечает текстом плюс озвучкой.

- Текст и голос на входе
- Разбор ошибок на простом английском
- Ответы голосом GLaDOS (локальный синтез речи)
- Уровни сложности: `A1`, `A2`, `B1`, `B2`

## Как это работает

```text
Telegram
   │  текст / голос
   ▼
Node.js (grammy)
   ├── ffmpeg  ── конвертация аудио
   ├── Groq    ── распознавание речи и диалог
   └── Piper + ONNX ── локальная озвучка ответа
```

## Быстрый старт

Если зависимости уже установлены, достаточно:

```bash
cp .env.example .env   # вписать BOT_TOKEN и GROQ_KEY
npm install
npm start
```

## Требования

| Что нужно | Зачем | Проверка |
| --- | --- | --- |
| Node.js 20+ | запуск бота | `node -v` |
| npm 9+ | установка зависимостей | `npm -v` |
| ffmpeg (с `libopus`) | конвертация аудио | `ffmpeg -version` |
| Модель Piper | озвучка | файлы в `models/` |
| Интернет | Telegram API и Groq API | — |

Python не требуется.

## Установка

### 1. Системные зависимости

Debian / Ubuntu:

```bash
sudo apt update
sudo apt install -y ffmpeg
```

macOS:

```bash
brew install ffmpeg
```

Проверка:

```bash
ffmpeg -version
```

### 2. Node.js зависимости

```bash
npm install
```

### 3. Модели озвучки

Модели не хранятся в git — их нужно положить вручную в каталог `models/`:

```text
models/
├── glados_piper_medium.onnx
└── glados_piper_medium.onnx.json
```

Имя модели задаётся переменной `PIPER_VOICE`. Бот ищет файлы `models/<PIPER_VOICE>.onnx` и `models/<PIPER_VOICE>.onnx.json`. По умолчанию используется `glados_piper_medium`.

Чтобы сменить голос, положите его файлы в `models/` и укажите имя без расширения:

```env
PIPER_VOICE=en_US-lessac-medium
```

### 4. Настройки

Создайте файл `.env` из примера:

```bash
cp .env.example .env
```

Откройте `.env` и заполните обязательные поля:

```env
BOT_TOKEN=токен_из_BotFather
GROQ_KEY=ключ_из_Groq_Console
```

- `BOT_TOKEN` — получить у [@BotFather](https://t.me/BotFather) после создания бота.
- `GROQ_KEY` — создать в [Groq Console](https://console.groq.com/keys).

Остальные параметры можно не менять.

## Запуск

```bash
npm start
```

В логах должно появиться, что бот запущен и polling активен. Остановка — `Ctrl+C`.

Режим разработки с автоперезагрузкой:

```bash
npm run dev
```

Сборка TypeScript:

```bash
npm run build
```

## Команды бота

| Команда | Действие |
| --- | --- |
| `/start` | начать заново и выбрать уровень |
| `/level` | показать/сменить уровень (`/level a1` ... `/level b2`) |
| `/a1`, `/a2`, `/b1`, `/b2` | сразу выбрать уровень |
| `/reset` | очистить историю диалога |

Можно писать текстом или отправлять голосовые сообщения.

## Переменные окружения

| Переменная | Обязательна | По умолчанию | Описание |
| --- | --- | --- | --- |
| `BOT_TOKEN` | да | — | токен Telegram-бота |
| `GROQ_KEY` | да | — | API-ключ Groq |
| `GROQ_MODEL` | нет | `openai/gpt-oss-20b` | модель чата |
| `STT_MODEL` | нет | `whisper-large-v3-turbo` | модель распознавания речи |
| `PIPER_VOICE` | нет | `glados_piper_medium` | имя модели в `models/` |
| `REASONING_EFFORT` | нет | `low` | `reasoning_effort` для чата |
| `HISTORY_LIMIT` | нет | `16` | сколько сообщений помнить |
| `DEFAULT_LEVEL` | нет | `a1` | уровень по умолчанию: `a1`, `a2`, `b1`, `b2` |

## Docker

```bash
cp .env.example .env   # заполнить секреты
docker compose up -d --build
docker compose logs -f
```

Остановка:

```bash
docker compose down
```

Подробнее о выкладке на сервер — в [DEPLOY.md](./DEPLOY.md).

## Частые проблемы

**`ffmpeg` не найден**

```text
Error: spawn ffmpeg ENOENT
```

Установите ffmpeg (см. шаг 1) и проверьте `ffmpeg -version`.

**Не найдена модель**

```text
ENOENT: no such file or directory ... models/glados_piper_medium.onnx
```

Проверьте, что файлы модели лежат в `models/`, а `PIPER_VOICE` совпадает с именем файла.

**`Add BOT_TOKEN to .env`**

Файл `.env` отсутствует или в нём пустой `BOT_TOKEN`. Скопируйте `.env.example` в `.env` и заполните значения.

**Конфликт polling (409)**

С тем же `BOT_TOKEN` уже запущен другой экземпляр бота. Остановите его или используйте отдельный токен.

## Структура проекта

```text
src/
├── index.ts            точка входа
├── bot.ts              сборка и запуск бота
├── config.ts           чтение .env
├── audio.ts            конвертация аудио через ffmpeg
├── domain.ts           типы и уровни
├── state.ts            история диалога и уровни
├── prompts.ts          системный промпт GLaDOS
├── clients/            Groq: чат и распознавание
├── telegram/           хендлеры, ответы, клавиатура
├── tts/                Piper + ONNX синтез речи
└── __tests__/          тесты
```
