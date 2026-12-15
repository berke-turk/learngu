import { cn } from "@/lib/utils";

/** Dil kodu rozeti ("EN", "FR"). Bayrak emojisi yerine: Windows bayrakları harf olarak gösterir. */
export function LangBadge({ code, className }: { code: string; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "bg-primary/10 text-primary inline-flex h-5 min-w-7 items-center justify-center rounded-md px-1 text-[10px] font-extrabold tracking-wide",
        className,
      )}
    >
      {code.toUpperCase()}
    </span>
  );
}
