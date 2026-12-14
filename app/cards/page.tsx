import { pageMetadata } from "@/lib/i18n/server";
import { CardsClient } from "./cards-client";

export async function generateMetadata() {
  return pageMetadata("cards");
}

export default function CardsPage() {
  return <CardsClient />;
}
