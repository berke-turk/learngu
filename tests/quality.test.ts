import assert from "node:assert/strict";
import fs from "node:fs";
import { test } from "node:test";
import { isLocalRequest } from "@/lib/auth";
import { findRuleProblems, normalize, repairBlank, sanitize } from "@/lib/lesson-quality";
import { looksTurkish } from "@/lib/prompts/lang";
import { getLanguage } from "@/lib/languages";
import { locateSelection } from "@/lib/prompts/translate";
import { compareVersions, pickUpdate } from "../electron/updater.mjs";

test("boşluğun yanında tekrar eden cevap temizlenir (Latin dışı harflerle de)", () => {
  assert.equal(repairBlank("The feature ___ named yesterday. (name)", "was named").prompt, "The feature ___ yesterday. (name)");
  assert.equal(repairBlank("Das Haus ist ___ groß.", "sehr groß").prompt, "Das Haus ist ___.");
  assert.equal(repairBlank("Вчера он ___ написал отчёт.", "уже написал").prompt, "Вчера он ___ отчёт.");
  assert.equal(repairBlank("Ich gehe über die Straße.", "über").prompt, "Ich gehe ___ die Straße.");
  const ok = "Wir ___ gestern im Kino.";
  assert.deepEqual(repairBlank(ok, "waren"), { prompt: ok, issue: null });
});

test("karşılaştırma büyük harf, noktalama ve kısaltmaya takılmaz", () => {
  assert.equal(normalize("I haven't gone."), normalize("i have not gone"));
  assert.equal(normalize("Gestern war ich müde!"), normalize("gestern war ich müde"));
  assert.notEqual(normalize("schon"), normalize("schön"));
});

const exercise = { kind: "multiple_choice" as const, prompt: "Wir ___ müde.", options: ["sind", "bist", "ist"], answer: "sind", explanationTr: "wir → sind" };
const draft = { titleTr: "Fiiller", explanationTr: "Kısa anlatım", examples: [], exercises: [exercise] };

test("ders kontrolü: temiz ders geçer, Çince ve eksik boşluk yakalanır", () => {
  assert.deepEqual(findRuleProblems(draft, "tr"), []);
  assert.equal(findRuleProblems({ ...draft, exercises: [{ ...exercise, prompt: "Wir 是 ___ müde." }] }, "tr")[0].code, "foreign_script");
  assert.equal(findRuleProblems({ ...draft, exercises: [{ ...exercise, prompt: "Wir müde." }] }, "tr")[0].code, "no_blank");
  assert.deepEqual(sanitize({ ...draft, exercises: [{ ...exercise, options: ["bist", "ist"] }] }).issues, ["answer_not_in_options"]);
});

test("Türkçe sızıntısı yalnızca ana dil Türkçe değilken hata", () => {
  assert.equal(looksTurkish(getLanguage("es"), "bir şey için kullanılır"), true);
  assert.equal(looksTurkish(getLanguage("es"), "significa algo"), false);
  assert.equal(looksTurkish(getLanguage("tr"), "bir şey için kullanılır"), false);
});

test("seçim cümlesi işaretlenir", () => {
  assert.deepEqual(locateSelection("Hund", "Ich habe einen Hund. Er ist groß."), { sentence: "Ich habe einen ⟦Hund⟧.", whole: false });
  assert.equal(locateSelection("Er ist groß.", "Ich habe einen Hund. Er ist groß.").whole, true);
});

test("tünelden gelen istek yerel sayılmaz", () => {
  assert.equal(isLocalRequest(new Headers({ host: "127.0.0.1:3000" })), true);
  assert.equal(isLocalRequest(new Headers({ host: "evil.example" })), false);
  assert.equal(isLocalRequest(new Headers({ host: "localhost:3000", "x-forwarded-for": "203.0.113.5" })), false);
});

test("güncelleme: sürüm etiketten ve kurulum dosyasının adından okunur", () => {
  assert.equal(compareVersions("v0.2.10", "0.2.9"), 1);
  const release = (tag: string, exe: string) => ({
    tag_name: tag,
    assets: [
      { name: exe, browser_download_url: "https://x/exe", size: 1 },
      { name: "latest.yml", browser_download_url: "https://x/yml" },
    ],
  });
  assert.equal(pickUpdate(release("v0.3.0", "Learngu-Setup-0.3.0.exe"), "0.2.1")?.version, "0.3.0");
  assert.equal(pickUpdate(release("v0.3.0", "Learngu-Setup-0.3.0.exe"), "0.3.0"), null);
  // v0.2.0 etiketiyle yayımlanan 0.2.1 kurulumu: etikete bakılırsa 0.2.0 kullananlar güncellemeyi hiç görmez
  assert.equal(pickUpdate(release("v0.2.0", "Learngu-Setup-0.2.1.exe"), "0.2.0")?.version, "0.2.1");
  assert.equal(pickUpdate(release("v0.2.0", "Learngu-Setup-0.2.1.exe"), "0.2.1"), null);
});

test("kilit dosyası SQLite'ı derlemeye zorlamaz", () => {
  // npm, "gypfile: false" bilgisini kilit dosyasına yazmıyor; satır silinirse Visual Studio'su olmayan
  // Windows'ta kurulum patlar. `npm install` silerse geri ekle.
  const lock = JSON.parse(fs.readFileSync("package-lock.json", "utf8")) as { packages: Record<string, { gypfile?: boolean }> };
  assert.equal(lock.packages["node_modules/better-sqlite3"].gypfile, false);
});
