"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { AudioLines, ChevronRight, MessageCircle } from "lucide-react";
import { HistoryList } from "@/components/history-list";
import { useFillLang, useLocale, useT, useTargetLanguage } from "@/components/i18n-provider";
import { ErrorNote, PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import type { LivePrefs } from "@/hooks/use-live-session";
import { api } from "@/lib/api-client";
import type { LiveConfig, LiveDTO } from "@/lib/live-types";
import { IS_MOBILE_APP } from "@/lib/platform";
import { SCENARIO_CATEGORIES, scenarioText, type Scenario, type ScenarioCategory } from "@/lib/scenarios";
import { cn } from "@/lib/utils";
import { LiveCall } from "./live-call";
import { LiveReview } from "./live-review";

const PREFS_KEY = "live.prefs";
const LEVELS = { A1: 0, A2: 1, B1: 2 } as const;

function readPrefs(): LivePrefs {
  const fallback = { silenceMs: 1500, pushToTalk: false };
  if (typeof window === "undefined") return fallback;
  try {
    return { ...fallback, ...(JSON.parse(localStorage.getItem(PREFS_KEY) ?? "{}") as Partial<LivePrefs>) };
  } catch {
    return fallback;
  }
}

/** Canlı konuşma: konu seç → konuş → özet. */
export function LiveClient({ scenarios }: { scenarios: Scenario[] }) {
  const t = useT().live;
  const locale = useLocale();
  const [items, setItems] = useState<LiveDTO[]>([]);
  const [config, setConfig] = useState<LiveConfig | null>(null);
  const [open, setOpen] = useState<{ live: LiveDTO; step: "call" | "review"; seconds: number } | null>(null);
  const [category, setCategory] = useState<ScenarioCategory | null>(null);
  const [prefs, setPrefsState] = useState<LivePrefs>(readPrefs);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    api<{ items: LiveDTO[]; config: LiveConfig }>("/api/live")
      .then((d) => {
        setItems(d.items);
        setConfig(d.config);
      })
      .catch((e: Error) => setError(e.message));
  }, []);
  useEffect(() => {
    if (!open) load();
  }, [open, load]);

  const downloading = config?.stt?.status === "downloading";
  useEffect(() => {
    if (!downloading) return;
    const id = window.setInterval(load, 1000);
    return () => window.clearInterval(id);
  }, [downloading, load]);

  function setPrefs(p: LivePrefs) {
    setPrefsState(p);
    localStorage.setItem(PREFS_KEY, JSON.stringify(p));
  }

  async function begin(scenario: string) {
    setBusy(true);
    setError(null);
    try {
      setOpen({ live: await api<LiveDTO>("/api/live", { method: "POST", body: JSON.stringify({ scenario }) }), step: "call", seconds: 0 });
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function remove(id: number) {
    try {
      await api(`/api/live/${id}`, { method: "DELETE" });
      setItems((list) => list.filter((c) => c.id !== id));
    } catch (e) {
      setError((e as Error).message);
    }
  }

  const title = (id: string) => {
    const s = scenarios.find((x) => x.id === id);
    return s ? scenarioText(s, locale).title : id;
  };

  if (open && config) {
    const scenario = scenarios.find((s) => s.id === open.live.scenario);
    if (open.step === "call") {
      return (
        <LiveCall
          key={open.live.id}
          live={open.live}
          config={config}
          prefs={prefs}
          title={title(open.live.scenario)}
          voice={scenario?.voice}
          onLeave={() => setOpen(null)}
          onDone={(live, seconds) => setOpen({ live, step: "review", seconds })}
        />
      );
    }
    return (
      <LiveReview
        key={open.live.id}
        initial={open.live}
        seconds={open.seconds}
        title={title(open.live.scenario)}
        voice={scenario?.voice}
        onBack={() => setOpen(null)}
        onAgain={() => begin(open.live.scenario)}
      />
    );
  }

  const ready = config !== null && (config.stt === null || config.stt.status === "ready");
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 p-4 sm:p-6">
      <PageHeader title={t.title} intro={t.intro} />
      {error && <ErrorNote>{error}</ErrorNote>}

      {config && <EngineCard config={config} prefs={prefs} onPrefs={setPrefs} onDownload={() => api("/api/stt", { method: "POST", body: "{}" }).then(load, (e: Error) => setError(e.message))} />}

      <button
        type="button"
        disabled={!ready || busy}
        onClick={() => begin("free_talk")}
        className="bg-primary text-primary-foreground flex items-center gap-4 rounded-2xl p-5 text-left transition-opacity hover:opacity-95 disabled:opacity-50"
      >
        <MessageCircle aria-hidden className="size-7 shrink-0" />
        <span className="flex-1">
          <span className="block text-lg font-bold">{t.freeTitle}</span>
          <span className="block text-sm opacity-85">{t.freeText}</span>
        </span>
        <ChevronRight aria-hidden className="size-5 shrink-0" />
      </button>

      <section className="flex flex-col gap-3">
        <h2 className="text-base font-bold">{t.topics}</h2>
        <div className="flex flex-wrap gap-2">
          {SCENARIO_CATEGORIES.map((c) => (
            <button
              key={c.id}
              type="button"
              aria-expanded={category === c.id}
              onClick={() => setCategory(category === c.id ? null : c.id)}
              className={cn(
                "rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors",
                category === c.id ? "bg-primary text-primary-foreground border-primary" : "bg-card border-border hover:bg-accent",
              )}
            >
              {locale === "tr" ? c.titleTr : c.titleEn}
            </button>
          ))}
        </div>
        {category && (
          <ul className="bg-card border-border divide-border divide-y rounded-2xl border">
            {scenarios
              .filter((s) => s.category === category && s.id !== "free_talk")
              .sort((a, b) => LEVELS[a.level] - LEVELS[b.level])
              .map((s) => (
                <li key={s.id}>
                  <button
                    type="button"
                    disabled={!ready || busy}
                    onClick={() => begin(s.id)}
                    className="group flex w-full items-center gap-3 px-4 py-3 text-left disabled:opacity-50"
                  >
                    <span aria-hidden className="text-xl">
                      {s.icon}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="group-hover:text-primary block font-semibold transition-colors">{scenarioText(s, locale).title}</span>
                      <span className="text-muted-foreground block truncate text-sm">{scenarioText(s, locale).description}</span>
                    </span>
                    <span className="text-muted-foreground text-xs font-semibold">{s.level}+</span>
                  </button>
                </li>
              ))}
          </ul>
        )}
      </section>

      <HistoryList
        title={t.recent}
        items={items.slice(0, 6).map((c) => ({
          id: c.id,
          date: c.createdAt,
          title: title(c.scenario),
          detail: c.summary ? t.historyDone(Math.max(1, Math.round(c.summary.seconds / 60)), c.summary.words) : t.historyOpen,
        }))}
        onOpen={(id) => {
          const live = items.find((c) => c.id === id);
          if (live) setOpen({ live, step: "review", seconds: live.summary?.seconds ?? 0 });
        }}
        onDelete={remove}
      />
    </main>
  );
}

/** Hangi motorla konuşulacağı, gerekiyorsa modelin indirilmesi ve bekleme ayarı. */
function EngineCard({
  config,
  prefs,
  onPrefs,
  onDownload,
}: {
  config: LiveConfig;
  prefs: LivePrefs;
  onPrefs: (p: LivePrefs) => void;
  onDownload: () => void;
}) {
  const t = useT().live;
  const L = useFillLang();
  const target = useTargetLanguage();
  const { stt } = config;
  const waiting = stt && stt.status !== "ready";
  return (
    <section className="bg-card border-border flex flex-col gap-3 rounded-2xl border p-4">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <AudioLines aria-hidden className="text-primary size-5" />
        <p className="flex-1 font-semibold">
          {config.engine === "local" ? (IS_MOBILE_APP ? t.enginePhone : t.engineLocal) : t.engineApi(config.model ?? "")}
        </p>
        <Link href="/setup#live" className="text-primary text-sm font-semibold hover:underline">
          {t.changeEngine}
        </Link>
      </div>

      {waiting && (
        <div className="flex flex-col items-start gap-2">
          <p className="text-muted-foreground text-sm">{t.sttNeeded}</p>
          {stt.status === "downloading" ? (
            <>
              <div className="bg-muted h-2.5 w-full overflow-hidden rounded-full" role="progressbar" aria-valuenow={stt.percent} aria-valuemin={0} aria-valuemax={100} aria-label={t.sttDownloading(stt.percent)}>
                <div className="bg-primary h-full rounded-full transition-[width]" style={{ width: `${stt.percent}%` }} />
              </div>
              <p className="text-muted-foreground text-sm tabular-nums">{t.sttDownloading(stt.percent)}</p>
            </>
          ) : (
            <>
              {stt.status === "error" && <p className="text-destructive text-sm">{t.sttFailed}</p>}
              <Button onClick={onDownload}>{t.sttDownload}</Button>
            </>
          )}
        </div>
      )}

      {config.engine === "local" && !IS_MOBILE_APP && !waiting && (
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
          <label className="flex items-center gap-2">
            <span className="text-muted-foreground">{t.silence}</span>
            <select
              value={prefs.silenceMs}
              disabled={prefs.pushToTalk}
              onChange={(e) => onPrefs({ ...prefs, silenceMs: Number(e.target.value) })}
              className="border-input bg-background rounded-md border px-2 py-1 disabled:opacity-50"
            >
              <option value={1000}>{t.silenceShort}</option>
              <option value={1500}>{t.silenceNormal}</option>
              <option value={2500}>{t.silenceLong}</option>
            </select>
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={prefs.pushToTalk}
              onChange={(e) => onPrefs({ ...prefs, pushToTalk: e.target.checked })}
              className="accent-primary size-4"
            />
            {t.pushToTalk}
          </label>
        </div>
      )}
      <p className="text-muted-foreground text-xs">
        {config.engine === "local" ? (IS_MOBILE_APP ? t.privacyPhone : t.privacyLocal) : t.privacyApi(config.engine === "openai" ? "OpenAI" : "Google")}
        {target.beta ? ` ${L(t.betaNote)}` : ""}
      </p>
    </section>
  );
}
