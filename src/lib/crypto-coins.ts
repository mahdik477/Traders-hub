// Educational copy for the Crypto section, written for this site.
// Live prices are not stored here. They come from the public market API.

export type MemeCategory = "dogs" | "solana" | "culture" | "newer";

export type CryptoProfile = {
  /** CoinGecko id. Also the key on the live quote payload. */
  id: string;
  symbol: string;
  name: string;
  /** One line on the card. */
  hint: string;
  /** Short paragraphs in the details panel. */
  about: string[];
  categories: MemeCategory[];
  /** Shown before a category is chosen, so the page stays a small set. */
  featured: boolean;
};

export const MEME_CATEGORY_LABELS: Record<MemeCategory, string> = {
  dogs: "Dog coins",
  solana: "Solana memes",
  culture: "Frog and culture",
  newer: "Newer names",
};

export const MAINSTREAM: CryptoProfile[] = [
  {
    id: "bitcoin",
    symbol: "BTC",
    name: "Bitcoin",
    hint: "A digital coin people send without a bank.",
    about: [
      "Bitcoin is the first cryptocurrency a large number of people actually use. The network is a shared ledger: computers around the world check transfers, and no single bank sits in the middle.",
      "People use it to move value and, often, to hold it. The software caps how many coins can exist. That is a design fact, not a promise about the price.",
    ],
    categories: [],
    featured: true,
  },
  {
    id: "ethereum",
    symbol: "ETH",
    name: "Ethereum",
    hint: "The coin that pays for programs on Ethereum.",
    about: [
      "Ethereum is a blockchain people use to run programs, often called smart contracts, and to issue other tokens. Ether (ETH) is the coin that pays for those actions.",
      "A lot of other crypto, including many meme coins, is built on a chain like this. Ether is the fee coin for Ethereum. It is not a share in a company.",
    ],
    categories: [],
    featured: true,
  },
  {
    id: "solana",
    symbol: "SOL",
    name: "Solana",
    hint: "A fast chain. SOL pays the fees.",
    about: [
      "Solana is a blockchain built to confirm transactions quickly and cheaply. SOL is the coin used to pay fees on that network.",
      "Many newer tokens, including a lot of meme coins, are launched on Solana. Speed is a design goal. It does not make a token on Solana safer.",
    ],
    categories: [],
    featured: true,
  },
  {
    id: "binancecoin",
    symbol: "BNB",
    name: "BNB",
    hint: "The fee coin for BNB Chain.",
    about: [
      "BNB is the coin of BNB Chain. People use it to pay fees on that network and inside Binance’s own products. It is tied to one company’s ecosystem more than Bitcoin is.",
      "Holding BNB is not the same as owning a share of Binance. The coin’s role is fees and that ecosystem.",
    ],
    categories: [],
    featured: true,
  },
  {
    id: "ripple",
    symbol: "XRP",
    name: "XRP",
    hint: "A token built for moving money quickly.",
    about: [
      "XRP is the token of the XRP Ledger, which was built to move value between parties quickly. People mostly talk about it for payments, not for running general apps.",
      "A fast transfer is a feature of the ledger. It is not a guarantee about the price, and the token is not a bank account.",
    ],
    categories: [],
    featured: true,
  },
  {
    id: "cardano",
    symbol: "ADA",
    name: "Cardano",
    hint: "ADA pays fees on the Cardano chain.",
    about: [
      "Cardano is a blockchain that uses proof of stake: people lock ADA to help run the network, and ADA pays the fees.",
      "Staking is how that chain is secured. It is not a promise of profit, and this page does not suggest that you stake or buy ADA.",
    ],
    categories: [],
    featured: true,
  },
];

export const MEMES: CryptoProfile[] = [
  {
    id: "dogecoin",
    symbol: "DOGE",
    name: "Dogecoin",
    hint: "The original dog joke that still trades.",
    about: [
      "Dogecoin started in 2013 as a joke based on the Doge meme, a picture of a Shiba Inu. People have used it to tip and to transfer coins.",
      "It is one of the older meme coins, so it has a deeper market than a coin launched last week. It still moves hard when attention spikes. Age is not safety.",
    ],
    categories: ["dogs"],
    featured: true,
  },
  {
    id: "shiba-inu",
    symbol: "SHIB",
    name: "Shiba Inu",
    hint: "An Ethereum token built on the same dog joke.",
    about: [
      "Shiba Inu is an Ethereum token named after the dog in the Doge meme. It was launched as a joke and does not run its own payments network.",
      "You do not need SHIB to use Ethereum. It is traded because people want the meme, not because the chain requires it.",
    ],
    categories: ["dogs"],
    featured: true,
  },
  {
    id: "pepe",
    symbol: "PEPE",
    name: "Pepe",
    hint: "A frog meme token. The joke is the product.",
    about: [
      "Pepe is a token that uses the Pepe the Frog cartoon, a long-running internet meme. The coin is not the original cartoon, and it does not represent the artist.",
      "It does not power a general blockchain the way Ether does. The price follows attention to the meme.",
    ],
    categories: ["culture"],
    featured: true,
  },
  {
    id: "bonk",
    symbol: "BONK",
    name: "Bonk",
    hint: "A Solana dog coin, first given away widely.",
    about: [
      "Bonk is a dog-themed token on Solana. When it launched, a large share was given to existing Solana users rather than sold in one round.",
      "A wide giveaway is a distribution story. It does not mean the coin has a use beyond the meme, and it does not mean the price will hold.",
    ],
    categories: ["dogs", "solana"],
    featured: true,
  },
  {
    id: "dogwifcoin",
    symbol: "WIF",
    name: "dogwifhat",
    hint: "A Solana token of a dog in a hat.",
    about: [
      "dogwifhat is a Solana token whose picture is a dog wearing a knitted hat. There is no network you need the coin to operate.",
      "The hat is the whole idea. Coins like this can go quiet as soon as the joke stops travelling.",
    ],
    categories: ["dogs", "solana"],
    featured: true,
  },
  {
    id: "floki",
    symbol: "FLOKI",
    name: "Floki",
    hint: "A dog-themed token named for a pet.",
    about: [
      "Floki is a dog-themed token. The project says it was named after a dog. It trades on more than one chain.",
      "A story about a name is not a partnership you can verify from the coin, and it is not a reason to buy.",
    ],
    categories: ["dogs"],
    featured: true,
  },
  {
    id: "popcat",
    symbol: "POPCAT",
    name: "Popcat",
    hint: "A Solana token of the popping-cat meme.",
    about: [
      "Popcat is a Solana token based on the popping-cat internet meme, a photo that opens and shuts its mouth. The joke is the listing.",
      "It does not provide a service you pay for with the token. Trading interest is what the price is responding to.",
    ],
    categories: ["solana", "newer"],
    featured: false,
  },
  {
    id: "based-brett",
    symbol: "BRETT",
    name: "Brett",
    hint: "A Base token named after a comic character.",
    about: [
      "Brett is a token on the Base network, named after a character from the Boy’s Club comics — the same cartoon world people associate with Pepe.",
      "It is a culture meme, not a payments coin. Sharing a cartoon with another meme coin does not link their prices.",
    ],
    categories: ["culture"],
    featured: false,
  },
  {
    id: "goatseus-maximus",
    symbol: "GOAT",
    name: "Goatseus Maximus",
    hint: "A Solana token that spread after an AI account posted.",
    about: [
      "Goatseus Maximus (GOAT) is a Solana token that drew a crowd after an AI account on social media posted about a goat meme.",
      "The coin does not make that AI better, and a burst of posts is not a forecast. New coins that arrive this way can be abandoned just as quickly.",
    ],
    categories: ["newer"],
    featured: false,
  },
];

export const MEME_LESSONS: { title: string; body: string }[] = [
  {
    title: "What a meme coin is",
    body: "A token named after a joke, an animal, or an internet picture. Most do not run a payments network or a computing platform. The name and the crowd are the product.",
  },
  {
    title: "Why the price jumps",
    body: "Attention. A post, a meme, or a famous account can bring buyers in minutes. When that attention leaves, the price can fall just as fast.",
  },
  {
    title: "Thin markets",
    body: "Many meme coins trade in small pools. A modest order can move the price a lot. That is not how a deep market like Bitcoin usually behaves.",
  },
  {
    title: "Whales and new launches",
    body: "A few wallets often hold a large share. If they sell, the price can drop hard. New coins can be created in minutes, and the people who created them can sell into the rush.",
  },
  {
    title: "Rug pulls and pump-and-dumps",
    body: "A rug pull is when the people behind a coin remove the money supporting the price and leave. A pump-and-dump is a price pushed up, then sold into. Both are common here.",
  },
  {
    title: "Compared with major coins",
    body: "Bitcoin and Ethereum have years of use and a job on their own network. A meme coin can be a joke with a price, and it can fall to nearly nothing. Neither is a safe holding. The difference is how little it takes for a meme coin to collapse.",
  },
];

export const CURATED_IDS: string[] = [...MAINSTREAM, ...MEMES].map((coin) => coin.id);

export const MEME_IDS: string[] = MEMES.map((coin) => coin.id);

const BY_ID = new Map<string, CryptoProfile>([...MAINSTREAM, ...MEMES].map((coin) => [coin.id, coin]));

export function cryptoProfile(id: string): CryptoProfile | undefined {
  return BY_ID.get(id);
}
