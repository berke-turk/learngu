# Privacy policy

Learngu has no account, no analytics, no advertising and no server of its own. Your profiles, words, lessons, conversations and settings are stored only on your device.

## What goes over the internet

| When | Where | What |
|---|---|---|
| You download an AI model, the English voice or the speech recognition model | Hugging Face | The download request only |
| The desktop app starts | GitHub | A request for the latest version number |
| You choose a cloud AI (Claude, ChatGPT, Gemini or another address you enter) | The service you chose | The text of your exercises, conversations and writing, with your own API key |
| You use voice input in a browser and have not downloaded the speech recognition model | The browser's speech service (Google in Chrome, Apple in Safari) | Your voice while the microphone is on |
| You choose ChatGPT Realtime or Gemini Live as the Live talk model | OpenAI or Google | Your voice and the conversation while a live talk is open, with your own API key |
| You use voice input or reading aloud on Android | The speech service set on your phone | Your voice while the microphone is on; the text that is read aloud |

With the local AI model, your texts never leave your computer. Once the speech recognition model is downloaded, your voice does not leave it either; recordings are turned into text in memory and are not saved. The Android app has no local model and always uses the AI service you set up.

On its free tier, Google may use what you send to Gemini to improve its products; see its [API terms](https://ai.google.dev/gemini-api/terms).

These services have their own privacy policies: [Anthropic](https://www.anthropic.com/legal/privacy), [OpenAI](https://openai.com/policies/privacy-policy/), [Google](https://policies.google.com/privacy), [Hugging Face](https://huggingface.co/privacy), [GitHub](https://docs.github.com/site-policy/privacy-policies/github-privacy-statement).

## API keys

Your key is stored on your device only: in `%APPDATA%\Learngu\settings.json` on Windows and in the app's private storage on Android. It is sent only to the service it belongs to.

## AI call log

To measure the quality of the AI, the app keeps its AI calls and your 👍/👎 ratings in the local database. This log is never sent anywhere.

## Deleting your data

Delete a profile on the Profiles screen to remove everything in it. Delete `%APPDATA%\Learngu` (Windows) or uninstall the app (Android) to remove everything.
