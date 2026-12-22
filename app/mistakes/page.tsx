import { DynamicMarker } from "@/components/dynamic-marker";
import { pageMetadata } from "@/lib/i18n/server";
import { MistakesClient } from "./mistakes-client";

export async function generateMetadata() {
  return pageMetadata("mistakes");
}

export default function Page() {
  return (
    <>
      <MistakesClient />
      <DynamicMarker />
    </>
  );
}
