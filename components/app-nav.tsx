"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  AudioLines,
  BookOpen,
  ChartLine,
  Headphones,
  House,
  Layers,
  MessagesSquare,
  PenLine,
  Settings,
  type LucideIcon,
} from "lucide-react";
import { useT } from "@/components/i18n-provider";
import { Logo } from "@/components/logo";
import type { Messages } from "@/lib/i18n";
import { cn } from "@/lib/utils";

type Item = {
  href: string;
  label: Exclude<keyof Messages["nav"], "label">;
  icon: LucideIcon;
  /** Telefonda altı sekmeye sığmaz; bu ekrana Bugün'den ya da Konuşma'dan gidilir */
  wideOnly?: boolean;
};

const ITEMS: Item[] = [
  { href: "/", label: "today", icon: House },
  { href: "/cards", label: "cards", icon: Layers },
  { href: "/lesson", label: "lesson", icon: BookOpen },
  { href: "/read", label: "read", icon: Headphones },
  { href: "/speak", label: "speak", icon: MessagesSquare },
  { href: "/live", label: "live", icon: AudioLines, wideOnly: true },
  { href: "/write", label: "write", icon: PenLine, wideOnly: true },
  { href: "/progress", label: "progress", icon: ChartLine },
];

const HIDDEN = ["/login", "/setup", "/profiles"];

/**
 * Ana menü: telefonda altta sekme çubuğu, geniş ekranda (masaüstü uygulaması) solda kalıcı liste.
 * Kapladığı alan app/globals.css'te --nav-bottom / --nav-side ile sayfalara bildirilir.
 */
export function AppNav() {
  const pathname = usePathname();
  const t = useT();
  if (HIDDEN.some((p) => pathname.startsWith(p))) return null;
  const isCurrent = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
  // Alt çubukta "Canlı" yok: telefonda ait olduğu Konuşma seçili görünür
  const underSpeak = (href: string) => href === "/speak" && pathname.startsWith("/live");

  return (
    <nav
      data-app-nav
      aria-label={t.nav.label}
      className={cn(
        "bg-card border-border fixed z-40 border-t",
        "inset-x-0 bottom-0 pb-[env(safe-area-inset-bottom)]",
        "lg:inset-y-0 lg:right-auto lg:left-0 lg:flex lg:w-[14.5rem] lg:flex-col lg:gap-6 lg:border-t-0 lg:border-r lg:p-4",
      )}
    >
      <Link href="/" className="hidden px-2 pt-1 lg:block">
        <Logo markClassName="size-8" />
      </Link>
      <ul className="mx-auto grid max-w-xl grid-cols-6 lg:mx-0 lg:flex lg:max-w-none lg:flex-col lg:gap-0.5">
        {ITEMS.map(({ href, label, icon, wideOnly }) => (
          <li key={href} className={cn(wideOnly && "hidden lg:block")}>
            <NavLink href={href} label={t.nav[label]} icon={icon} on={isCurrent(href)} phoneOn={underSpeak(href)} />
          </li>
        ))}
      </ul>
      <div className="mt-auto hidden lg:block">
        <NavLink href="/setup" label={t.nav.settings} icon={Settings} on={false} />
      </div>
    </nav>
  );
}

function NavLink({ href, label, icon: Icon, on, phoneOn }: { href: string; label: string; icon: LucideIcon; on: boolean; phoneOn?: boolean }) {
  return (
    <Link
      href={href}
      aria-current={on ? "page" : undefined}
      className={cn(
        "flex h-[4.25rem] flex-col items-center justify-center gap-1 text-[0.6875rem] font-medium transition-colors",
        "lg:h-10 lg:flex-row lg:justify-start lg:gap-3 lg:rounded-lg lg:px-3 lg:text-[0.9375rem]",
        on
          ? "text-primary lg:bg-accent lg:text-accent-foreground font-semibold"
          : "text-muted-foreground hover:text-foreground lg:hover:bg-muted",
        phoneOn && "max-lg:text-primary max-lg:font-semibold",
      )}
    >
      <Icon aria-hidden className="size-[1.375rem] lg:size-5" strokeWidth={on ? 2.3 : 1.8} />
      <span className="max-w-full truncate px-0.5 lg:px-0">{label}</span>
    </Link>
  );
}
