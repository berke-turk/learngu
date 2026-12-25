/**
 * İndirilebilen yerel modeller ve bu bilgisayara uygunlukları (saf; istemci ve sunucu paylaşır).
 *
 * vramGB: 8192 belirteçlik bağlamla modelin tamamı ekran kartındayken gereken bellek (GiB). Modeller indirilmeden,
 * dosya başlığından hesaplandı: npx node-llama-cpp inspect estimate <uri> --contextSize 8192 --gpuLayers max
 *
 * score: üreticinin yayımladığı MMMLU puanı (çok dilli bilgi testi, 100 üzerinden; düşünme açıkken). Learngu'nun
 * kendi ölçümü değildir: burada modeller sıkıştırılmış ve düşünmeden çalışır, testte Türkçe ve Rusça yoktur.
 *   Gemma 4: https://ai.google.dev/gemma/docs/core/model_card_4
 *   Qwen3.5: https://huggingface.co/Qwen/Qwen3.5-9B · Qwen3: https://arxiv.org/abs/2505.09388 (Tablo 17)
 */
export const LOCAL_MODELS = [
  {
    id: "gemma-4-e2b",
    label: "Gemma 4 E2B",
    uri: "hf:google/gemma-4-E2B-it-qat-q4_0-gguf/gemma-4-E2B_q4_0-it.gguf",
    file: "gemma-4-E2B_q4_0-it.gguf",
    sizeGB: 3.35,
    vramGB: 1.9,
    cardGB: 4,
    ramGB: 8,
    score: 67.4,
    speed: "fast",
    tested: false,
  },
  {
    id: "gemma-4-e4b",
    label: "Gemma 4 E4B",
    uri: "hf:google/gemma-4-E4B-it-qat-q4_0-gguf/gemma-4-E4B_q4_0-it.gguf",
    file: "gemma-4-E4B_q4_0-it.gguf",
    sizeGB: 5.15,
    vramGB: 3.4,
    cardGB: 6,
    ramGB: 16,
    score: 76.6,
    speed: "fast",
    tested: false,
  },
  {
    id: "qwen3.5-4b",
    label: "Qwen3.5 4B",
    uri: "hf:ggml-org/Qwen3.5-4B-GGUF/Qwen3.5-4B-Q4_K_M.gguf",
    file: "Qwen3.5-4B-Q4_K_M.gguf",
    sizeGB: 3.03,
    vramGB: 3.6,
    cardGB: 6,
    ramGB: 8,
    score: 76.1,
    speed: "fast",
    tested: false,
  },
  {
    id: "qwen3-4b",
    label: "Qwen3 4B",
    uri: "hf:Qwen/Qwen3-4B-GGUF/Qwen3-4B-Q4_K_M.gguf",
    file: "Qwen3-4B-Q4_K_M.gguf",
    sizeGB: 2.5,
    vramGB: 3.8,
    cardGB: 6,
    ramGB: 8,
    score: 69.8,
    speed: "fast",
    tested: true,
  },
  {
    id: "qwen3.5-9b",
    label: "Qwen3.5 9B",
    // Qwen bu boyun GGUF dosyasını yayımlamıyor; en çok kullanılan çeviri
    uri: "hf:unsloth/Qwen3.5-9B-GGUF/Qwen3.5-9B-Q4_K_M.gguf",
    file: "Qwen3.5-9B-Q4_K_M.gguf",
    sizeGB: 5.68,
    vramGB: 5.6,
    cardGB: 8,
    ramGB: 16,
    score: 81.2,
    speed: "medium",
    tested: false,
  },
  {
    id: "qwen3-8b",
    label: "Qwen3 8B",
    uri: "hf:Qwen/Qwen3-8B-GGUF/Qwen3-8B-Q4_K_M.gguf",
    file: "Qwen3-8B-Q4_K_M.gguf",
    sizeGB: 5.03,
    vramGB: 5.8,
    cardGB: 8,
    ramGB: 16,
    score: 74.4,
    speed: "medium",
    tested: true,
  },
  {
    id: "gemma-4-12b",
    label: "Gemma 4 12B",
    uri: "hf:google/gemma-4-12B-it-qat-q4_0-gguf/gemma-4-12b-it-qat-q4_0.gguf",
    file: "gemma-4-12b-it-qat-q4_0.gguf",
    sizeGB: 6.98,
    vramGB: 7.7,
    cardGB: 10,
    ramGB: 16,
    score: 83.4,
    speed: "medium",
    tested: false,
  },
  {
    id: "gemma-4-26b",
    label: "Gemma 4 26B",
    uri: "hf:google/gemma-4-26B-A4B-it-qat-q4_0-gguf/gemma-4-26B_q4_0-it.gguf",
    file: "gemma-4-26B_q4_0-it.gguf",
    sizeGB: 14.44,
    vramGB: 14.5,
    cardGB: 16,
    ramGB: 32,
    score: 86.3,
    // Her kelimede 26 milyar parametrenin yalnızca 4 milyarı çalışır (Google: 4B model kadar hızlı)
    speed: "fast",
    tested: false,
  },
] as const satisfies readonly LocalModel[];

export type LocalModel = {
  id: string;
  label: string;
  uri: string;
  file: string;
  /** İndirme boyutu (10^9 bayt) */
  sizeGB: number;
  vramGB: number;
  /** Rahat çalışacağı ekran kartı belleği */
  cardGB: number;
  /** Ekran kartı olmadan gereken bilgisayar belleği */
  ramGB: number;
  score: number;
  /** Boyuta göre tahmin, ölçüm değil */
  speed: Speed;
  /** Learngu'nun kendi görevleriyle denendi mi; denenmeyen model önerilmez */
  tested: boolean;
};

export type Speed = "fast" | "medium" | "slow";
export type LocalModelId = (typeof LOCAL_MODELS)[number]["id"];

export type Hardware = {
  /** "cuda" | "vulkan" | "metal"; yoksa null */
  gpu: string | null;
  /** Kartların adı; bilinmiyorsa boş */
  gpuName: string;
  /** Ekran kartının kendi belleği; işlemciyle paylaşılan bellek sayılmaz (Apple'da ortak bellek) */
  vramGB: number;
  ramGB: number;
};

/** Masaüstü ve diğer programlar da ekran kartı belleği kullanır. */
const RESERVED_GB = 1;
const SYSTEM_GB = 6;

/** Modelin tamamen ekran kartında çalışması için gereken bellek, masaüstünün payı dahil. */
export const memoryNeed = (m: Pick<LocalModel, "vramGB">) => m.vramGB + RESERVED_GB;

/**
 * Motorun bildirdiği toplama, işlemcinin içindeki grafik biriminin paylaşılan belleği de dahildir
 * (12 GB kart + dahili grafik = 19,5 GB). Sığma hesabında yalnızca kartın kendi belleği sayılır.
 */
export function dedicatedVram(gpu: string | null, totalGB: number, sharedGB: number): number {
  if (!gpu) return 0;
  if (gpu === "metal") return totalGB; // Apple: ortak bellek zaten hızlı
  const own = totalGB - sharedGB;
  return own >= 1 ? own : 0;
}

/** gpu: tamamı ekran kartında · partial: bir kısmı işlemcide · cpu: yalnızca işlemcide · no: bellek yetmez */
export type Fit = "gpu" | "partial" | "cpu" | "no";

export function fitOf(m: Pick<LocalModel, "vramGB" | "ramGB">, hw: Pick<Hardware, "vramGB" | "ramGB">): Fit {
  if (hw.vramGB >= memoryNeed(m)) return "gpu";
  // Karta sığmayan kısım bilgisayarın belleğine taşar; işletim sistemi ve uygulama da yer ister
  if (hw.vramGB > 0 && hw.ramGB >= memoryNeed(m) - hw.vramGB + SYSTEM_GB) return "partial";
  // 16 GB'lık bilgisayar, dahili grafiğe ayrılan pay yüzünden 14–15 GB bildirir
  return hw.ramGB >= m.ramGB * 0.85 ? "cpu" : "no";
}

export function speedOn(m: Pick<LocalModel, "vramGB" | "ramGB" | "speed">, hw: Pick<Hardware, "vramGB" | "ramGB">): Speed {
  return fitOf(m, hw) === "gpu" ? m.speed : "slow";
}

/** Denenmiş modeller içinde kartına tamamen sığan en iyisi; hiçbiri sığmıyorsa en hafifi. */
export function recommendModel(hw: Pick<Hardware, "vramGB" | "ramGB">): LocalModelId {
  const tested = LOCAL_MODELS.filter((m) => m.tested);
  const fits = tested.filter((m) => fitOf(m, hw) === "gpu").sort((a, b) => b.score - a.score);
  return (fits[0] ?? [...tested].sort((a, b) => a.sizeGB - b.sizeGB)[0]).id;
}

/** İndirici dosya adının başına kaynağı ekler: "hf_Qwen_Qwen3-8B-Q4_K_M.gguf". İki ad da aynı modeldir. */
export function isModelFile(name: string, m: Pick<LocalModel, "file">): boolean {
  return name === m.file || (name.startsWith("hf_") && name.endsWith(`_${m.file}`));
}
