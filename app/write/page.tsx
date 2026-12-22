import { DynamicMarker } from "@/components/dynamic-marker";
import { pageMetadata } from "@/lib/i18n/server";
import { WriteClient } from "./write-client";

export async function generateMetadata() {
  return pageMetadata("write");
}

export default function Page() {
  return (
    <>
      <WriteClient />
      <DynamicMarker />
    </>
  );
}
