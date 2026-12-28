import type { Metadata } from "next";
import BrokersBrowse from "@/components/BrokersBrowse";
import { BROKER_CATEGORY_DESCRIPTIONS } from "@/lib/broker-types";

export const metadata: Metadata = {
  title: "Forex and CFD brokers compared",
  description: BROKER_CATEGORY_DESCRIPTIONS.cfd,
};

export default function BrokersPage() {
  return <BrokersBrowse category="cfd" />;
}
