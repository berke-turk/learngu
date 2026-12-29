import assert from "node:assert/strict";
import { test } from "node:test";
import { apiProfiles, withApi } from "@/lib/ai-config";
import { Transcript } from "@/lib/live-engines/transcript";
import { TurnDetector, type TurnEvent } from "@/lib/live-engines/turns";
import { fromBase64, toBase64 } from "@/lib/live-engines/gemini";
import { trimReply } from "@/lib/live-reply";
import { cleanTranscript, decodeWav, encodeWav, hasSpeech, resample } from "@/lib/stt-filter";

const RATE = 48_000;
/** 20 ms'lik parçalar halinde verilen süre kadar ses */
function sound(ms: number, level: number) {
  return Array.from({ length: ms / 20 }, () => Float32Array.from({ length: RATE / 50 }, (_, i) => level * Math.SQRT2 * Math.sin(i / 7)));
}
const feed = (d: TurnDetector, frames: Float32Array[]) => frames.map((f) => d.push(f)).filter((e): e is TurnEvent => e !== null);

test("tur: düşünme molası sözü bölmez, uzun sessizlik bitirir", () => {
  const d = new TurnDetector(RATE, { silenceMs: 1500 });
  const events = feed(d, [...sound(500, 0.001), ...sound(800, 0.1), ...sound(1200, 0.001), ...sound(600, 0.1), ...sound(1600, 0.001)]);
  assert.deepEqual(events.map((e) => e.type), ["start", "end"]);
  const end = events[1];
  assert.ok(end.type === "end");
  // Baş kırpılmaz: konuşmadan önceki kısa parça da kayıttadır
  assert.ok(end.audio.length / RATE > 0.8 + 1.2 + 0.6 + 1.4 && end.audio.length / RATE < 4.7);
});

test("tur: tık sesi mesaj olmaz, sessizlikte hiçbir şey olmaz", () => {
  const d = new TurnDetector(RATE, { silenceMs: 1000 });
  assert.deepEqual(feed(d, sound(5000, 0.002)), []);
  assert.deepEqual(feed(d, [...sound(100, 0.1), ...sound(1200, 0.001)]).map((e) => e.type), ["start", "cancel"]);
});

test("tur: sabit fan gürültüsüne alışır, üstündeki konuşmayı duyar", () => {
  const d = new TurnDetector(RATE, { silenceMs: 1000 });
  feed(d, sound(12_000, 0.011));
  const events = feed(d, [...sound(800, 0.12), ...sound(1200, 0.011)]);
  assert.deepEqual(events.map((e) => e.type), ["start", "end"]);
});

test("tur: bas-konuşta sessiz basış gönderilmez", () => {
  const d = new TurnDetector(RATE, { silenceMs: 60_000 });
  d.begin();
  feed(d, sound(600, 0.001));
  assert.equal(d.finish()?.type, "cancel");
  d.begin();
  feed(d, sound(600, 0.1));
  assert.equal(d.finish()?.type, "end");
});

test("wav gidiş dönüş ve yeniden örnekleme", () => {
  const a = resample(Float32Array.from({ length: 48_000 }, (_, i) => Math.sin(i / 60) * 0.5), 48_000);
  assert.equal(a.length, 16_000);
  const b = decodeWav(encodeWav(a))!;
  assert.equal(b.length, a.length);
  assert.ok(a.every((x, i) => Math.abs(x - b[i]) < 0.001));
  assert.equal(decodeWav(new ArrayBuffer(100)), null);
  assert.equal(hasSpeech(new Float32Array(16_000)), false);
  assert.equal(hasSpeech(a), true);
});

test("Whisper'ın uydurmaları atılır, gerçek cümle kalır", () => {
  for (const s of ["Thank you for watching!", "Untertitel der Amara.org-Community", "Vielen Dank fürs Zuschauen.", "Ondertitels ingediend door de Amara.org gemeenschap", "Bedankt voor het kijken!", "[Music]", " ... ", "Субтитры сделал DimaTorzok"])
    assert.equal(cleanTranscript(s), "", s);
  assert.equal(cleanTranscript(" Vielen Dank, ich nehme den Kuchen."), "Vielen Dank, ich nehme den Kuchen.");
  assert.equal(cleanTranscript("Bedankt voor het eten."), "Bedankt voor het eten.");
  assert.equal(cleanTranscript("I like it. I like it. I like it. I like it. I like it."), "I like it.");
  assert.equal(cleanTranscript("Nein, nein, das ist gut."), "Nein, nein, das ist gut.");
});

test("cevap kısalır, eski cümleler tekrarlanmaz, soru kalır", () => {
  const earlier = ["Der Kuchen ist sehr lecker. Was für eine Größe?"];
  assert.equal(trimReply("Der Apfelkuchen kostet 3 Euro. Der Kuchen ist sehr lecker. Was für eine Größe?", earlier), "Der Apfelkuchen kostet 3 Euro.");
  assert.equal(trimReply("Ja. Gut. Eins ist hier. Zwei ist da. Möchten Sie noch etwas?", []), "Ja. Gut. Möchten Sie noch etwas?");
  assert.equal(trimReply("Der Kuchen ist sehr lecker.", earlier), "");
  assert.equal(trimReply("*lacht* Toll! 🎉", []), "Toll!");
});

test("döküm sırası: geç gelen öğrenci sözü cevabın önüne girer", () => {
  const g = new Transcript([]);
  g.addCoach("Hallo!");
  g.endTurn();
  g.addCoach("Schön, ");
  g.addUser("Mir geht es ");
  g.addCoach("und warum?");
  g.addUser("gut.");
  g.endTurn();
  assert.deepEqual(g.messages.map((m) => m.content), ["Hallo!", "Mir geht es gut.", "Schön, und warum?"]);

  const o = new Transcript([{ role: "assistant", content: "Eski" }, { role: "user", content: "Söz" }]);
  o.byId("u1", "user");
  o.byId("a1", "assistant", { append: "Ja" });
  assert.equal(o.waiting, true);
  o.byId("u1", "user", { text: "Kommst du?" });
  o.byId("a1", "assistant", { text: "Ja, klar." });
  assert.equal(o.waiting, false);
  assert.deepEqual(o.messages.map((m) => m.content), ["Eski", "Söz", "Kommst du?", "Ja, klar."]);
});

test("Gemini sesi: 16 bit PCM gidiş dönüş", () => {
  const a = Float32Array.from([0, 0.5, -0.5, 1, -1]);
  assert.ok(fromBase64(toBase64(a)).every((x, i) => Math.abs(x - a[i]) < 0.001));
});

test("ayarlar: servis değiştirmek diğerinin anahtarını silmez, eski biçim taşınır", () => {
  const old = { openaiPreset: "openai" as const, openaiBaseUrl: "https://api.openai.com/v1", openaiModel: "gpt-5-mini", openaiKey: "sk-1" };
  assert.deepEqual(apiProfiles(old).openai, { baseUrl: "https://api.openai.com/v1", model: "gpt-6-luna", key: "sk-1" });
  assert.equal(apiProfiles(old).gemini.key, "");
  const both = { ...old, ...withApi(old, "gemini", { key: "g-1" }) };
  assert.equal(apiProfiles(both).openai.key, "sk-1");
  assert.equal(apiProfiles(both).gemini.key, "g-1");
});

test("ayarlar: özel adres değişince anahtar yeni sunucuya gitmez", () => {
  const s = withApi({}, "custom", { baseUrl: "https://a.example/v1", model: "m", key: "secret" });
  assert.equal(apiProfiles({ ...s, ...withApi(s, "custom", { model: "m2" }) }).custom.key, "secret");
  assert.equal(apiProfiles(withApi(s, "custom", { baseUrl: "https://b.example/v1" })).custom.key, "");
});
