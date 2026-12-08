/** Public market figures for one coin. Not a rating and not a forecast. */
export type CryptoQuote = {
  id: string;
  symbol: string;
  name: string;
  price: number;
  /** Percent change versus about 24 hours ago. */
  changePct: number;
  marketCap: number | null;
  volume: number | null;
  /** Chart points. The last value is the current price. */
  points: number[];
  delayed: boolean;
};

export type CryptoPriceSource = "coingecko" | "yahoo" | "cache" | "none";

/** Where the short mover list was taken from. */
export type CryptoMoverScope = "category" | "listed";

export type CryptoPricePayload = {
  source: CryptoPriceSource;
  updatedAt: string | null;
  quotes: Record<string, CryptoQuote>;
  /** At most five coins. A large move is not a suggestion to trade. */
  movers: CryptoQuote[];
  moversScope: CryptoMoverScope;
  delayed: boolean;
};
