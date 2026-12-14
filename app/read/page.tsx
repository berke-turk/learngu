import { pageMetadata } from "@/lib/i18n/server";
import { ReadClient } from "./read-client";
import { DynamicMarker } from "@/components/dynamic-marker";

export async function generateMetadata() {
  return pageMetadata("read");
}

export default function ReadPage() {
  return (
    <>
      <ReadClient />
      <DynamicMarker />
    </>
  );
}
