# BeZ AI Assistant

Русскоязычный мобильный ИИ-клиент для Android и iOS на базе [Cherry Studio App](https://github.com/CherryHQ/cherry-studio-app). Лицензия и авторство исходного проекта сохранены: [LICENSE](./LICENSE).

## Возможности

- Работа с несколькими поставщиками ИИ-моделей, включая OpenAI, Gemini и Anthropic.
- Диалоги, ассистенты, поиск по истории, импорт и перенос данных.
- MCP и инструменты, светлая и тёмная темы.
- Русский язык и тёмная тема по умолчанию для новых установок.

## Локальная разработка

Требования: Node.js 20, pnpm 10.26.2, Android SDK 35 / JDK 17 для Android, Xcode для iOS.

```bash
git clone https://github.com/bez1655/BeZ-AI-Assistant-.git
cd BeZ-AI-Assistant-
corepack enable
pnpm install --frozen-lockfile
pnpm -r run build
pnpm typecheck
pnpm check:i18n
pnpm test:ci
```

Android:

```bash
pnpm exec expo prebuild --platform android --no-install
pnpm exec expo run:android
```

iOS (macOS):

```bash
pnpm exec expo prebuild --platform ios
pnpm exec expo run:ios
```

Используйте development build и реальные устройства или эмуляторы, не Expo Go: проект содержит нативные модули.

## Сборка и выпуск

- Android/iOS ID: `com.bez.ai.assistant`; URL-схема: `bez-ai`.
- OTA отключено до подключения собственного EAS.
- QA APK собирается отдельным workflow без EAS; production-выпуск требует собственных credentials и проверок.
- Старые установки Cherry Studio не обновляются поверх нового приложения. Для переноса используйте совместимую резервную копию.

Подробности: [этапы разработки и QA](./docs/BEZ-FOUNDATION.md).
