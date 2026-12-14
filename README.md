<p align="center">
  <img src="public/icons/learngu-1024.png" width="96" alt="Learngu logo" />
</p>

<h1 align="center">Learngu</h1>

<p align="center"><b>English</b> · <a href="README.tr.md">Türkçe</a></p>

<p align="center">
  An AI English tutor that <b>runs on your own computer</b>, with explanations in your native language.<br/>
  Free · works offline · your data stays with you
</p>

---

Every day Learngu builds a personal study plan for you: vocabulary review, a grammar lesson, listening + reading and speaking practice. Rules and mistake explanations come in **your native language** (Turkish, Spanish, Portuguese, German, Russian, Arabic, Hindi, Chinese, Japanese, Korean… 17 languages in total), while the practice itself is fully in **English**. Every mistake you make is saved, and the next day's lesson targets your weakest topic.

The AI (Qwen3) and the voice (Kokoro) run on your computer. There is no account, no subscription and no cloud server.

## Features

- **Today screen:** your daily plan, streak, progress and the next block.
- **Word cards:** FSRS spaced repetition. Each card has the meaning in your native language, an example sentence and audio.
- **Lessons:** an explanation of your weakest topic in your native language, examples and 10 exercises. Generated questions go through automatic quality checks (broken blanks, ambiguous options and duplicate questions are caught and rewritten). Feedback on wrong answers is based on what you actually wrote.
- **Listening + reading:** a text at your level. First you listen without seeing it, then you read it; 7 comprehension questions and key words you can add to your cards.
- **Conversation coach:** 52 scenarios such as a job interview, a standup, a code review, renting a flat or seeing a doctor. Every message you send gets corrections and a more natural way to say it.
- **Select anywhere → listen / translate / add to cards:** select any English word or phrase.
- **Placement test and progress screen:** CEFR level, study time, your most common mistakes.

## Installation (Windows)

1. Download `Learngu-Setup-x.y.z.exe` from the [Releases](../../releases) page and run it.
2. On first launch, pick **your native language** on the setup screen (explanations and translations will be in this language). The app checks your graphics card and suggests a suitable AI model:
   - **Qwen3 8B** (~5 GB): best quality; 8 GB+ of graphics memory recommended.
   - **Qwen3 4B** (~2.5 GB): lighter, for weak graphics cards or computers without one. Its explanations are noticeably weaker.
   - You can also use your own `.gguf` model or a paid **Claude API** key.
3. The model is downloaded once; after that the app works offline.

> Windows may show a "Windows protected your PC" warning for unsigned apps: click **More info → Run anyway**.

### System requirements

| | Minimum | Recommended |
|---|---|---|
| Operating system | Windows 10/11 64-bit | |
| RAM | 8 GB | 16 GB |
| Graphics card | not required (runs slowly) | Vulkan support (NVIDIA, AMD, Intel), 8 GB memory |
| Disk | 5 GB | 10 GB |

## Privacy

- Your database, settings and downloaded models stay on your computer only: `%APPDATA%\Learngu`.
- With the local model, your text is never sent to any server. The internet is only used to download the models the first time (from Hugging Face).
- If you choose the Claude API, requests go to Anthropic and are billed to your own API key.
- To measure the quality of the AI output, the app saves its AI calls and your 👍/👎 feedback in the **local** database. These records never leave your computer.

## Known limitations

- **Voice input (microphone) is not in the desktop app yet.** The browser's speech recognition does not work in Electron, so in the conversation coach and the placement test you answer by typing for now. A local Whisper solution is planned: [docs/yol-haritasi/06-telaffuz.md](docs/yol-haritasi/06-telaffuz.md) (in Turkish).
- There is only a Windows installer for now. macOS and Linux run from source; packaging contributions are welcome.
- The interface is in English and Turkish (Turkish speakers get the Turkish UI, everyone else English); explanations are in 17 languages. Adding a new UI language is easy: see [CONTRIBUTING.md](CONTRIBUTING.md).
- The quality of the local model's explanations depends on the language: good in widely spoken languages such as Turkish, Spanish or German; for less common languages the 8B model or the Claude API is recommended.
- The local 8B model sometimes produces a weak translation or an odd question. The quality checks catch most of them; you can flag the rest with "This question is wrong".

## Running from source

Requirements: [Node.js 24](https://nodejs.org), Git.

```powershell
git clone https://github.com/<user>/learngu.git
cd learngu
npm install
copy .env.example .env.local
npx prisma migrate deploy
npm run app
```

Open `http://127.0.0.1:3000` in your browser. If `LOCAL_MODEL_PATH` in `.env.local` is empty, the app opens the setup screen (`/setup`) and downloads the model into `.learngu/models`.

| Command | What it does |
|---|---|
| `npm run dev` | Development server (hot reload) |
| `npm run app` | Production build + server (`http://127.0.0.1:3000`) |
| `npm run desktop` | Builds and opens the app in an Electron window |
| `npm run dist` | Builds the Windows installer into `dist/` |
| `npm run dataset` | Exports the AI call logs as training data |

To use it from your phone: [TELEFON.md](TELEFON.md) (in Turkish).

### Tech stack

- **App:** Next.js 16 (App Router), React 19, Tailwind CSS 4, shadcn/ui
- **Database:** SQLite + Prisma 7
- **AI:** a local GGUF model through [node-llama-cpp](https://github.com/withcatai/node-llama-cpp). Output is forced into the JSON schema with a grammar (GBNF) generated from it. Optional Claude API.
- **Voice:** [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) (kokoro-js, on the CPU)
- **Desktop:** Electron. The Next.js server runs in a separate process on the bundled Node.js (`electron/`).

The AI prompts are in `lib/prompts/`; the quality-check pipeline is in `lib/lesson-quality.ts` and `lib/reading.ts`.

## Contributing

Contributions are welcome! The roadmap, with a detailed plan for each item, is in [docs/yol-haritasi](docs/yol-haritasi/00-ozet.md) (in Turkish).

The easiest way to help: translate the interface into your language ([CONTRIBUTING.md](CONTRIBUTING.md)).

1. Open an issue describing what you want to do (not needed for small fixes).
2. Fork the repository, create a branch and make your change.
3. Make sure `npx tsc --noEmit` and `npm run lint` pass.
4. Open a pull request.

## Built with Claude

Learngu was developed together with [Claude](https://claude.ai), Anthropic's AI assistant, using [Claude Code](https://claude.com/claude-code): from the architecture and the AI prompts to the desktop installer and the translations. Learngu is an independent open-source project; it is not affiliated with or endorsed by Anthropic.

## License

Learngu is released under the [GNU AGPL-3.0](LICENSE). You may use, modify and share the code. If you distribute a modified version, or make it available to others on a server, you must share its source code under the same license. This keeps Learngu, and everything built on it, free and open for everyone.

The models and tools it uses have their own licenses: Qwen3 (Apache 2.0), Kokoro-82M (Apache 2.0), Node.js (MIT), Electron (MIT).
