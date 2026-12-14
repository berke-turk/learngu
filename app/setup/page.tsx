import { pageMetadata } from "@/lib/i18n/server";
import { SetupClient } from "./setup-client";

export async function generateMetadata() {
  return pageMetadata("setup");
}

export default function SetupPage() {
  return <SetupClient />;
}
