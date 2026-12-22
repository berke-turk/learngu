# Contributing to Learngu

Thanks for helping! Learngu is a local-first AI language tutor. Contributions of any size are welcome: bug reports, fixes, new features and translations.

## Running from source

```sh
npm install
npx prisma migrate deploy
npm run dev            # http://127.0.0.1:3000
```

The first screen (`/setup`) lets you pick your native language and download a local model. To build the Windows installer: `npm run dist` (output in `dist/`).

Before opening a pull request, all of these must pass (CI runs them too):

```sh
npm run typecheck
npm run lint
npm test
```

`npm test` runs in a few seconds and needs no AI model. To measure how well the real local model corrects sentences, run `npx tsx --conditions=react-server tests/eval-correction.mts de`.

## Translating the interface (easiest way to help)

The interface text lives in `lib/i18n/messages/`. `en.ts` is the source; every other language file has the same keys.

1. Copy `lib/i18n/messages/en.ts` to `lib/i18n/messages/<code>.ts` (for example `es.ts`). Use the language code from `lib/languages.ts`.
2. Change the first lines to `import type { Messages } from "./en";` and `export const es: Messages = { ... }`, then translate the strings. TypeScript will show you any missing or extra key.
   - Keep the `${...}` placeholders and emoji as they are.
   - Functions like `(n) => \`${n} words\`` are there for plurals and word order: rewrite the whole sentence for your language.
3. In `lib/i18n/index.ts`, add your code to `Locale`, `MESSAGES` and `INTL_LOCALE`.
4. Start the app, choose your language on the setup screen and click through every page.

Some content is generated or stored in English and shown as is (scenario titles in `lib/scenarios.ts`, placement test explanations in `lib/placement-bank.ts`). Translating those is welcome too, but not required.

## Adding a native language for AI explanations

AI explanations already work in the 18 languages listed in `lib/languages.ts`. To add one, add an entry there (`code`, English `name`, `native` name, and the Unicode `scripts` it uses, if not Latin). Then test the translate bubble, a lesson and the conversation coach with a local model: small models are much weaker in less common languages, so describe in your PR what you tested.

## Adding a language to learn

A language opens only when every part of it is ready; `npm test` checks them all. Use German as the example:

1. `lib/prompts/targets/de.ts`: the prompt pack (grammar topics, tone, examples). Register it in `lib/prompts/target.ts`.
2. `lib/mistake-types.ts` and `lib/i18n/messages/*.ts`: mistake types and their names.
3. `lib/scenario-openers.ts`: the first sentence of all 52 scenarios.
4. `lib/core-words/de.ts`: at least 80 core words with meanings and examples.
5. Optional but valuable: hand-written lessons in `lib/lesson-bank/`.
6. Set `available: true, beta: true` in `lib/target-languages.ts`.

A fluent speaker should read everything: wrong content teaches wrong things.

## Android

`mobile/` runs the pages in `app/` and the routes in `app/api/` unchanged on the phone; only server-only modules are replaced (`mobile/vite.config.ts`). A new page or route works on Android without extra code. If you add a database table or a new kind of Prisma query, update `mobile/src/engine/store.ts`; `tests/mobile-db.test.ts` compares it with real SQLite.

## Prompts and AI quality

Prompts are in `lib/prompts/`. JSON fields ending in `Tr` (for example `explanationTr`) are legacy names: their content is always in the learner's native language. Every AI call is logged in the local database (`AiCall` table) with automatic quality labels; `npm run dataset` exports them. This data never leaves the user's computer.

## License

By contributing, you agree that your contribution is licensed under the [GNU AGPL-3.0](LICENSE), the same license as the project.
