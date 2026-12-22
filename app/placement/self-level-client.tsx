"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useT } from "@/components/i18n-provider";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const LEVELS = ["A1", "A2", "B1", "B2", "C1"] as const;

/**
 * Seviye testi bankası yalnızca İngilizce için var. Diğer hedef dillerde öğrenci seviyesini
 * somut örneklere bakarak kendisi seçer; dersler, okumalar ve sohbetler bu seviyeye göre üretilir.
 */
export function SelfLevelClient({
  languageName,
  current,
  alphabet,
}: {
  languageName: string;
  current: string;
  /** Alfabe kursu olan diller: önce alfabeye bağlantı */
  alphabet?: boolean;
}) {
  const m = useT();
  const t = m.placement;
  const router = useRouter();
  const [level, setLevel] = useState<string>(current);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save() {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/placement/self", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ level }),
      });
      if (!res.ok)
        throw new Error(((await res.json().catch(() => ({}))) as { error?: string }).error ?? res.statusText);
      router.replace("/");
      router.refresh();
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-5 p-4 pb-[var(--nav-bottom)] sm:p-6">
      <div>
        <h1 className="text-[1.75rem] leading-tight font-bold sm:text-[2rem]">{t.selfTitle(languageName)}</h1>
        <p className="text-muted-foreground mt-2">{t.selfHelp(languageName)}</p>
        {alphabet && (
          <Link href="/alphabet" className="text-primary mt-2 inline-block text-sm font-semibold hover:underline">
            {m.alphabet.selfLevelLink}
          </Link>
        )}
      </div>
      <div className="flex flex-col gap-2" role="radiogroup" aria-label={t.selfTitle(languageName)}>
        {LEVELS.map((l) => (
          <button
            key={l}
            type="button"
            role="radio"
            aria-checked={level === l}
            onClick={() => setLevel(l)}
            className={cn(
              "bg-card ring-foreground/10 flex items-start gap-3 rounded-2xl p-4 text-left ring-1 transition",
              level === l ? "ring-primary bg-primary/5 ring-2" : "hover:bg-accent",
            )}
          >
            <span className="bg-primary/10 text-primary flex h-9 min-w-11 items-center justify-center rounded-xl text-sm font-extrabold">
              {l}
            </span>
            <span className="flex flex-col gap-0.5">
              <span className="font-bold">{t.selfLevels[l].title}</span>
              <span className="text-muted-foreground text-sm">{t.selfLevels[l].can}</span>
            </span>
          </button>
        ))}
      </div>
      {error && (
        <p role="alert" className="text-destructive text-sm">
          {error}
        </p>
      )}
      <div className="flex flex-col gap-2">
        <Button size="lg" onClick={save} disabled={busy}>
          {t.selfStart(level)}
        </Button>
        <p className="text-muted-foreground text-xs">{t.selfNote}</p>
      </div>
    </main>
  );
}
