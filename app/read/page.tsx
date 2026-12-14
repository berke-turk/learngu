import { pageMetadata } from "@/lib/i18n/server";
import { ReadClient } from "./read-client";

export async function generateMetadata() {
  return pageMetadata("read");
}

export default function ReadPage() {
  return <ReadClient />;
}
