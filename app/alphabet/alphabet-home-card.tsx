"use client";

import Link from "next/link";
import { useT } from "@/components/i18n-provider";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { RU_ALPHABET } from "@/lib/alphabets/ru";
import { cn } from "@/lib/utils";
import { useAlphabetProgress } from "./alphabet-client";

/** Ana sayfada: alfabe bitene kadar "önce alfabe" kartı. */
export function AlphabetHomeCard({ profileId }: { profileId: number }) {
  const t = useT().alphabet;
  const done = useAlphabetProgress(profileId);
  const count = RU_ALPHABET.filter((g) => done.has(g.id)).length;
  if (count === RU_ALPHABET.length) return null;
  return (
    <Card>
      <CardContent className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-bold">
            <span lang="ru">АБВ</span> · {t.title}
          </p>
          <p className="text-muted-foreground text-sm">
            {t.homeCard} {t.progress(count, RU_ALPHABET.length)}
          </p>
        </div>
        <Link href="/alphabet" className={cn(buttonVariants({ size: "sm" }))}>
          {t.homeCta}
        </Link>
      </CardContent>
    </Card>
  );
}
