import { pageMetadata } from "@/lib/i18n/server";
import { LessonClient } from "./lesson-client";
import { DynamicMarker } from "@/components/dynamic-marker";

export async function generateMetadata() {
  return pageMetadata("lesson");
}

export default function LessonPage() {
  return (
    <>
      <LessonClient />
      <DynamicMarker />
    </>
  );
}
