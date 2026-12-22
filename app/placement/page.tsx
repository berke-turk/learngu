import { connection } from "next/server";
import { Suspense } from "react";
import { DynamicMarker } from "@/components/dynamic-marker";
import { getLocale, pageMetadata } from "@/lib/i18n/server";
import { INTL_LOCALE } from "@/lib/i18n";
import { getActiveProfile } from "@/lib/profile";
import { getTargetLanguage } from "@/lib/target-languages";
import { PlacementClient } from "./placement-client";
import { SelfLevelClient } from "./self-level-client";

export async function generateMetadata() {
  return pageMetadata("placement");
}

export default function PlacementPage() {
  return (
    <Suspense fallback={<DynamicMarker />}>
      <Placement />
    </Suspense>
  );
}

/** Seviye testi yalnızca İngilizce için var; diğer hedef dillerde seviye seçilir. */
async function Placement() {
  await connection();
  const profile = await getActiveProfile();
  const target = getTargetLanguage(profile?.targetLanguage);
  if (target.code === "en") return <PlacementClient />;
  const locale = await getLocale();
  let name: string = target.native;
  try {
    name = new Intl.DisplayNames([INTL_LOCALE[locale]], { type: "language" }).of(target.code) ?? target.native;
  } catch {}
  // Yeni bir dile başlayanın varsayılanı en baş; veritabanındaki A2 İngilizce testi atlayanlar içindir
  const current = profile?.placementDone ? profile.cefrLevel : "A1";
  return <SelfLevelClient languageName={name} current={current} alphabet={target.alphabetCourse} />;
}
