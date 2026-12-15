import { cn } from "@/lib/utils";

/** Yeni, az test edilmiş özellikler için küçük "Beta" rozeti (İngilizce dışındaki hedef diller gibi). */
export function BetaBadge({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex h-4 items-center rounded-full bg-amber-100 px-1.5 text-[10px] font-bold tracking-wide text-amber-800 uppercase dark:bg-amber-950 dark:text-amber-300",
        className,
      )}
    >
      Beta
    </span>
  );
}
