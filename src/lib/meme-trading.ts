// "How to trade meme coins" on /crypto/memes. Written for this site.
// Teaching only: no outbound links to the platforms, no ranking, no pick.
// Fees were read on MEME_FEES_CHECKED. Re-read them before changing that date.

export const MEME_FEES_CHECKED = "28 December 2026";

export type MemeStep = { title: string; body: string };

export const EXCHANGE_STEPS: MemeStep[] = [
  {
    title: "Open an account",
    body: "Use an exchange licensed where you live. It will ask for identity documents, and most only accept people aged 18 or over.",
  },
  {
    title: "Add money",
    body: "A bank transfer or a card. The two often cost different amounts, and the exchange shows the fee before you confirm.",
  },
  {
    title: "Find the coin",
    body: "Search the ticker, then read the full name. Different coins can share the same few letters.",
  },
  {
    title: "Choose the order",
    body: "A market order trades now at whatever price is there. A limit order waits for the price you typed, and may never fill.",
  },
  {
    title: "Sell or withdraw",
    body: "The coins stay in the exchange’s account until you do one of these. Selling is the same screen the other way round.",
  },
];

export const WALLET_STEPS: MemeStep[] = [
  {
    title: "Set up a wallet",
    body: "Install it from the maker’s own site. Write the recovery words on paper. Anyone who sees them can take everything in the wallet.",
  },
  {
    title: "Get the network’s own coin",
    body: "SOL on Solana, ETH on Ethereum and Base, BNB on BNB Chain. People usually buy it on an exchange and withdraw it to the wallet’s address. Match the network, or the coins can be lost.",
  },
  {
    title: "Copy the token’s contract address",
    body: "Anyone can create a token with a famous name. The address is the only thing that tells the real one from a copy. Compare it in two places, never from a chat message.",
  },
  {
    title: "Read the quote",
    body: "Paste the address into a swap site and enter an amount. Before you agree it shows what you would receive, the fees, and the price impact.",
  },
  {
    title: "Approve it in the wallet",
    body: "Read what you are signing. Nobody can reverse a swap afterwards. Keep some of the network’s coin back, because selling costs a network fee too.",
  },
  {
    title: "Sell",
    body: "The same swap in reverse. It only works if the pool still has money in it and the token allows selling. Some do not.",
  },
];

export type MemePlatform = { name: string; does: string; networks: string; fee: string };

export type MemePlatformGroup = { title: string; note: string; platforms: MemePlatform[] };

/** A to Z inside each group. */
export const MEME_PLATFORM_GROUPS: MemePlatformGroup[] = [
  {
    title: "Wallets",
    note: "Hold your keys and sign your trades. Most have a swap button built in.",
    platforms: [
      { name: "MetaMask", does: "App and browser wallet", networks: "Ethereum, Base, BNB Chain, Solana and others", fee: "0.875% on swaps" },
      { name: "Phantom", does: "App and browser wallet", networks: "Solana, Ethereum, Base, BNB Chain and others", fee: "0.85% on most swaps" },
    ],
  },
  {
    title: "Swap sites",
    note: "Called decentralised exchanges, or DEXs. You connect a wallet and trade against a pool of coins.",
    platforms: [
      { name: "Jupiter", does: "Searches many Solana pools for a price", networks: "Solana", fee: "0% to 0.5%, highest for new tokens" },
      { name: "Raydium", does: "Runs its own pools", networks: "Solana", fee: "0.25% in a standard pool, up to 4% in others" },
      { name: "Uniswap", does: "Runs its own pools", networks: "Ethereum, Base, BNB Chain and others", fee: "Usually 0.01% to 1%, set by the pool" },
    ],
  },
  {
    title: "Launchpads",
    note: "Where new tokens are created. Anyone can make one in minutes, and most fade quickly.",
    platforms: [
      { name: "pump.fun", does: "Creates tokens and trades them", networks: "Solana", fee: "1.25% on new tokens, plus 0.45% on its own site or app" },
    ],
  },
  {
    title: "Trading terminals",
    note: "Faster screens built for quick trades. Their fee is added to the pool’s fee. Check who holds the wallet keys before you send anything.",
    platforms: [
      { name: "Axiom", does: "Charts, new-token feed and orders", networks: "Mainly Solana", fee: "Up to 1%" },
      { name: "GMGN", does: "Charts, wallet tracking and orders", networks: "Solana, Ethereum, Base, BNB Chain, Tron", fee: "1%" },
      { name: "Photon", does: "Charts and orders", networks: "Mainly Solana", fee: "1%" },
    ],
  },
  {
    title: "Checking tools",
    note: "For looking, not trading. A clean result does not make a token safe.",
    platforms: [
      { name: "DEX Screener", does: "Charts, pool size and token age. Projects can pay to trend", networks: "Many", fee: "Free to look" },
      { name: "RugCheck", does: "Flags risky token settings and large holders", networks: "Solana", fee: "Free to look" },
      { name: "Solscan", does: "Shows holders and every transfer", networks: "Solana", fee: "Free to look" },
    ],
  },
];

/** Each trade's percentage fee, charged once to buy and once to sell. */
export const MEME_COST_EXAMPLES: { route: string; parts: string; ratePct: number }[] = [
  { route: "An exchange charging 0.10%", parts: "0.10% each way", ratePct: 0.1 },
  { route: "An exchange charging 0.80%", parts: "0.80% each way", ratePct: 0.8 },
  { route: "Phantom, through a 0.25% pool", parts: "0.85% + 0.25% each way", ratePct: 1.1 },
  { route: "A new token on pump.fun’s site", parts: "1.25% + 0.45% each way", ratePct: 1.7 },
  { route: "A new pump.fun token through a 1% terminal", parts: "1.25% + 1% each way", ratePct: 2.25 },
];

/** What fees take from an amount bought and sold straight back at an unchanged price. */
export function roundTripFee(amount: number, ratePct: number): number {
  const keep = 1 - ratePct / 100;
  return amount * (1 - keep * keep);
}

export const MEME_TRADE_TERMS: MemeStep[] = [
  {
    title: "Slippage",
    body: "How much worse than the quote you will accept. Too low and the swap fails. Too high and you can be filled at a much worse price, sometimes by bots that trade just ahead of you.",
  },
  {
    title: "Price impact",
    body: "How far your own order moves the price. In a small pool, even a modest order can move it a lot. A smaller order moves it less.",
  },
  {
    title: "Network and priority fees",
    body: "Paid to the network for each transaction, with an optional extra to be handled sooner. A failed swap can still cost the network fee.",
  },
  {
    title: "Market cap, not price",
    body: "A coin at $0.00001 is not cheap. There may be hundreds of billions of them. Market cap is the price multiplied by the supply.",
  },
];
