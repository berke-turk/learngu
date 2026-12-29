"use client";

import { useCallback, useState } from "react";
import { useTargetLanguage, useT } from "@/components/i18n-provider";
import { latinToCyrillic, RU_KEYBOARD } from "@/lib/translit";
import { cn } from "@/lib/utils";

/** Türk/İngiliz klavyesinde olmayan harfler (ç Türk klavyesinde var ama İngilizcede yok). */
const EXTRA_LETTERS: Record<string, string> = {
  fr: "éèêëàâçîïôûùüœ",
  es: "áéíóúñü¿¡",
  it: "àèéìòù",
  pt: "ãõáâàéêíóôúç",
  de: "äöüß",
  nl: "éèëïöü",
};

type Field = HTMLInputElement | HTMLTextAreaElement;

/** Odaktaki alana harf ekler; React'in onChange'i normal yazma gibi çalışır. */
function insertText(el: Field, text: string) {
  const start = el.selectionStart ?? el.value.length;
  const end = el.selectionEnd ?? el.value.length;
  const next = el.value.slice(0, start) + text + el.value.slice(end);
  const proto = el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(proto, "value")?.set?.call(el, next);
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.focus();
  const caret = start + text.length;
  requestAnimationFrame(() => el.setSelectionRange?.(caret, caret));
}

/**
 * Öğrenilen dile göre yazma yardımı. `transform` onChange'den gelen değere uygulanır
 * (Rusça: Latin harfler Kiril'e çevrilir); `enabled` yazma yardımının açık olup olmadığıdır.
 */
export function useTargetInput(defaultTranslit = true) {
  const target = useTargetLanguage();
  const hasTranslit = target.code === "ru";
  const [translit, setTranslit] = useState(defaultTranslit);
  const transform = useCallback(
    (value: string) => (hasTranslit && translit ? latinToCyrillic(value) : value),
    [hasTranslit, translit],
  );
  return { code: target.code, hasTranslit, translit, setTranslit, transform };
}

/**
 * Harf çubuğu: Fransızcada aksanlı harfler, Almancada ä ö ü ß, Felemenkçede é ë ï, Rusçada ekran klavyesi ve "Latin → Kiril" anahtarı.
 * İngilizcede hiçbir şey göstermez.
 */
export function TargetKeys({
  inputRef,
  input,
  className,
  compact,
}: {
  inputRef: React.RefObject<Field | null>;
  input: ReturnType<typeof useTargetInput>;
  className?: string;
  /** Rusçada klavye kapalı başlar; ek harf satırı her durumda görünür */
  compact?: boolean;
}) {
  const t = useT().keys;
  const [open, setOpen] = useState(!compact);
  const rows = input.code === "ru" ? RU_KEYBOARD : EXTRA_LETTERS[input.code] ? [EXTRA_LETTERS[input.code]] : null;
  if (!rows) return null;

  const key = (ch: string) => (
    <button
      key={ch}
      type="button"
      tabIndex={-1}
      // Odak yazma alanında kalsın
      onMouseDown={(e) => e.preventDefault()}
      onClick={() => inputRef.current && insertText(inputRef.current, ch)}
      className="bg-card border-border hover:bg-accent h-10 min-w-9 rounded-lg border px-1.5 text-base font-semibold"
    >
      {ch}
    </button>
  );

  return (
    <div className={cn("flex flex-col items-center gap-1", className)} aria-label={t.label}>
      {input.hasTranslit && (
        <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
          <label className="flex cursor-pointer items-center gap-1.5">
            <input type="checkbox" checked={input.translit} onChange={(e) => input.setTranslit(e.target.checked)} />
            {t.translit}
          </label>
          <button
            type="button"
            className="text-primary underline-offset-2 hover:underline"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => setOpen((o) => !o)}
          >
            {open ? t.hideKeyboard : t.showKeyboard}
          </button>
        </div>
      )}
      {/* Kapatma düğmesi yalnızca tam klavyede (Rusça) var; tek satırlık ek harfler hep görünür */}
      {(open || !input.hasTranslit) &&
        rows.map((row) => (
          <div key={row} className="flex flex-wrap justify-center gap-1">
            {[...row].map(key)}
          </div>
        ))}
    </div>
  );
}
