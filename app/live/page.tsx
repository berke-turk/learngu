import { DynamicMarker } from "@/components/dynamic-marker";
import { pageMetadata } from "@/lib/i18n/server";
import { SCENARIOS } from "@/lib/scenarios";
import { LiveClient } from "./live-client";

export async function generateMetadata() {
  return pageMetadata("live");
}

export default function LivePage() {
  return (
    <>
      <LiveClient scenarios={SCENARIOS} />
      <DynamicMarker />
    </>
  );
}
