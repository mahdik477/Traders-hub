import Blocks from "@/components/blocks/Blocks";
import {
  BROKER_CATEGORY_LABELS,
  BROKER_CATEGORY_ORDER,
  BROKER_CATEGORY_PATHS,
  type BrokerCategory,
} from "@/lib/broker-types";
import type { Tone } from "@/components/blocks/tones";

const TONES: Record<BrokerCategory, Tone> = { cfd: "gold", stocks: "ivory", crypto: "ochre" };

/** The three kinds of broker, each a colour block, and the question finder. */
export default function BrokerCategoryNav({ active }: { active: BrokerCategory }) {
  return (
    <div className="mt-2 grid grid-cols-1 gap-2 lg:grid-cols-[3fr_1fr]">
      <Blocks
        label="Broker types"
        cols={3}
        items={BROKER_CATEGORY_ORDER.map((id) => ({
          key: id,
          href: BROKER_CATEGORY_PATHS[id],
          label: BROKER_CATEGORY_LABELS[id],
          tone: TONES[id],
          active: id === active,
        }))}
      />
      <Blocks
        label="Broker finder"
        cols={1}
        items={[{ key: "find", href: "/brokers/find-my-broker", label: "Find my broker", note: "A few questions", tone: "umber" }]}
      />
    </div>
  );
}
