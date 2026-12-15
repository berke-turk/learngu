import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { DynamicMarker } from "@/components/dynamic-marker";
import { pageMetadata } from "@/lib/i18n/server";
import { getActiveProfile } from "@/lib/profile";
import { getTargetLanguage } from "@/lib/target-languages";
import { AlphabetClient } from "./alphabet-client";

export async function generateMetadata() {
  return pageMetadata("alphabet");
}

export default function AlphabetPage() {
  return (
    <Suspense fallback={<DynamicMarker />}>
      <Alphabet />
    </Suspense>
  );
}

/** Alfabe kursu: yalnızca farklı yazı sistemi olan hedef diller (şimdilik Rusça). */
async function Alphabet() {
  await connection();
  const profile = await getActiveProfile();
  if (!profile) redirect("/profiles");
  if (getTargetLanguage(profile.targetLanguage).code !== "ru") redirect("/");
  return <AlphabetClient profileId={profile.id} />;
}
