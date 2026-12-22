"use client";

import { LoaderCircle, Square, Volume2 } from "lucide-react";
import { useT } from "@/components/i18n-provider";
import type { useSpeechSynthesis } from "@/hooks/use-speech-synthesis";
import { cn } from "@/lib/utils";

/** Metni seslendirir; çalarken durdurur. Bu dil için ses yoksa görünmez. */
export function SpeakButton({
  text,
  tts,
  className,
}: {
  text: string;
  tts: ReturnType<typeof useSpeechSynthesis>;
  className?: string;
}) {
  const t = useT().cards;
  if (!tts.supported) return null;
  const active = tts.speakingText === text;
  const Icon = tts.loadingText === text ? LoaderCircle : active ? Square : Volume2;
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        if (active) tts.stop();
        else void tts.speak(text);
      }}
      className={cn(
        "text-muted-foreground hover:bg-accent hover:text-accent-foreground inline-flex size-8 shrink-0 items-center justify-center rounded-full transition-colors",
        active && "text-primary",
        className,
      )}
      aria-label={active ? t.stopReading : t.readAloud}
    >
      <Icon aria-hidden className={cn("size-[18px]", Icon === LoaderCircle && "animate-spin")} />
    </button>
  );
}
