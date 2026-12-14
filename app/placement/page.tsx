import { pageMetadata } from "@/lib/i18n/server";
import { PlacementClient } from "./placement-client";

export async function generateMetadata() {
  return pageMetadata("placement");
}

export default function PlacementPage() {
  return <PlacementClient />;
}
