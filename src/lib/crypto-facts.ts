// Figures read from CoinGecko's public markets API on 2026-12-14.
// https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd
// Launch dates are CoinGecko genesis_date when that field was present. Otherwise null.
export type CoinFact = {
  launched: string | null;
  athUsd: number;
  athDate: string;
  priceUsd: number;
  /** Percent below the recorded high, using the 14 Dec 2026 price. */
  fallPct: number;
};
export const COIN_FACT_DATE = "2026-12-14";
export const COIN_FACTS: Record<string, CoinFact> = {
  "bitcoin": { launched: "2009-01-03", athUsd: 126080, athDate: "2025-10-06", priceUsd: 46809, fallPct: 62.9 },
  "ethereum": { launched: "2015-07-30", athUsd: 4946.05, athDate: "2025-08-24", priceUsd: 1450.17, fallPct: 70.7 },
  "tether": { launched: null, athUsd: 1.32, athDate: "2018-07-23", priceUsd: 0.999463, fallPct: 24.3 },
  "usd-coin": { launched: null, athUsd: 1.043, athDate: "2018-11-14", priceUsd: 0.999723, fallPct: 4.1 },
  "binancecoin": { launched: "2017-07-08", athUsd: 1369.99, athDate: "2025-10-13", priceUsd: 446.28, fallPct: 67.4 },
  "ripple": { launched: null, athUsd: 3.65, athDate: "2025-07-17", priceUsd: 0.775059, fallPct: 78.8 },
  "solana": { launched: null, athUsd: 293.31, athDate: "2025-01-19", priceUsd: 57.2, fallPct: 80.5 },
  "tron": { launched: "2017-08-28", athUsd: 0.431288, athDate: "2024-12-03", priceUsd: 0.277943, fallPct: 35.6 },
  "hyperliquid": { launched: null, athUsd: 97.96, athDate: "2026-09-23", priceUsd: 61.56, fallPct: 37.2 },
  "zcash": { launched: "2016-10-28", athUsd: 3191.93, athDate: "2016-10-28", priceUsd: 706.07, fallPct: 77.9 },
  "dogecoin": { launched: "2013-12-08", athUsd: 0.731578, athDate: "2021-05-07", priceUsd: 0.04745493, fallPct: 93.5 },
  "chainlink": { launched: "2017-09-16", athUsd: 52.7, athDate: "2021-05-09", priceUsd: 7.18, fallPct: 86.4 },
  "monero": { launched: null, athUsd: 797.73, athDate: "2026-01-14", priceUsd: 344.9, fallPct: 56.8 },
  "cardano": { launched: null, athUsd: 3.09, athDate: "2021-09-01", priceUsd: 0.12328, fallPct: 96.0 },
  "stellar": { launched: null, athUsd: 0.875563, athDate: "2018-01-02", priceUsd: 0.121734, fallPct: 86.1 },
  "shiba-inu": { launched: null, athUsd: 8.616e-05, athDate: "2021-10-27", priceUsd: 3.25e-06, fallPct: 96.2 },
  "pepe": { launched: null, athUsd: 2.803e-05, athDate: "2024-12-09", priceUsd: 3.61e-06, fallPct: 87.1 },
  "bonk": { launched: null, athUsd: 5.825e-05, athDate: "2024-11-19", priceUsd: 1.88e-06, fallPct: 96.8 },
  "dogwifcoin": { launched: null, athUsd: 4.83, athDate: "2024-03-31", priceUsd: 0.112774, fallPct: 97.7 },
  "floki": { launched: null, athUsd: 0.00034495, athDate: "2024-06-04", priceUsd: 1.408e-05, fallPct: 95.9 },
  "popcat": { launched: null, athUsd: 2.05, athDate: "2024-11-17", priceUsd: 0.0240194, fallPct: 98.8 },
  "based-brett": { launched: null, athUsd: 0.234204, athDate: "2024-12-01", priceUsd: 0.00260701, fallPct: 98.9 },
  "goatseus-maximus": { launched: null, athUsd: 1.35, athDate: "2024-11-17", priceUsd: 0.00992312, fallPct: 99.3 },
  "official-trump": { launched: null, athUsd: 73.43, athDate: "2025-01-19", priceUsd: 0.809597, fallPct: 98.9 },
  "spx6900": { launched: null, athUsd: 2.27, athDate: "2025-07-28", priceUsd: 0.236297, fallPct: 89.6 },
  "pudgy-penguins": { launched: null, athUsd: 0.068447, athDate: "2024-12-17", priceUsd: 0.00320477, fallPct: 95.3 },
  "fartcoin": { launched: null, athUsd: 2.48, athDate: "2025-01-19", priceUsd: 0.058023, fallPct: 97.7 },
};
