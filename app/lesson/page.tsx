import { pageMetadata } from "@/lib/i18n/server";
import { LessonClient } from "./lesson-client";

export async function generateMetadata() {
  return pageMetadata("lesson");
}

export default function LessonPage() {
  return <LessonClient />;
}
