// README görsellerini üretir (docs/images). Kullanıcının verisine dokunmaz: geçici bir veritabanı,
// elle yazılmış örnek içerik ve bilgisayardaki Edge/Chrome kullanılır; yapay zekâ çağrılmaz.
//
//   npm run build
//   node scripts/screenshots.mjs            (hepsi)
//   node scripts/screenshots.mjs setup live  (yalnızca bunlar)
import { spawn } from "node:child_process";
import fs from "node:fs";
import { createRequire } from "node:module";
import os from "node:os";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const Database = createRequire(path.join(root, "package.json"))("better-sqlite3");
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "learngu-shots-"));
const dbFile = path.join(dir, "shots.db");
const PORT = 3541;
const only = process.argv.slice(2);
const BASE = `http://127.0.0.1:${PORT}`;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const browser = [
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
].find((p) => fs.existsSync(p));
if (!browser) throw new Error("Edge ya da Chrome bulunamadı");

// ── Örnek içerik ──
const T = {
  tr: { name: "Deniz", why: "'Kaffee' eril ve cümlenin nesnesi (Akkusativ): 'ein' → 'einen'.", milk: "süt", titleTr: "Berlin'de bir hafta", ex: "Metinde 'um sieben Uhr' yazıyor.", neighbours: "komşu", cosy: "rahat, sıcacık", often: "sık sık", market: "pazar", city: "şehir merkezi" },
  en: { name: "Alex", why: "'Kaffee' is masculine and the direct object (accusative): 'ein' → 'einen'.", milk: "milk", titleTr: "A week in Berlin", ex: "The text says 'um sieben Uhr'.", neighbours: "neighbour", cosy: "cosy", often: "often", market: "market", city: "city centre" },
};

function seed(id, native) {
  const t = T[native];
  const db = new Database(dbFile);
  const now = Date.now();
  const DAY = 86_400_000;
  const iso = (d) => new Date(now - d * DAY).toISOString().replace("Z", "+00:00");
  const key = (d) => {
    const x = new Date(now - d * DAY);
    return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`;
  };
  db.prepare("update Profile set createdAt=?, cefrLevel='A2', levelProgress=46, dailyGoalMinutes=90 where id=?").run(iso(40), id);
  const cards = db.prepare("select id from Card where profileId=? order by id").all(id);
  cards.forEach((c, i) => {
    if (i > 24) return;
    const due = i < 9 ? iso(0.1) : iso(-(1 + (i % 6)));
    db.prepare("update Card set state=2,reps=?,lapses=?,stability=?,difficulty=5,firstReviewedAt=?,lastReview=?,due=? where id=?").run(
      3 + (i % 4), i % 5 === 0 ? 2 : 0, 6 + i, iso(20), iso(3), due, c.id);
  });
  const s = db.prepare("insert or replace into StudySession(profileId,date,block,minutes,completed) values(?,?,?,?,1)");
  const plan = { vocab: [15, 14, 17, 12, 15, 16], lesson: [20, 18, 0, 22, 20, 19], listening: [18, 0, 21, 16, 0, 20], speaking: [22, 16, 19, 0, 24, 15], writing: [0, 15, 12, 14, 0, 16] };
  for (const [block, mins] of Object.entries(plan)) mins.forEach((m, i) => m && s.run(id, key(i + 1), block, m));
  for (let i = 7; i < 12; i++) s.run(id, key(i), "vocab", 15);
  const mk = db.prepare("insert into Mistake(profileId,original,corrected,type,explanationTr,source,createdAt,reviewStage) values(?,?,?,?,?,?,?,?)");
  const tr = native === "tr";
  const order = tr ? "Cümle zaman sözcüğüyle başlayınca fiil ikinci sırada, özneden önce gelir." : "When a sentence starts with a time word, the verb comes second, before the subject.";
  [["Gestern ich habe gearbeitet.", "Gestern habe ich gearbeitet.", "de_word_order", order],
   ["Ich helfe den Mann.", "Ich helfe dem Mann.", "de_cases", tr ? "'helfen' Dativ ister: 'der Mann' → 'dem Mann'." : "'helfen' takes the dative: 'der Mann' → 'dem Mann'."],
   ["Ich habe nicht Zeit.", "Ich habe keine Zeit.", "de_negation", tr ? "Artikelsiz isim 'kein' ile olumsuz yapılır." : "A noun without an article is negated with 'kein'."],
   ["Ich trinke ein Tee.", "Ich trinke einen Tee.", "de_cases", tr ? "'Tee' eril ve cümlenin nesnesi (Akkusativ): 'ein' → 'einen'." : "'Tee' is masculine and the direct object (accusative): 'ein' → 'einen'."],
   ["Sie hat nach Hause gegangen.", "Sie ist nach Hause gegangen.", "de_perfekt", tr ? "'gehen' hareket fiilidir: Perfekt 'sein' ile kurulur." : "'gehen' is a verb of movement: its Perfekt uses 'sein'."],
   ["Heute ich bin müde.", "Heute bin ich müde.", "de_word_order", order],
   ["mit mein Bruder", "mit meinem Bruder", "de_cases", tr ? "'mit' her zaman Dativ ister: 'mein' → 'meinem'." : "'mit' always takes the dative: 'mein' → 'meinem'."]]
    .forEach(([a, b, type, why], i) => mk.run(id, a, b, type, why, "speaking", iso(1 + i), i > 4 ? 5 : 0));
  const w = db.prepare("insert into WeeklyTest(profileId,date,questions,answers,score,levelBefore,levelAfter,counted,finishedAt) values(?,?,'[]','[]',?,?,?,1,?)");
  [[28, 61, "A1", "A1"], [21, 74, "A1", "A1"], [14, 88, "A1", "A2"], [4, 79, "A2", "A2"]].forEach(([d, score, a, b]) => w.run(id, key(d), score, a, b, iso(d)));
  const chat = [
    { role: "assistant", content: "Hallo, herzlich willkommen! Was darf es heute sein?" },
    { role: "user", content: "Guten Tag! Ich möchte ein Kaffee mit Milch, bitte.", feedback: { usedNativeLanguage: false,
      corrections: [{ mistakeId: 1, original: "ein Kaffee", corrected: "einen Kaffee", type: "de_cases", explanationTr: t.why }],
      betterVersion: "Guten Tag! Ich hätte gern einen Kaffee mit Milch, bitte.", newWords: [{ word: "die Milch", meaningTr: t.milk, example: "Ich trinke Milch.", added: true }] } },
    { role: "assistant", content: "Sehr gern! Möchten Sie den Kaffee hier trinken oder mitnehmen?" },
  ];
  const conv = db.prepare("insert into Conversation(profileId,scenario,messages,updatedAt) values(?,?,?,?)").run(id, "coffee_shop", JSON.stringify(chat), iso(0)).lastInsertRowid;
  const fix = (mistakeId, original, corrected, type, explanationTr) => ({ mistakeId, original, corrected, type, explanationTr, flaggedWrong: false });
  const said = (content, betterVersion, corrections) => ({ role: "user", content, feedback: { usedNativeLanguage: false, corrections, betterVersion, newWords: [] } });
  const live = [
    { role: "assistant", content: "Hallo! Worüber möchtest du heute sprechen?" },
    said("Gestern ich war im Kino mit mein Bruder.", "Gestern war ich im Kino mit meinem Bruder.", [
      fix(6, "Gestern ich war", "Gestern war ich", "de_word_order", native === "tr" ? "Cümle zaman sözcüğüyle başlayınca fiil ikinci sırada, özneden önce gelir." : "When a sentence starts with a time word, the verb comes second, before the subject."),
      fix(7, "mit mein Bruder", "mit meinem Bruder", "de_cases", native === "tr" ? "'mit' her zaman Dativ ister: 'mein' → 'meinem'." : "'mit' always takes the dative: 'mein' → 'meinem'."),
    ]),
    { role: "assistant", content: "Oh, schön! Welchen Film habt ihr gesehen?" },
    said("Wir haben einen lustigen Film gesehen. Er war sehr gut!", "Wir haben einen lustigen Film gesehen. Er war sehr gut!", []),
    { role: "assistant", content: "Das klingt toll. Geht ihr oft zusammen ins Kino?" },
  ];
  db.prepare("insert into Conversation(profileId,scenario,kind,messages,feedbackSummary,updatedAt) values(?,?,'live',?,?,?)").run(id, "free_talk", JSON.stringify(live),
    JSON.stringify({ seconds: 254, words: 18, newWords: [{ word: "lustig", meaningTr: native === "tr" ? "komik, eğlenceli" : "funny", example: "Der Film ist lustig.", added: true }, { word: "zusammen", meaningTr: native === "tr" ? "birlikte" : "together", example: "Wir kochen zusammen.", added: true }] }), iso(0));
  const reading = {
    draft: {
      titleEn: "Eine Woche in Berlin", titleTr: t.titleTr,
      paragraphs: [
        "Lena wohnt seit drei Monaten in Berlin. Ihre Wohnung ist klein, aber gemütlich. Jeden Morgen steht sie um sieben Uhr auf und fährt mit dem Fahrrad zur Arbeit. Ihre Nachbarn sind sehr nett und helfen ihr oft.",
        "Am Samstag geht sie auf den Markt und kauft frisches Obst. Danach trifft sie eine Freundin in der Innenstadt. Sie trinken zusammen Kaffee und sprechen nur Deutsch. Das ist am Anfang schwer, aber es macht Spaß.",
      ],
      questions: [
        { part: "listening", question: "Wann steht Lena auf?", options: ["Um sechs Uhr", "Um sieben Uhr", "Um acht Uhr"], answer: "Um sieben Uhr", explanationTr: t.ex },
        { part: "listening", question: "Wie fährt Lena zur Arbeit?", options: ["Mit dem Fahrrad", "Mit dem Bus", "Mit dem Auto"], answer: "Mit dem Fahrrad", explanationTr: "'mit dem Fahrrad'" },
        { part: "reading", question: "Was kauft Lena auf dem Markt?", options: ["Brot", "Obst", "Kaffee"], answer: "Obst", explanationTr: "'frisches Obst'" },
        { part: "reading", question: "Richtig oder falsch: Lenas Wohnung ist groß.", options: ["Richtig", "Falsch"], answer: "Falsch", explanationTr: "'klein, aber gemütlich'" },
      ],
      keyWords: [["der Nachbar", t.neighbours], ["gemütlich", t.cosy], ["oft", t.often], ["der Markt", t.market], ["die Innenstadt", t.city]].map(([word, meaningTr]) => ({ word, meaningTr })),
    },
    voice: "af_heart", flags: [], added: [0], revealed: true,
    answers: { 0: { given: "Um sieben Uhr", correct: true, answer: "Um sieben Uhr", explanationTr: t.ex }, 1: { given: "Mit dem Fahrrad", correct: true, answer: "Mit dem Fahrrad", explanationTr: "'mit dem Fahrrad'" } },
  };
  db.prepare("insert into Reading(profileId,date,level,topic,content) values(?,?,'A2','living_abroad',?)").run(id, key(0), JSON.stringify(reading));
  db.prepare("insert into Writing(profileId,date,level,task,text,result,score) values(?,?,'A2','weekend',?,?,67)").run(id, key(0), "x", JSON.stringify({
    sentences: [
      { original: "Am Samstag bin ich ins Kino gegangen.", corrected: "Am Samstag bin ich ins Kino gegangen.", errors: [] },
      { original: "Der Film war sehr gut und ich habe viel gelacht.", corrected: "Der Film war sehr gut und ich habe viel gelacht.", errors: [] },
      { original: "Danach wir haben Pizza gegessen.", corrected: "Danach haben wir Pizza gegessen.", errors: [{ mistakeId: 1, type: "de_word_order", original: "Danach wir haben", corrected: "Danach haben wir",
        explanationTr: native === "tr" ? "Cümle 'Danach' ile başlıyor: fiil ikinci sırada, özneden önce gelir." : "The sentence starts with 'Danach': the verb comes second, before the subject." }] },
    ],
    review: { taskDone: true, strengthTr: native === "tr" ? "Geçmiş zamanı (Perfekt) 'sein' ve 'haben' ile doğru kurdun." : "You formed the past tense correctly with both 'sein' and 'haben'.",
      nextStepTr: native === "tr" ? "Cümleye bir zaman sözcüğüyle başlayınca fiilin yerine dikkat et." : "Watch the verb position when a sentence starts with a time word.",
      naturalVersion: "Am Samstag war ich im Kino. Der Film war super, wir haben viel gelacht. Danach waren wir noch Pizza essen." },
  }));
  db.close();
  return conv;
}

// ── Tarayıcı (Chrome DevTools Protocol) ──
async function connect() {
  const profile = path.join(dir, "browser");
  const child = spawn(browser, ["--headless=new", "--remote-debugging-port=9333", `--user-data-dir=${profile}`, "--no-first-run", "--hide-scrollbars", "about:blank"], { stdio: "ignore" });
  let target;
  for (let i = 0; i < 50 && !target; i++) {
    await wait(200);
    target = await fetch("http://127.0.0.1:9333/json/list").then((r) => r.json()).then((l) => l.find((x) => x.type === "page")).catch(() => null);
  }
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((r) => (ws.onopen = r));
  let id = 0;
  const pending = new Map();
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.id) pending.get(m.id)?.(m.result ?? m);
  };
  const send = (method, params = {}) => new Promise((r) => (pending.set(++id, r), ws.send(JSON.stringify({ id, method, params }))));
  const run = async (expression) => (await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true })).result?.value;
  return { child, send, run };
}

const api = (cookie, method, url, body) =>
  fetch(BASE + url, { method, headers: { "Content-Type": "application/json", Cookie: cookie }, body: body && JSON.stringify(body) }).then((r) => r.json());

process.env.DATABASE_URL = `file:${dbFile.replaceAll("\\", "/")}`;
{
  const db = new Database(dbFile);
  const m = path.join(root, "prisma", "migrations");
  for (const d of fs.readdirSync(m).sort()) if (fs.statSync(path.join(m, d)).isDirectory()) db.exec(fs.readFileSync(path.join(m, d, "migration.sql"), "utf8"));
  db.close();
}
const fakeModel = path.join(dir, "Qwen3-8B-Q4_K_M.gguf");
fs.writeFileSync(fakeModel, "");
// Konuşma tanıma modeli bu bilgisayarda varsa "indir" kartı yerine hazır hali görünsün
const whisper = path.join("onnx-community", "whisper-small");
const cached = path.join(root, ".cache", "hf", whisper);
if (fs.existsSync(cached)) fs.cpSync(cached, path.join(dir, "cache", "hf", whisper), { recursive: true });
const server = spawn(process.execPath, [path.join(root, "node_modules/next/dist/bin/next"), "start", "-H", "127.0.0.1", "-p", String(PORT)], {
  cwd: root, stdio: "ignore", env: { ...process.env, LEARNGU_DATA_DIR: dir, AI_PROVIDER: "local", LOCAL_MODEL_PATH: fakeModel },
});
let page;
try {
  for (let i = 0; i < 60; i++) if (await fetch(`${BASE}/api/health`).then((r) => r.ok).catch(() => false)) break; else await wait(250);
  page = await connect();
  await page.send("Page.enable");
  const out = path.join(root, "docs", "images");
  for (const native of ["en", "tr"]) {
    const { id } = await api("", "POST", "/api/profiles", { name: T[native].name, avatar: "🦊", nativeLanguage: native, targetLanguage: "de" });
    const cookie = `lg_profile=${id}`;
    await api(cookie, "POST", "/api/placement/self", { level: "A2" });
    await api(cookie, "POST", "/api/cards/core", { count: 20 });
    await api(cookie, "POST", "/api/cards/core", { count: 10 });
    const lesson = await api(cookie, "POST", "/api/lesson", { topic: "de_word_order" });
    await api(cookie, "POST", `/api/lesson/${lesson.id}/answer`, { index: 1, answer: "hat" });
    const conv = seed(id, native);
    await page.send("Network.setCookie", { name: "lg_profile", value: String(id), url: BASE });
    const shot = async (name, url, { w = 1200, h = 800, before, after, dark, wait: settle = 1100 } = {}) => {
      if (only.length && !only.includes(name)) return;
      await page.send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1.5, mobile: w < 600 });
      await page.send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-color-scheme", value: dark ? "dark" : "light" }] });
      if (before) await page.run(before);
      await page.send("Page.navigate", { url: BASE + url });
      await wait(settle);
      if (after) {
        await page.run(after);
        await wait(700);
      }
      const { data } = await page.send("Page.captureScreenshot", { format: "png" });
      fs.writeFileSync(path.join(out, `${native}-${name}.png`), Buffer.from(data, "base64"));
      console.log(`✓ ${native}-${name}.png`);
    };
    await shot("today", "/");
    await shot("today-dark", "/", { dark: true });
    await shot("today-phone", "/", { w: 390, h: 844 });
    await shot("words", "/cards/words");
    await shot("typing", "/cards", { h: 720 });
    await shot("lesson", "/lesson", { after: "document.querySelector('[aria-expanded]')?.click()" });
    await shot("read", "/read", { after: "[...document.querySelectorAll('h2')].at(-3)?.scrollIntoView()" });
    await shot("speak", "/speak");
    await shot("chat", "/speak", { before: `sessionStorage.setItem('speak.active','${conv}')` });
    await page.run("sessionStorage.clear()");
    await shot("live", "/live", { h: 720, wait: 2500 });
    await shot("live-review", "/live", { h: 900, after: "document.querySelector('main ul li button, main li button')?.click()" });
    await shot("setup", "/setup", { h: 1320, wait: 4000 });
    await shot("mistakes", "/mistakes", { h: 640 });
    await shot("write", "/write", { after: "[...document.querySelectorAll('main section li button')][0]?.click()" });
    await shot("test", "/test", { h: 640 });
    await shot("progress", "/progress", { h: 1240 });
    await shot("profiles", `/profiles?edit=${id}`, { h: 1000 });
  }
} finally {
  // Edge/Chrome kendini alt süreçlere böler: süreci öldürmek yetmez, tarayıcıya "kapan" denir
  if (page) await Promise.race([page.send("Browser.close"), wait(2000)]);
  server.kill();
  await wait(1500);
  try {
    fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 500 });
  } catch {
    console.warn(`Geçici klasör silinemedi (tarayıcı hâlâ kapanıyor olabilir): ${dir}`);
  }
}
process.exit(0);
