import type { Metadata } from "next";
import BrokersBrowse from "@/components/BrokersBrowse";
import { BROKER_CATEGORY_DESCRIPTIONS } from "@/lib/broker-types";

export const metadata: Metadata = {
  title: "Crypto exchanges compared",
  description: BROKER_CATEGORY_DESCRIPTIONS.crypto,
};

export default function CryptoExchangesPage() {
  return <BrokersBrowse category="crypto" />;
}