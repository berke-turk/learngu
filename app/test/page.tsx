import { DynamicMarker } from "@/components/dynamic-marker";
import { pageMetadata } from "@/lib/i18n/server";
import { TestClient } from "./test-client";

export async function generateMetadata() {
  return pageMetadata("test");
}

export default function Page() {
  return (
    <>
      <TestClient />
      <DynamicMarker />
    </>
  );
}
