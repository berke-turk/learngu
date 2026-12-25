import assert from "node:assert/strict";
import { test } from "node:test";
import { en } from "@/lib/i18n/messages/en";
import { tr } from "@/lib/i18n/messages/tr";
import { LOCAL_MODELS, dedicatedVram, fitOf, isModelFile, memoryNeed, recommendModel, speedOn } from "@/lib/local-models";

const model = (id: string) => LOCAL_MODELS.find((m) => m.id === id)!;

test("her yerel modelin açıklaması iki dilde de var ve bilgileri tutarlı", () => {
  assert.equal(new Set(LOCAL_MODELS.map((m) => m.id)).size, LOCAL_MODELS.length);
  for (const m of LOCAL_MODELS) {
    assert.ok(tr.setup.models[m.id], `tr: ${m.id}`);
    assert.ok(en.setup.models[m.id], `en: ${m.id}`);
    assert.ok(m.uri.endsWith(`/${m.file}`), m.id);
    // Önerilen kart, modeli tamamen taşıyabilmeli
    assert.equal(fitOf(m, { vramGB: m.cardGB, ramGB: 16 }), "gpu", m.id);
  }
});

test("indirilen dosya, indiricinin eklediği önekle de tanınır", () => {
  assert.ok(isModelFile("hf_Qwen_Qwen3-8B-Q4_K_M.gguf", model("qwen3-8b")));
  assert.ok(isModelFile("Qwen3-8B-Q4_K_M.gguf", model("qwen3-8b")));
  assert.ok(isModelFile("hf_google_gemma-4-E2B-it-qat-q4_0-gguf_gemma-4-E2B_q4_0-it.gguf", model("gemma-4-e2b")));
  // Yarım kalan indirme ve başka modeller sayılmaz
  assert.equal(isModelFile("hf_Qwen_Qwen3-8B-Q4_K_M.gguf.ipull", model("qwen3-8b")), false);
  assert.equal(isModelFile("benim_Qwen3-8B-Q4_K_M.gguf", model("qwen3-8b")), false);
  const files = LOCAL_MODELS.map((m) => m.file);
  for (const m of LOCAL_MODELS) assert.deepEqual(files.filter((f) => isModelFile(`hf_x_${f}`, m)), [m.file]);
});

test("ekran kartı belleğine işlemciyle paylaşılan bellek katılmaz", () => {
  assert.ok(Math.abs(dedicatedVram("vulkan", 19.5, 7.8) - 11.7) < 0.01);
  assert.equal(dedicatedVram("vulkan", 8, 8), 0); // yalnızca dahili grafik
  assert.equal(dedicatedVram("metal", 16, 16), 16); // Apple: ortak bellek
  assert.equal(dedicatedVram(null, 0, 0), 0);
});

test("uygunluk: tam sığar, kısmen sığar, yalnızca işlemci, yetmez", () => {
  const m = model("gemma-4-12b");
  assert.equal(memoryNeed(m), 8.7);
  assert.equal(fitOf(m, { vramGB: 11.7, ramGB: 32 }), "gpu");
  assert.equal(fitOf(m, { vramGB: 8, ramGB: 16 }), "partial");
  assert.equal(fitOf(m, { vramGB: 0, ramGB: 14 }), "cpu"); // 16 GB'ın bir kısmı dahili grafikte
  assert.equal(fitOf(m, { vramGB: 0, ramGB: 8 }), "no");
  // Karta sığmayan kısım RAM'e taşar: 16 GB'lık bilgisayarda 12 GB kartla çalışır, 4 GB kartla yetmez
  assert.equal(fitOf(model("gemma-4-26b"), { vramGB: 11.7, ramGB: 15 }), "partial");
  assert.equal(fitOf(model("gemma-4-26b"), { vramGB: 4, ramGB: 16 }), "no");
  assert.equal(speedOn(model("gemma-4-26b"), { vramGB: 12, ramGB: 32 }), "slow");
});

test("yalnızca Learngu'da denenmiş model önerilir", () => {
  assert.equal(recommendModel({ vramGB: 12, ramGB: 32 }), "qwen3-8b");
  assert.equal(recommendModel({ vramGB: 6, ramGB: 16 }), "qwen3-4b");
  assert.equal(recommendModel({ vramGB: 0, ramGB: 16 }), "qwen3-4b");
  for (const vramGB of [0, 4, 6, 8, 12, 24]) assert.ok(model(recommendModel({ vramGB, ramGB: 32 })).tested);
});
