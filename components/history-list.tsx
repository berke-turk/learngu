"use client";

import { ChevronRight, Trash2 } from "lucide-react";
import { useIntlLocale, useT } from "@/components/i18n-provider";
import { Button } from "@/components/ui/button";

export type HistoryItem = { id: number; date: string; title: string; detail: string };

/** Bitmiş dersler / okumalar / sohbetler: aç ya da sil (fikir ve ilk sürüm: korayaclan, PR #7 ve #9). */
export function HistoryList({
  title,
  items,
  onOpen,
  onDelete,
}: {
  title: string;
  items: HistoryItem[];
  onOpen: (id: number) => void;
  onDelete: (id: number) => void;
}) {
  const t = useT().common;
  const intl = useIntlLocale();
  if (!items.length) return null;
  return (
    <section className="flex flex-col gap-2">
      <h2 className="text-base font-bold">{title}</h2>
      <ul className="bg-card border-border divide-border divide-y rounded-2xl border">
        {items.map((it) => (
          <li key={it.id} className="flex items-center gap-1 pr-2">
            <button
              type="button"
              onClick={() => onOpen(it.id)}
              className="group flex min-w-0 flex-1 items-center gap-3 px-4 py-3 text-left"
            >
              <span className="min-w-0 flex-1">
                <span className="group-hover:text-primary block truncate font-semibold transition-colors">{it.title}</span>
                <span className="text-muted-foreground block truncate text-sm">
                  {it.detail} · {new Date(it.date.length === 10 ? `${it.date}T00:00` : it.date).toLocaleDateString(intl)}
                </span>
              </span>
              <ChevronRight aria-hidden className="text-muted-foreground size-4 shrink-0" />
            </button>
            <Button
              variant="ghost"
              size="icon"
              className="text-muted-foreground hover:text-destructive"
              aria-label={`${t.delete}: ${it.title}`}
              title={t.delete}
              onClick={() => confirm(t.confirmDelete(it.title)) && onDelete(it.id)}
            >
              <Trash2 aria-hidden />
            </Button>
          </li>
        ))}
      </ul>
    </section>
  );
}
