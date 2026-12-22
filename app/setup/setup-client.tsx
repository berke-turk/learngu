"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { Check } from "lucide-react";
import { useT } from "@/components/i18n-provider";
import { Logo } from "@/components/logo";
import { ErrorNote } from "@/components/page-header";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { API_IDS, API_PRESETS, LIVE_MODELS, type ApiId, type LiveEngine } from "@/lib/ai-config";
import { api } from "@/lib/api-client";
import type { Messages } from "@/lib/i18n";
import { LANGUAGES } from "@/lib/languages";
import type { LiveConfig } from "@/lib/live-types";
import { cn } from "@/lib/utils";

type Choice = { id: string; label: string; description: string; sizeGB: number; file: string; installed: boolean };
type ApiState = { model: string; baseUrl: string; hasKey: boolean; ready: boolean };
type SetupState = {
  needsSetup: boolean;
  /** Seçili genel model */
  active: "local" | "anthropic" | ApiId;
  apis: Record<ApiId, ApiState>;
  anthropicReady: boolean;
  modelFile: string | null;
  ownModel: string | null;
  live: { engine: LiveEngine; models: { openai: string; gemini: string } };
  /** Telefonda null */
  stt: LiveConfig["stt"];
  /** Telefonda false: model indirme gizlenir */
  localModels: boolean;
  hardware: { gpu: string | null; vramGB: number; ramGB: number; recommended: string };
  choices: Choice[];
  download: {
    status: "idle" | "downloading" | "voice" | "done" | "error" | "canceled";
    modelId?: string;
    downloadedBytes: number;
    totalBytes: number;
    etaSeconds?: number;
    error?: string;
  };
  nativeLanguage: string | null;
  guessedLanguage: string;
};
type Send = (body: Record<string, string>) => Promise<boolean>;

const GPU_NAME: Record<string, string> = { cuda: "NVIDIA (CUDA)", vulkan: "Vulkan", metal: "Apple (Metal)" };
const gb = (bytes: number) => (bytes / 1024 ** 3).toFixed(1);

function eta(t: Messages["setup"], seconds?: number) {
  if (!seconds || seconds <= 0) return "";
  if (seconds < 60) return t.secondsLeft(seconds);
  return t.minutesLeft(Math.ceil(seconds / 60));
}

export function SetupClient() {
  const t = useT().setup;
  const router = useRouter();
  const [state, setState] = useState<SetupState | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const refresh = useCallback(() => {
    api<SetupState>("/api/setup")
      .then(setState)
      .catch((e: Error) => setError(e.message));
  }, []);
  useEffect(refresh, [refresh]);

  const active = state?.download.status === "downloading" || state?.download.status === "voice" || state?.stt?.status === "downloading";
  useEffect(() => {
    if (!active) return;
    const id = setInterval(refresh, 1000);
    return () => clearInterval(id);
  }, [active, refresh]);

  const send: Send = async (body) => {
    setBusy(true);
    setError(null);
    try {
      setState(await api<SetupState>("/api/setup", { method: "POST", body: JSON.stringify(body) }));
      // Ana dil değişince arayüz dili de değişir: sunucu bileşenlerini yeniden çiz
      if (body.action === "language") router.refresh();
      return true;
    } catch (e) {
      setError((e as Error).message);
      return false;
    } finally {
      setBusy(false);
    }
  };

  // İlk açılış: ana dil henüz kayıtlı değilse tahmini kaydet (kullanıcı hemen üstte değiştirebilir)
  const savedGuess = useRef(false);
  useEffect(() => {
    if (state && !state.nativeLanguage && !savedGuess.current) {
      savedGuess.current = true;
      void send({ action: "language", code: state.guessedLanguage });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  // "/setup#live" bağlantısı: içerik sonradan geldiği için tarayıcı kendisi kaydıramaz
  const loaded = state !== null;
  useEffect(() => {
    if (loaded && window.location.hash) document.getElementById(window.location.hash.slice(1))?.scrollIntoView();
  }, [loaded]);

  const ready = state && !state.needsSetup;
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-8 p-4 pb-10 sm:p-6">
      <section className="flex flex-col gap-3 pt-6">
        <Logo markClassName="size-8" />
        <h1 className="text-[1.75rem] leading-tight font-bold sm:text-[2rem]">{ready ? t.titleSettings : t.titleWelcome}</h1>
        {!ready && <p className="text-muted-foreground max-w-prose">{state?.localModels === false ? t.introMobile : t.intro}</p>}
        {ready && (
          <Link href="/" className={cn(buttonVariants(), "self-start")}>
            {t.start}
          </Link>
        )}
      </section>

      {error && <ErrorNote>{error}</ErrorNote>}
      {!state && !error && <p className="text-muted-foreground">{t.checking}</p>}

      {state && (
        <>
          <section className="flex flex-col gap-2">
            <label htmlFor="native-language" className="text-lg font-bold">
              {t.languageTitle}
            </label>
            <select
              id="native-language"
              value={state.nativeLanguage ?? state.guessedLanguage}
              onChange={(e) => send({ action: "language", code: e.target.value })}
              disabled={busy}
              className="border-input bg-card h-11 rounded-lg border px-3 text-base"
            >
              {LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.native} — {l.name}
                </option>
              ))}
            </select>
            <p className="text-muted-foreground text-sm">{t.languageHelp}</p>
          </section>

          <GeneralModel state={state} busy={busy} send={send} />
          <LiveModel state={state} busy={busy} send={send} />
        </>
      )}
    </main>
  );
}

/** Tek seçenek: adı, durumu, sağda düğmesi; ayarı varsa altında açılır. */
function Row({
  selected,
  title,
  badge,
  text,
  action,
  children,
}: {
  selected: boolean;
  title: string;
  badge?: string;
  text: string;
  action?: React.ReactNode;
  children?: React.ReactNode;
}) {
  const t = useT().setup;
  return (
    <li className={cn("flex flex-col gap-3 p-4", selected && "bg-accent/60")} aria-current={selected || undefined}>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <div className="min-w-0 flex-1 basis-56">
          <p className="flex flex-wrap items-center gap-2 font-semibold">
            {title}
            {badge && <span className="bg-accent text-accent-foreground rounded-full px-2 py-0.5 text-[0.6875rem]">{badge}</span>}
          </p>
          <p className="text-muted-foreground text-sm">{text}</p>
        </div>
        <div className="flex items-center gap-2">
          {action}
          {selected && (
            <span className="text-primary inline-flex items-center gap-1 text-sm font-semibold">
              <Check aria-hidden className="size-4" />
              {t.inUse}
            </span>
          )}
        </div>
      </div>
      {children}
    </li>
  );
}

const List = ({ children }: { children: React.ReactNode }) => (
  <ul className="bg-card border-border divide-border divide-y overflow-hidden rounded-2xl border">{children}</ul>
);

function GeneralModel({ state, busy, send }: { state: SetupState; busy: boolean; send: Send }) {
  const t = useT().setup;
  const [editing, setEditing] = useState<string | null>(null);
  const [file, setFile] = useState("");
  const d = state.download;
  const downloading = d.status === "downloading" || d.status === "voice";
  const isLocal = state.active === "local" && !state.needsSetup;
  const listed = state.choices.some((c) => state.modelFile === c.file);

  return (
    <section id="general" className="flex scroll-mt-6 flex-col gap-3">
      <div>
        <h2 className="text-lg font-bold">{t.generalTitle}</h2>
        <p className="text-muted-foreground text-sm">{t.generalHelp}</p>
      </div>

      {(downloading || d.status === "error" || (d.status === "done" && d.modelId)) && <Download state={state} busy={busy} send={send} />}

      <List>
        {state.choices.map((c) => {
          const using = isLocal && state.modelFile === c.file;
          return (
            <Row
              key={c.id}
              selected={using}
              title={`${c.label} · ${t.free}`}
              badge={c.id === state.hardware.recommended ? t.recommended : undefined}
              text={`${t.models[c.id] ?? c.description} ${using || c.installed ? t.installed : t.size(c.sizeGB)}`}
              action={
                using ? null : c.installed ? (
                  <Button variant="outline" disabled={busy} onClick={() => send({ action: "use", id: c.id })}>
                    {t.use}
                  </Button>
                ) : (
                  <Button
                    variant={c.id === state.hardware.recommended && state.needsSetup ? "default" : "outline"}
                    disabled={busy || downloading}
                    onClick={() => send({ action: "download", modelId: c.id })}
                  >
                    {d.status === "canceled" && d.modelId === c.id ? t.continueDownload : t.download}
                  </Button>
                )
              }
            />
          );
        })}

        {API_IDS.map((id) => {
          const a = state.apis[id];
          const using = state.active === id && a.ready;
          return (
            <Row
              key={id}
              selected={using}
              title={id === "custom" ? t.customTitle : API_PRESETS[id].label}
              text={a.ready ? t.apiReady(a.model) : id === "custom" ? t.customText : t.apiText}
              action={
                <>
                  {a.ready && !using && (
                    <Button variant="outline" disabled={busy} onClick={() => send({ action: "use", id })}>
                      {t.use}
                    </Button>
                  )}
                  <Button variant={a.ready ? "ghost" : "outline"} aria-expanded={editing === id} onClick={() => setEditing(editing === id ? null : id)}>
                    {a.ready ? t.edit : t.setUp}
                  </Button>
                </>
              }
            >
              {editing === id && <ApiForm id={id} saved={a} busy={busy} send={send} onDone={() => setEditing(null)} />}
            </Row>
          );
        })}

        <Row
          selected={state.active === "anthropic" && state.anthropicReady}
          title="Claude (Anthropic)"
          text={state.anthropicReady ? t.keySaved : t.apiText}
          action={
            <>
              {state.anthropicReady && state.active !== "anthropic" && (
                <Button variant="outline" disabled={busy} onClick={() => send({ action: "use", id: "anthropic" })}>
                  {t.use}
                </Button>
              )}
              <Button
                variant={state.anthropicReady ? "ghost" : "outline"}
                aria-expanded={editing === "anthropic"}
                onClick={() => setEditing(editing === "anthropic" ? null : "anthropic")}
              >
                {state.anthropicReady ? t.edit : t.setUp}
              </Button>
            </>
          }
        >
          {editing === "anthropic" && (
            <KeyForm
              id="anthropic"
              placeholder="sk-ant-…"
              help={t.apiHelp("console.anthropic.com")}
              hasKey={state.anthropicReady}
              busy={busy}
              send={send}
              onSave={async (key) => {
                if (await send({ action: "anthropic", key })) setEditing(null);
              }}
            />
          )}
        </Row>

        {state.localModels && (
          <Row
            selected={isLocal && !listed}
            title={t.ownModel}
            text={state.ownModel ?? (isLocal && !listed ? (state.modelFile ?? "") : t.ownText)}
            action={
              <>
                {state.ownModel && !(isLocal && state.modelFile === state.ownModel) && (
                  <Button variant="outline" disabled={busy} onClick={() => send({ action: "use", id: "own" })}>
                    {t.use}
                  </Button>
                )}
                <Button variant={state.ownModel ? "ghost" : "outline"} aria-expanded={editing === "own"} onClick={() => setEditing(editing === "own" ? null : "own")}>
                  {state.ownModel ? t.edit : t.pickFile}
                </Button>
              </>
            }
          >
            {editing === "own" && (
              <form
                className="flex gap-2"
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (file.trim() && (await send({ action: "file", path: file }))) setEditing(null);
                }}
              >
                <Input
                  autoFocus
                  value={file}
                  onChange={(e) => setFile(e.target.value)}
                  placeholder="C:\Modeller\model.gguf"
                  aria-label={t.ownText}
                  spellCheck={false}
                />
                <Button type="submit" disabled={busy || !file.trim()}>
                  {t.use}
                </Button>
              </form>
            )}
          </Row>
        )}
      </List>

      {state.localModels && (
        <p className="text-muted-foreground text-xs">
          {state.hardware.gpu
            ? t.gpu(GPU_NAME[state.hardware.gpu] ?? state.hardware.gpu, state.hardware.vramGB, state.hardware.ramGB)
            : t.noGpu(state.hardware.ramGB)}{" "}
          {t.source}
        </p>
      )}
    </section>
  );
}

function Download({ state, busy, send }: { state: SetupState; busy: boolean; send: Send }) {
  const t = useT().setup;
  const common = useT().common;
  const d = state.download;
  const pct = d.totalBytes ? Math.min(100, Math.round((d.downloadedBytes / d.totalBytes) * 100)) : 0;
  return (
    <div className="bg-card border-primary flex flex-col gap-3 rounded-2xl border-2 p-4">
      <p className="font-semibold" role="status">
        {d.status === "downloading" && t.downloading(state.choices.find((c) => c.id === d.modelId)?.label ?? "")}
        {d.status === "voice" && t.preparingVoice}
        {d.status === "done" && t.done}
        {d.status === "error" && t.failed}
      </p>
      {d.status !== "done" && (
        <>
          <div className="bg-muted h-3 overflow-hidden rounded-full" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
            <div className="bg-primary h-full rounded-full transition-[width]" style={{ width: `${pct}%` }} />
          </div>
          <p className="text-muted-foreground text-sm tabular-nums">
            {common.percent(pct)} · {gb(d.downloadedBytes)} / {gb(d.totalBytes)} GB {eta(t, d.etaSeconds) && `· ${eta(t, d.etaSeconds)}`}
          </p>
        </>
      )}
      {d.status === "error" && <p className="text-destructive text-sm">{d.error}</p>}
      {d.status === "downloading" && (
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="outline" onClick={() => send({ action: "cancel" })} disabled={busy}>
            {t.pause}
          </Button>
          <p className="text-muted-foreground flex-1 text-xs">{t.closeHint}</p>
        </div>
      )}
      {d.status === "error" && d.modelId && (
        <Button className="self-start" onClick={() => send({ action: "download", modelId: d.modelId! })} disabled={busy}>
          {t.resume}
        </Button>
      )}
    </div>
  );
}

/** ChatGPT, Gemini ya da OpenAI uyumlu başka bir API (OpenRouter, Ollama, LM Studio...). */
function ApiForm({ id, saved, busy, send, onDone }: { id: ApiId; saved: ApiState; busy: boolean; send: Send; onDone: () => void }) {
  const t = useT().setup;
  const [model, setModel] = useState(saved.model);
  const [baseUrl, setBaseUrl] = useState(saved.baseUrl);
  return (
    <div className="flex flex-col gap-2">
      {id === "custom" && (
        <Input
          value={baseUrl}
          onChange={(e) => setBaseUrl(e.target.value)}
          placeholder="https://openrouter.ai/api/v1 · http://localhost:11434/v1"
          aria-label={t.apiBaseUrl}
          spellCheck={false}
        />
      )}
      <label className="flex flex-col gap-1 text-sm">
        <span className="text-muted-foreground">{t.apiModel}</span>
        <Input value={model} onChange={(e) => setModel(e.target.value)} spellCheck={false} />
      </label>
      <KeyForm
        id={id}
        placeholder={t.apiKey}
        help={t.apiHelp(API_PRESETS[id].keyUrl)}
        hasKey={saved.hasKey}
        optional={id === "custom" || saved.hasKey}
        busy={busy || !model.trim() || (id === "custom" && !baseUrl.trim())}
        send={send}
        onSave={async (key) => {
          if (await send({ action: "openai", preset: id, model, baseUrl, key })) onDone();
        }}
      />
    </div>
  );
}

/** Anahtar alanı: kayıtlıysa değeri asla gösterilmez; yazılırsa değişir, istenirse silinir. */
function KeyForm({
  id,
  placeholder,
  help,
  hasKey,
  optional = false,
  busy,
  send,
  onSave,
}: {
  id: string;
  placeholder: string;
  help: string;
  hasKey: boolean;
  optional?: boolean;
  busy: boolean;
  send: Send;
  onSave: (key: string) => Promise<void>;
}) {
  const t = useT().setup;
  const [key, setKey] = useState("");
  return (
    <form
      className="flex flex-col gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        void onSave(key.trim());
      }}
    >
      <div className="flex gap-2">
        <Input
          type="password"
          value={key}
          onChange={(e) => setKey(e.target.value)}
          placeholder={hasKey ? t.apiKeySaved : placeholder}
          aria-label={t.apiKey}
          autoComplete="off"
          spellCheck={false}
        />
        <Button type="submit" disabled={busy || (!optional && !key.trim())}>
          {t.saveAndUse}
        </Button>
      </div>
      <p className="text-muted-foreground text-xs">{help}</p>
      {hasKey && (
        <Button type="button" variant="ghost" size="sm" className="text-destructive self-start" disabled={busy} onClick={() => send({ action: "forget", id })}>
          {t.forgetKey}
        </Button>
      )}
    </form>
  );
}

/** Canlı konuşma motoru: genel modelden bağımsız seçilir. */
function LiveModel({ state, busy, send }: { state: SetupState; busy: boolean; send: Send }) {
  const t = useT().setup;
  const [editing, setEditing] = useState<LiveEngine | null>(null);
  const { engine } = state.live;
  const stt = state.stt;
  return (
    <section id="live" className="flex scroll-mt-6 flex-col gap-3">
      <div>
        <h2 className="text-lg font-bold">{t.liveTitle}</h2>
        <p className="text-muted-foreground text-sm">{t.liveHelp}</p>
      </div>
      <List>
        <Row
          selected={engine === "local"}
          title={`${state.localModels ? t.liveLocal : t.livePhone}`}
          badge={state.localModels ? t.free : undefined}
          text={state.localModels ? t.liveLocalText : t.livePhoneText}
          action={
            engine !== "local" ? (
              <Button variant="outline" disabled={busy} onClick={() => send({ action: "live", engine: "local" })}>
                {t.use}
              </Button>
            ) : null
          }
        >
          {stt && stt.status !== "ready" && (
            <div className="flex flex-wrap items-center gap-3">
              {stt.status === "downloading" ? (
                <p className="text-muted-foreground text-sm tabular-nums" role="status">
                  {t.sttDownloading(stt.percent)}
                </p>
              ) : (
                <Button variant="outline" size="sm" disabled={busy} onClick={() => send({ action: "stt" })}>
                  {t.sttDownload}
                </Button>
              )}
            </div>
          )}
        </Row>
        {(["gemini", "openai"] as const).map((id) => {
          const hasKey = state.apis[id].hasKey;
          const using = engine === id && hasKey;
          return (
            <Row
              key={id}
              selected={using}
              title={id === "openai" ? "ChatGPT Realtime (OpenAI)" : "Gemini Live (Google)"}
              text={`${id === "openai" ? t.liveOpenAI : t.liveGemini}${hasKey ? ` ${t.keySaved}` : ""}`}
              action={
                <>
                  {hasKey && !using && (
                    <Button variant="outline" disabled={busy} onClick={() => send({ action: "live", engine: id })}>
                      {t.use}
                    </Button>
                  )}
                  <Button variant={hasKey ? "ghost" : "outline"} aria-expanded={editing === id} onClick={() => setEditing(editing === id ? null : id)}>
                    {hasKey ? t.edit : t.setUp}
                  </Button>
                </>
              }
            >
              {editing === id && <LiveForm id={id} state={state} busy={busy} send={send} onDone={() => setEditing(null)} />}
            </Row>
          );
        })}
      </List>
      <p className="text-muted-foreground text-xs">{t.liveNote}</p>
    </section>
  );
}

function LiveForm({ id, state, busy, send, onDone }: { id: "openai" | "gemini"; state: SetupState; busy: boolean; send: Send; onDone: () => void }) {
  const t = useT().setup;
  const [model, setModel] = useState(state.live.models[id]);
  return (
    <div className="flex flex-col gap-2">
      <label className="flex flex-col gap-1 text-sm">
        <span className="text-muted-foreground">{t.apiModel}</span>
        <Input list={`live-${id}`} value={model} onChange={(e) => setModel(e.target.value)} spellCheck={false} />
        <datalist id={`live-${id}`}>
          {LIVE_MODELS[id].map((m) => (
            <option key={m} value={m} />
          ))}
        </datalist>
      </label>
      <KeyForm
        id={id}
        placeholder={t.apiKey}
        help={t.apiHelp(API_PRESETS[id].keyUrl)}
        hasKey={state.apis[id].hasKey}
        optional={state.apis[id].hasKey}
        busy={busy || !model.trim()}
        send={send}
        onSave={async (key) => {
          if (await send({ action: "live", engine: id, model, key })) onDone();
        }}
      />
    </div>
  );
}
