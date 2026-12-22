import { cn } from "@/lib/utils";

/** Sayfa başlığı: ekranlar arasında aynı yerde ve boyda dursun. */
export function PageHeader({
  title,
  intro,
  aside,
  className,
}: {
  title: string;
  intro?: React.ReactNode;
  /** Sağda: sayaç, seviye gibi küçük bilgi */
  aside?: React.ReactNode;
  className?: string;
}) {
  return (
    <header className={cn("flex flex-wrap items-end justify-between gap-x-4 gap-y-2", className)}>
      <div className="min-w-0">
        <h1 className="text-[1.75rem] leading-tight font-bold sm:text-[2rem]">{title}</h1>
        {intro && <p className="text-muted-foreground mt-1 max-w-prose text-[0.9375rem]">{intro}</p>}
      </div>
      {aside}
    </header>
  );
}

export function ErrorNote({ children }: { children: React.ReactNode }) {
  return (
    <p role="alert" className="border-destructive/40 bg-destructive/10 text-destructive rounded-lg border px-3 py-2 text-sm">
      {children}
    </p>
  );
}
