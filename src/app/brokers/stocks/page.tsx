import type { Metadata } from "next";
import BrokersBrowse from "@/components/BrokersBrowse";
import { BROKER_CATEGORY_DESCRIPTIONS } from "@/lib/broker-types";

export const metadata: Metadata = {
  title: "Stock brokers compared",
  description: BROKER_CATEGORY_DESCRIPTIONS.stocks,
};

export default function StockBrokersPage() {
  return <BrokersBrowse category="stocks" />;
}
