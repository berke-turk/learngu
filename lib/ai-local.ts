import "server-only";
import { z } from "zod";
import type { Llama, LlamaContext, LlamaModel, ChatHistoryItem } from "node-llama-cpp";
import { localModelPathSetting } from "@/lib/settings";
import { UserError } from "@/lib/user-error";

/**
 * Yerel model (GGUF) — node-llama-cpp ile ekran kartında çalışır, ücretsizdir.
 * Model bir kez yüklenir ve sunucu açık kaldıkça bellekte kalır.
 * Çıktı, JSON şemasından üretilen bir grammar ile şemaya zorlanır.
 */

type LocalState = { llama: Llama; model: LlamaModel; context: LlamaContext; modelPath: string };

const g = globalThis as unknown as {
  localAI?: Promise<LocalState>;
  localAIQueue?: Promise<unknown>;
};

const CONTEXT_SIZE = 8192;
const THINK_TOKENS = Number(process.env.LOCAL_THINK_TOKENS ?? 0);

/** Ekran kartı arka ucu (CUDA / Vulkan / Metal varsa otomatik); kurulum ekranı da kullanır. */
export async function getSharedLlama(): Promise<Llama> {
  const gl = globalThis as unknown as { llama?: Promise<Llama> };
  gl.llama ??= import("node-llama-cpp").then(({ getLlama }) => getLlama());
  return gl.llama;
}

async function load(modelPath: string): Promise<LocalState> {
  const llama = await getSharedLlama();
  const model = await llama.loadModel({ modelPath });
  const context = await model.createContext({ contextSize: CONTEXT_SIZE });
  console.log(`[ai-local] Model yüklendi: ${modelPath} (gpu: ${llama.gpu})`);
  return { llama, model, context, modelPath };
}

const disposed = new WeakSet<LocalState>();

async function getState() {
  const modelPath = localModelPathSetting();
  if (!modelPath) {
    throw new UserError("noModel", 503);
  }
  const current = g.localAI ? await g.localAI.catch(() => null) : null;
  if (current && current.modelPath !== modelPath) {
    // Kurulum ekranında başka model seçildi: eskisini bellekten at (aynı anda gelen iki istek iki kez atmasın)
    if (!disposed.has(current)) {
      disposed.add(current);
      g.localAI = undefined;
      await enqueue(async () => {
        await current.context.dispose();
        await current.model.dispose();
      });
    }
  }
  g.localAI ??= load(modelPath).catch((err) => {
    g.localAI = undefined; // bir sonraki istekte tekrar denensin
    throw err;
  });
  return g.localAI;
}

/** Tek GPU, tek bağlam: istekleri sırayla çalıştır. */
function enqueue<T>(task: () => Promise<T>): Promise<T> {
  const run = (g.localAIQueue ?? Promise.resolve()).then(task, task);
  g.localAIQueue = run.catch(() => undefined);
  return run;
}

/** Modeli önden yükle; hata ilk gerçek istekte gösterilir. */
export function warmLocal() {
  getState().catch(() => undefined);
}

/** API'ye geçilince modeli bellekten at (yaklaşık 5 GB). Süren istek varsa önce o biter. */
export function releaseLocal() {
  const state = g.localAI;
  if (!state) return;
  g.localAI = undefined;
  state
    .then((s) => {
      if (disposed.has(s)) return;
      disposed.add(s);
      return enqueue(async () => {
        await s.context.dispose();
        await s.model.dispose();
      });
    })
    .catch(() => undefined);
}

export type LocalMessage = { role: "user" | "assistant"; content: string };

export async function callLocal<S extends z.ZodType>(opts: {
  system?: string;
  history: LocalMessage[];
  prompt: string;
  schema: S;
  maxTokens: number;
}): Promise<z.infer<S>> {
  const { LlamaChatSession } = await import("node-llama-cpp");
  const { llama, context } = await getState();

  // Zod şeması → JSON Schema → GBNF grammar (model şema dışına çıkamaz)
  const jsonSchema = z.toJSONSchema(opts.schema) as Record<string, unknown>;
  delete jsonSchema.$schema;
  const grammar = await llama.createGrammarForJsonSchema(
    jsonSchema as Parameters<Llama["createGrammarForJsonSchema"]>[0],
  );

  const generate = async (retry: boolean) => {
    const sequence = context.getSequence();
    try {
      const session = new LlamaChatSession({ contextSequence: sequence });
      const history: ChatHistoryItem[] = [];
      if (opts.system) history.push({ type: "system", text: opts.system });
      for (const m of opts.history) {
        history.push(
          m.role === "user" ? { type: "user", text: m.content } : { type: "model", response: [m.content] },
        );
      }
      session.setChatHistory(history);

      const text = await session.prompt(opts.prompt, {
        grammar,
        maxTokens: opts.maxTokens + THINK_TOKENS,
        // Qwen3 "düşünme" bütçesi: 0 = kapalı (hızlı); 500–1500 = daha isabetli ama yavaş
        budgets: { thoughtTokens: THINK_TOKENS },
        temperature: retry ? 0.6 : 0.4,
        ...(retry ? { repeatPenalty: { lastTokens: 96, penalty: 1.2 } } : {}),
      });

      let json: unknown;
      try {
        json = JSON.parse(text);
      } catch {
        throw new Error("Yerel model cevabı yarıda bıraktı.");
      }
      const parsed = opts.schema.safeParse(json);
      if (!parsed.success) throw new Error(`Yerel model şemaya uymayan cevap verdi: ${parsed.error.message}`);
      return parsed.data as z.infer<S>;
    } finally {
      sequence.dispose();
    }
  };

  // Model ara sıra aynı kelimeye takılıp cevabı yarıda bırakıyor: tekrarı cezalandırarak bir kez daha denenir
  return enqueue(() =>
    generate(false).catch((err: Error) => {
      console.warn("[ai-local] cevap kullanılamadı, bir kez daha deneniyor:", err.message);
      return generate(true);
    }),
  );
}
