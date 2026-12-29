<p align="center">
  <img src="public/icons/learngu-1024.png" width="96" alt="Learngu logo" />
</p>

<h1 align="center">Learngu</h1>

<p align="center"><b>English</b> · <a href="README.tr.md">Türkçe</a></p>

<p align="center">
  An AI language tutor that <b>runs on your own computer</b>: English, German, Dutch, French and Russian, with explanations in your native language.<br/>
  Free · works offline · open source · your data stays with you
</p>

<p align="center">
  <a href="../../releases/latest"><b>⬇️ Download for Windows</b></a> ·
  <a href="#-using-it-on-a-mac">🍎 Mac</a> ·
  <a href="#-android">📱 Android</a> ·
  <a href="#-take-a-tour">Tour</a> ·
  <a href="#-how-to-use-it">How to use it</a> ·
  <a href="docs/Learngu-User-Guide.pdf">User guide (PDF)</a>
</p>

<p align="center"><img src="docs/images/en-today.png" alt="Learngu Today screen" width="720" /></p>

---

Every day Learngu builds a personal study plan for you: vocabulary review, a grammar lesson, listening + reading, speaking and writing. Rules and mistake explanations come in **your native language** (Turkish, Spanish, Portuguese, German, Russian, Arabic, Hindi, Chinese, Japanese, Korean… 19 languages in total), while the practice itself is fully in **the language you learn**. Every mistake you make is saved and comes back until you get it right.

The AI (Qwen3) and the voice (Kokoro) run on your computer. There is no account, no subscription and no cloud server.

## ✨ New in 0.4

- 🇳🇱 **Dutch (beta):** 12 ready-made core lessons, 122 core words, 52 scenarios. Explanations are available in Dutch too.
- 🧠 **Eight local models:** Gemma 4 and Qwen3.5 are added (new; not tested in Learngu yet). The setup screen shows language scores, the memory each model needs and whether it fits your graphics card.
- ⚡ **Much faster install:** on our test PC it went from almost 4 minutes to under 30 seconds, and the progress bar no longer looks stuck.
- 🔧 **Fixes:** downloaded models show as downloaded and are not downloaded again; graphics memory is shown correctly.

<details>
<summary><b>New in 0.3</b></summary>

- 🎙️ **Live talk:** hands-free spoken conversation; corrections come when you finish.
- 🔀 **Two separate models:** choose the general model and the live talk model on their own, switch with one click.
- 🇩🇪 **German (beta):** 8 hand-written core lessons, 114 core words, 52 scenarios.
- 🔁 **Mistake review, writing and a weekly test:** your own mistakes come back, every sentence is corrected, the test raises your level.
- 🗓️ **New design:** a daily route, goals from 20 minutes, dark theme.
- 🎤 **Microphone in the desktop app:** speech recognition runs on your computer.

📄 Details and fixed bugs: [0.3.0 release notes (PDF, in Turkish)](docs/Learngu-0.3.0-Guncelleme-Notlari.pdf)

</details>

## 👀 Take a tour

### 🗓️ Today's route

Your day is a line and the blocks are stops. Pick a daily goal (**20, 45, 90 or 180 minutes**) and the route is built around it: word review every day, with the lesson, listening, speaking and writing spread over the week. Press **Start** and go to the next stop.

<p align="center"><img src="docs/images/en-today-dark.png" alt="Today screen, dark theme" width="720" /></p>

### ⚡ Why it teaches fast

- **Your own mistakes come back.** You fix yesterday's mistakes from memory, and they return after 1, 3, 7, 16 and 35 days until they stick.
- **You never start with an empty deck.** The most common words of each language are ready; add them ten at a time.
- **Recognise first, then produce.** In Smart mode new words come as flashcards and words you know come as typing.
- **Words repeat in context.** Reading texts and the conversation coach use the words you are learning right now.
- **A test moves you up.** The weekly test is made from your own words, mistakes and lessons, so it measures what you still remember days later.

<p align="center"><img src="docs/images/en-mistakes.png" alt="Fix your mistakes" width="49%" /> <img src="docs/images/en-write.png" alt="A text corrected sentence by sentence" width="49%" /></p>

### 🗣️ Conversation coach

<p align="center"><img src="docs/images/en-speak.png" alt="Conversation scenarios" width="49%" /> <img src="docs/images/en-chat.png" alt="A conversation with corrections" width="49%" /></p>

**52 real-life scenarios** in five groups: daily life, travel, living abroad, work and social. The coach plays the role and **corrects every message you send**: what was wrong, the right form and why. Stuck? **"I don't know what to say"** shows the question in your language and three sample answers.

### 🎙️ Live talk

<p align="center"><img src="docs/images/en-live.png" alt="Live talk screen" width="49%" /> <img src="docs/images/en-live-review.png" alt="Corrections after a live talk" width="49%" /></p>

Press and talk, hands free, like a phone call. Learngu waits until you finish, answers out loud, then listens again. Corrections never interrupt you: they come **at the end**, with what you said, the right version and why. If it misheard a sentence, fix it with **"I didn't say that"**.

- **By default it is free and runs on your computer.** Whisper (one ~250 MB download) turns your speech into text and the general model answers. Your voice never leaves the computer and is not saved.
- **Or use ChatGPT Realtime or Gemini Live** with your own key and interrupt at any time. Your voice goes to that service; OpenAI is paid, Google offers a free tier.

### 🔀 Two separate models

In Settings you choose the **general model** (lessons, corrections, cards) and the **live talk model** separately: for example local Qwen for lessons and ChatGPT for live talk. Switching takes one click; downloaded models are not downloaded again and saved keys stay.

<p align="center"><img src="docs/images/en-setup.png" alt="General model and live talk model settings" width="560" /></p>

### ✍️ Writing

A message to a neighbour, moving a meeting, a complaint, a job application: 12 tasks. Every sentence is checked on its own, then you rewrite the text without the mistakes.

### 📖 Daily lesson

<p align="center"><img src="docs/images/en-lesson.png" alt="A daily lesson" width="720" /></p>

Your weak topics take turns with new topics from the curriculum: a short explanation, 5 examples and 10 exercises. The first lesson on 8 core German and 12 core Dutch topics is ready-made and opens instantly; the others are made by the AI and checked automatically. You can reopen finished lessons any time.

### 🎧 Listening + reading

<p align="center"><img src="docs/images/en-read.png" alt="Listening and reading" width="720" /></p>

A short text at your level. First you **listen without seeing it** and answer the questions; then the text opens. Key words go to your cards in one tap.

### 🃏 Words

<p align="center"><img src="docs/images/en-typing.png" alt="Typing practice" width="49%" /> <img src="docs/images/en-words.png" alt="My words list" width="49%" /></p>

Words come back just before you would forget them (**FSRS** spaced repetition). Study with flashcards or by typing; letters your keyboard doesn't have (ä ö ü ß, é ë ç, Cyrillic) are on screen. Select any word in the app to hear it, translate it or add it to your cards.

### 📈 Progress

<p align="center"><img src="docs/images/en-progress.png" alt="Progress screen" width="720" /></p>

Your level line, study time, weekly tests, most common mistakes, and **when you will reach B2** at your current pace.

<p align="center"><img src="docs/images/en-test.png" alt="Weekly test" width="560" /></p>

### 🌍 Languages and profiles

<p align="center"><img src="docs/images/en-profiles.png" alt="Profile and language choice" width="720" /></p>

Several people can use the same computer; each **profile** has its own words, lessons and level (no password).

| You learn | Status | Reading aloud |
|---|---|---|
| English | ready, with a placement test | AI voice (Kokoro) |
| German | **beta** | your device's German voice |
| Dutch | **beta** | your device's Dutch voice |
| French | **beta** | your device's French voice |
| Russian | **beta**, with a 33-letter Cyrillic alphabet course | your device's Russian voice |
| Spanish, Italian, Portuguese, Japanese, Chinese, Korean, Arabic | planned | |

Beta means newly added and less tested than English. You pick your level yourself, and the small local model makes more mistakes in these languages; connecting Claude, ChatGPT or Gemini helps a lot. Please [report problems](../../issues).

## 🧭 How to use it

1. **Install.** Download `Learngu-Setup-x.y.z.exe` from [Releases](../../releases/latest) and run it. Windows may show "Windows protected your PC" because the app is not code-signed yet: click **More info → Run anyway**.
2. **First launch.** Pick your native language (you can change it later in Settings), then let the app download the recommended model:
   - **Qwen3 8B** (~5 GB): the most tested model; 8 GB+ of graphics memory recommended.
   - **Qwen3 4B** (~2.5 GB): lighter, for weak graphics cards or computers without one. Its explanations are noticeably weaker.
   - **Gemma 4** (E2B, E4B, 12B, 26B) and **Qwen3.5** (4B, 9B) are also listed; they have not been tested in Learngu yet. The setup screen shows each model's language score, the memory it needs and whether it fits your graphics card.
   - If your computer isn't enough, enter a ChatGPT, Gemini or Claude key instead of downloading a model.
3. **Find your level.** Take the placement test (or skip it and start at A2). Press **"I don't know"** instead of guessing: the result is more accurate.
4. **Study every day.** On the Today screen press **Start**: first your mistakes, then words and the stops of the day. Time is counted automatically while you are active.
5. **Word cards.** Leave **Smart** mode on. **Space** shows the meaning, **1–4** rate it, **Enter** accepts the suggested rating. Open **My words** to search your words or practice any of them again.
6. **Conversation.** Pick a scenario (start with A1+ if you are a beginner), answer in the language you learn, read the corrections and repeat the natural version out loud.
7. **Anywhere in the app,** select a word you don't know: listen to it, translate it, add it to your cards.

**Tips:** a little every day beats a lot once a week (7 × 30 minutes > 3 hours in one day). Repeat corrections out loud. Don't be afraid of mistakes: each one becomes part of tomorrow's lesson.

📘 User guide (written for version 0.2; the screens have changed since): [English (PDF)](docs/Learngu-User-Guide.pdf) · [Türkçe (PDF)](docs/Learngu-Kullanim-Kilavuzu.pdf)

## 🍎 Using it on a Mac

There is no Mac installer yet, but Learngu runs on a Mac from source, and setting it up takes about 15 minutes. On a Mac with an Apple chip (M1, M2, M3, M4…) the local model uses the Mac's graphics (Metal) and runs well. Learngu has not been tested on a Mac yet: if something goes wrong, please [open an issue](../../issues).

**You need:**
- a Mac with an Apple chip. 16 GB of memory is recommended; with 8 GB, pick the lighter 4B model.
- about 10 GB of free disk space.
- an internet connection for the first setup. After that it works offline.

Intel Macs work too, but the local model is slow on them; connect a ChatGPT or Gemini API there instead, from the **AI** link at the bottom of the Today screen.

**1. Install Node.js.** Download the macOS installer (`.pkg`) for **Node.js 24** from [nodejs.org](https://nodejs.org) and install it.

**2. Open Terminal.** Press `Cmd + Space`, type `Terminal` and press Enter.

**3. Download and set up Learngu.** Paste these lines into Terminal one at a time and press Enter after each:

```bash
git clone https://github.com/berke-turk/learngu.git
cd learngu
npm install
cp .env.example .env.local
npx prisma migrate deploy
npm run app
```

- If the Mac asks to install the **command line developer tools** at the first line, click **Install**, wait for it to finish, then run the line again.
- `npm install` and `npm run app` take a few minutes the first time. When Terminal shows **Ready**, it's done.

**4. Open it.** Go to **http://127.0.0.1:3000** in Chrome or Safari. Pick your native language and let the app download the model, as described in [How to use it](#-how-to-use-it).

Keep the Terminal window open while you study. To close Learngu, press `Ctrl + C` in Terminal.

**Next time,** open Terminal and run:

```bash
cd learngu
npm start
```

**Updating to a new version:**

```bash
cd learngu
git pull
npm install
npx prisma migrate deploy
npm run app
```

Your words, progress, settings and models are kept. They live inside the `learngu` folder (`prisma/dev.db` and `.learngu/`), so don't delete that folder.

**Good to know:**
- **Microphone.** Download the speech recognition model in Settings (~250 MB) and your voice is turned into text on your Mac. Without it, the conversation coach uses the browser's speech service: Google in Chrome, Apple in Safari.
- **Reading aloud in German, Dutch, French and Russian** uses the Mac's own voices, which are good. If a voice is missing, add it in **System Settings → Accessibility → Spoken Content → System voice → Manage Voices**.
- `npm run desktop` opens Learngu in its own window instead of the browser. The microphone there needs the speech recognition model.
- If `npm install` fails with a build error, run `xcode-select --install` in Terminal and try again.
- To use it from your phone too, see [TELEFON.md](TELEFON.md) (in Turkish).

## 📱 Android

The Learngu app for Android lives in `mobile/`. It runs the **same** screens and learning engine as the web version inside the phone: no computer needed, and your data stays on the phone. The local model doesn't fit on a phone, so you add your own Claude, ChatGPT or Gemini key.

<p align="center"><img src="docs/images/en-today-phone.png" alt="Today screen at phone size" width="260" /></p>

Status: new, no ready-made APK has been published yet. To build it yourself (needs the Android SDK and Java 21):

```bash
npm install && npx prisma generate
cd mobile && npm install && npm run apk
```

### Community version

The idea of running everything on the phone comes from the independent version by [@korayaclan](https://github.com/korayaclan). It continues on its own path and offers a ready-made APK: [korayaclan/learngu](https://github.com/korayaclan/learngu) · [releases](https://github.com/korayaclan/learngu/releases). Please report its bugs there.

## System requirements

| | Minimum | Recommended |
|---|---|---|
| Operating system | Windows 10/11 64-bit, or macOS ([from source](#-using-it-on-a-mac)) | Mac with an Apple chip |
| RAM | 8 GB | 16 GB |
| Graphics card | not required (runs slowly) | Vulkan support (NVIDIA, AMD, Intel), 8 GB memory |
| Disk | 5 GB | 10 GB |

## Privacy

- Your database, settings and downloaded models stay on your computer only: `%APPDATA%\Learngu`.
- Once the speech recognition model is downloaded, your voice is also turned into text on your computer and is not saved.
- With the local model, your text is never sent to any server. The internet is only used to download the models the first time (from Hugging Face).
- If you choose Claude, ChatGPT, Gemini or another API, your texts go to that service and are billed to your own key.
- To measure the quality of the AI output, the app saves its AI calls and your 👍/👎 feedback in the **local** database. These records never leave your computer.
- Details: [privacy policy](docs/PRIVACY.md).

## Known limitations

- **Speech recognition can mishear you**, or quietly fix a mistake you made. It happens more in a foreign language, in noise and with very short answers; after a live talk you can change any sentence. In the desktop app the microphone needs a one-time speech recognition download (~250 MB).
- There is only a Windows installer for now. macOS ([guide](#-using-it-on-a-mac)) and Linux run from source; packaging contributions are welcome.
- The interface is in English and Turkish (Turkish speakers get the Turkish UI, everyone else English); explanations are in 19 languages. Adding a new UI language is easy: see [CONTRIBUTING.md](CONTRIBUTING.md).
- The quality of the local model's explanations depends on the language: good in widely spoken languages such as Turkish, Spanish or German; for less common languages the 8B model or the Claude API is recommended.
- German, Dutch, French and Russian are in **beta**: the local model makes more mistakes in them than in English, there is no placement test, and reading aloud needs a voice for that language on your device (Windows: Settings → Time & language → Speech → Add voices).
- The local 8B model sometimes produces a weak translation or an odd question. The quality checks catch most of them; you can flag the rest with "This question is wrong".

## Running from source

Requirements: [Node.js 24](https://nodejs.org), Git.

```powershell
git clone https://github.com/berke-turk/learngu.git
cd learngu
npm install
copy .env.example .env.local   # Linux/macOS: cp .env.example .env.local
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
| `npm test` | Unit tests (a few seconds) |
| `npm run dataset` | Exports the AI call logs as training data |

To use the Learngu on your computer from your phone: [TELEFON.md](TELEFON.md) (in Turkish).

## Tech stack

- **App:** Next.js 16 (App Router), React 19, Tailwind CSS 4, shadcn/ui
- **Database:** SQLite + Prisma 7
- **AI:** a local GGUF model through [node-llama-cpp](https://github.com/withcatai/node-llama-cpp). Output is forced into the JSON schema with a grammar (GBNF) generated from it. Optional Claude or OpenAI-compatible API.
- **Voice:** [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) (kokoro-js, on the CPU)
- **Desktop:** Electron. The Next.js server runs in a separate process on the bundled Node.js (`electron/`).
- **Android:** Capacitor. The pages and API routes run unchanged on the phone (`mobile/`).

The AI prompts are in `lib/prompts/`; the quality-check pipeline is in `lib/lesson-quality.ts` and `lib/reading.ts`.

## Contributing

Contributions are welcome! The roadmap, with a detailed plan for each item, is in [docs/yol-haritasi](docs/yol-haritasi/00-ozet.md) (in Turkish).

The easiest way to help: translate the interface into your language ([CONTRIBUTING.md](CONTRIBUTING.md)).

1. Open an issue describing what you want to do (not needed for small fixes).
2. Fork the repository, create a branch and make your change.
3. Make sure `npm run typecheck`, `npm run lint` and `npm test` pass.
4. Open a pull request.

## Built with Claude

Learngu was developed together with [Claude](https://claude.ai), Anthropic's AI assistant, using [Claude Code](https://claude.com/claude-code): from the architecture and the AI prompts to the desktop installer and the translations. Learngu is an independent open-source project; it is not affiliated with or endorsed by Anthropic.

## License

Learngu is released under the [GNU AGPL-3.0](LICENSE). You may use, modify and share the code. If you distribute a modified version, or make it available to others on a server, you must share its source code under the same license. This keeps Learngu, and everything built on it, free and open for everyone.

Signing of the Windows installer: [code signing policy](docs/CODE_SIGNING.md).

The models and tools it uses have their own licenses: Qwen3 and Qwen3.5 (Apache 2.0), Gemma 4 (Apache 2.0), Kokoro-82M (Apache 2.0), Node.js (MIT), Electron (MIT).
