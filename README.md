# GLaDOS English Bot

Telegram-бот для практики английского: принимает текст и голос, исправляет ошибки и отвечает текстом с озвучкой в стиле GLaDOS.

## Зависимости

- Node.js 20+
- npm 9+
- ffmpeg с `libopus`
- Модели Piper (`.onnx` + `.onnx.json`)
- Интернет: Telegram API и Groq API

## Установка

```bash
sudo apt update && sudo apt install -y ffmpeg
npm install
```

Создать `.env` и заполнить токены:

```bash
cp .env.example .env
nano .env
```

Обязательные переменные:

```env
BOT_TOKEN=токен_из_BotFather
GROQ_KEY=ключ_из_Groq
```

## Модели

Создать каталог и загрузить в него файлы модели:

```bash
mkdir -p models
```

```text
models/
├── glados_piper_medium.onnx
└── glados_piper_medium.onnx.json
```

Пример модели: [GLaDOS TTS](https://huggingface.co/DavesArmoury/GLaDOS_TTS) (`glados_piper_medium`), автор [DavesArmoury](https://huggingface.co/DavesArmoury), лицензия CC BY 4.0.

Имя модели задаётся в `PIPER_VOICE` (по умолчанию `glados_piper_medium`).

## Запуск

```bash
npm start
```

Остановка — `Ctrl+C`.

## Docker

```bash
docker compose up -d --build
docker compose logs -f
```

Подробнее — в [DEPLOY.md](./DEPLOY.md).

## Переменные окружения

| Переменная | Обязательна | По умолчанию |
| --- | --- | --- |
| `BOT_TOKEN` | да | — |
| `GROQ_KEY` | да | — |
| `GROQ_MODEL` | нет | `openai/gpt-oss-20b` |
| `STT_MODEL` | нет | `whisper-large-v3-turbo` |
| `PIPER_VOICE` | нет | `glados_piper_medium` |
| `REASONING_EFFORT` | нет | `low` |
| `HISTORY_LIMIT` | нет | `16` |
| `DEFAULT_LEVEL` | нет | `a1` |
