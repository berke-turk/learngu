import { DynamicMarker } from "@/components/dynamic-marker";
import { pageMetadata } from "@/lib/i18n/server";
import { WordsClient } from "./words-client";

export async function generateMetadata() {
  return pageMetadata("words");
}

export default function WordsPage() {
  return (
    <>
      <WordsClient />
      <DynamicMarker />
    </>
  );
}
