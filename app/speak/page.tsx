import { pageMetadata } from "@/lib/i18n/server";
import { SCENARIOS } from "@/lib/scenarios";
import { SpeakClient } from "./speak-client";

export async function generateMetadata() {
  return pageMetadata("speak");
}

export default function SpeakPage() {
  return <SpeakClient scenarios={SCENARIOS} />;
}
