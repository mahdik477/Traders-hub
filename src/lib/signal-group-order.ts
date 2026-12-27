import { useSyncExternalStore } from "react";
import type { SignalGroupView } from "@/lib/signal-group-types";

// One number per page load. Every group keeps its place while someone moves
// between pages, markets and filters, and a reload gives a new order.
const SEED = Math.floor(Math.random() * 2 ** 32);

const subscribe = () => () => {};

/** The page is built once for everybody, so the first draw in the browser has
 *  to use the same fixed order as the built page. The random one follows. */
export function useSignalOrderSeed(): number {
  return useSyncExternalStore(subscribe, () => SEED, () => 0);
}

/** Mixes the seed with a group's slug into a repeatable random-looking number. */
function shuffleKey(slug: string, seed: number): number {
  let hash = seed;
  for (let i = 0; i < slug.length; i += 1) {
    hash = Math.imul(hash ^ slug.charCodeAt(i), 0x5bd1e995);
    hash ^= hash >>> 15;
  }
  hash = Math.imul(hash ^ (hash >>> 13), 0xc2b2ae35);
  return (hash ^ (hash >>> 16)) >>> 0;
}

/** Random order. With `partnerFirst`, the partner group leads it. */
export function randomSignalOrder(groups: SignalGroupView[], seed: number, partnerFirst = false): SignalGroupView[] {
  return groups
    .map((group) => ({ group, key: shuffleKey(group.slug, seed) }))
    .sort((a, b) => (partnerFirst ? Number(b.group.recommended) - Number(a.group.recommended) : 0) || a.key - b.key)
    .map(({ group }) => group);
}
