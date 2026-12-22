import { cn } from "@/lib/utils";

const LEVELS = ["A1", "A2", "B1", "B2", "C1"] as const;
const GOAL = "B2";

/**
 * Seviye hattı: A1'den C1'e duraklar, bulunduğun yer ve hedef (B2). Bugün ve İlerleme ekranlarında aynı.
 * `label` ekran okuyucular için tek cümlelik özettir.
 */
export function LevelLine({ level, progress, label }: { level: string; progress: number; label: string }) {
  const at = Math.max(0, LEVELS.indexOf(level as (typeof LEVELS)[number]));
  return (
    <div role="img" aria-label={label} className="flex items-start">
      {LEVELS.map((l, i) => {
        const reached = i <= at;
        const fill = i < at ? 100 : i === at ? progress : 0;
        const last = i === LEVELS.length - 1;
        return (
          <div key={l} className={cn("flex flex-col gap-1.5", !last && "flex-1")}>
            <div className="flex items-center">
              <span
                className={cn(
                  "bg-card z-10 block size-4 shrink-0 rounded-full border-[3.5px]",
                  reached ? "border-primary" : "border-input",
                  i === at && "bg-primary",
                )}
              />
              {!last && (
                <span className="bg-input relative -mx-px h-1.5 flex-1">
                  <span className="bg-primary absolute inset-y-0 left-0" style={{ width: `${fill}%` }} />
                </span>
              )}
            </div>
            <span
              className={cn(
                "text-xs tabular-nums",
                i === at ? "font-bold" : "text-muted-foreground",
                l === GOAL && "text-foreground font-semibold underline decoration-2 underline-offset-4",
              )}
            >
              {l}
            </span>
          </div>
        );
      })}
    </div>
  );
}
