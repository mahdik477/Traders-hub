import { ChevronDown } from "lucide-react";

type Piece = {
  title: string;
  summary: string;
  body: string[];
};

const PIECES: Piece[] = [
  {
    title: "What a cryptocurrency is",
    summary: "A digital unit of value, recorded by a network instead of a bank.",
    body: [
      "A cryptocurrency is a unit people can send to each other over the internet. There is no paper note, and the balance does not sit in one bank’s database. A network of computers running the same software keeps the record.",
      "Some coins pay for actions on their own network. Some are used to move value. Some are mostly traded. A price on a screen is the latest trade. It is not a promise of what the coin will be worth later.",
    ],
  },
  {
    title: "Blockchain, and how a transfer gets checked",
    summary: "Transfers are batched into blocks. The network checks them before they stick.",
    body: [
      "A blockchain is a list of records, called blocks, linked in order. Each block points at the one before it. Changing an old entry means rewriting every block after it, which the rest of the network will not accept.",
      "Before a transfer is added, computers check two things: that the sender’s coins are really there, and that the message was signed with the right key.",
      "Proof of work, often called mining, is the check Bitcoin uses. Computers race to solve a puzzle. The winner adds the next block and is paid newly issued coins plus fees. The electricity and the hardware are the cost of making a rewrite expensive.",
      "Proof of stake is the check Ethereum uses. People lock coins, called a stake, for a turn at adding the next block. If they sign off a false record, the network can take some of those locked coins. It uses far less electricity than mining. Locking coins is how that chain is secured. It is not a promise that the price will rise.",
    ],
  },
  {
    title: "Decentralisation, and why people care",
    summary: "Many computers keep the same record. No single company can quietly edit it.",
    body: [
      "Decentralised means copies of the ledger sit with many independent operators. No one of them can change everyone else’s copy on their own.",
      "That matters because a transfer does not need one company to be open, honest, or still in business. The other side of the same fact: there is often nobody who can undo a payment you did not mean to send.",
      "A project can use the word and still be run by a small group that is able to change the rules. The label on a website is not proof.",
    ],
  },
  {
    title: "Coins and tokens",
    summary: "A coin is the native money of its own chain. A token is issued on someone else’s.",
    body: [
      "Bitcoin is a coin: it belongs to the Bitcoin network, and fees on that network are paid in it. Ether is the coin of Ethereum. SOL is the coin of Solana.",
      "A token is created by a program on a chain that already exists. Many meme coins are tokens. Moving them still costs the chain’s own coin, ether or SOL, as a fee.",
      "A token does not automatically have a job. Some are used inside an app. Many exist to be traded and nothing else.",
    ],
  },
  {
    title: "Wallets, keys, and who actually holds them",
    summary: "The keys move the coins. If you do not hold the keys, someone else does.",
    body: [
      "A wallet is an app or a device that stores keys. The address is the public destination, safe to share, a bit like an account number. The private key signs the transfer. A seed phrase is a list of words that can recreate that key.",
      "Anyone with the key can move the coins. There is no “forgot password” on the chain itself.",
      "Custodial means a company, often an exchange, holds the keys and you log in with a password. If they are hacked, freeze withdrawals, or shut down, you are asking them to give the coins back.",
      "Self-custody means you hold the keys. Nobody else can freeze them. If the seed phrase is lost, or someone else sees it, the coins go with it.",
      "“Not your keys, not your coins” is the short version of that split. It is a description of who can move the coins, not a recommendation to pick one setup.",
    ],
  },
  {
    title: "Exchanges: where people buy, sell and trade",
    summary: "A marketplace that matches one person’s coins with another person’s money or coins.",
    body: [
      "A centralised exchange is a company. You deposit money or coins, and the trades are recorded on their books. Their fees, their rules, and their security apply. You are their customer.",
      "A decentralised exchange is a program on a blockchain. A wallet connects to it and the trade leaves from keys you hold. There is no account to freeze, and no desk that can reverse a coin sent to the wrong place.",
      "Buying, selling and trading are the same swap seen from each side: one person gives a coin, another gives money or a different coin, at a price both accept. Nothing on this page suggests that you do any of those.",
    ],
  },
  {
    title: "What moves the price",
    summary: "The price is the latest trade. Supply, attention, rules and the wider news all shove it.",
    body: [
      "Supply. Some coins have a cap written into the software. Bitcoin cuts the amount of new coins on a fixed schedule. That cut is called a halving. It changes how many new coins appear. It is not a forecast that the price will rise.",
      "Demand and adoption. More people wanting to hold or use a coin can lift the price. If they leave, it can fall. A widely shared post or a new app can do either of those in a day.",
      "Regulation. A ban, a court case, or a new rule can change who is allowed to trade, and on what terms.",
      "The wider news. Interest rates, the dollar, and the mood in other markets often move crypto prices on the same day, because many of the same people trade both.",
      "These are reasons a price moved. They are not a signal for what it will do next.",
    ],
  },
  {
    title: "Volatility, and the ordinary ways coins are lost",
    summary: "The price can jump hard in a day. The usual losses are hacks, scams, lost keys and leverage.",
    body: [
      "Volatility means the price moves a lot. A coin can drop by a large share of its price and still be the same project the next morning. A quiet week does not mean the next one will be quiet.",
      "Hacks. Exchanges, apps and bridges get broken into. Coins sitting there can be taken.",
      "Scams. Fake support accounts, copied websites, and any message that says send coins in order to receive more. A promise of a sure gain is a warning sign.",
      "Lost keys. A seed phrase in a photo, an email or a chat is a seed phrase someone else can use. The chain cannot issue a new one.",
      "Leverage. Borrowing so a trade is larger than the money put in. A small move the wrong way can wipe out that money. It can happen quickly.",
    ],
  },
  {
    title: "Stablecoins",
    summary: "A token built to stay near one unit of ordinary money, usually one US dollar.",
    body: [
      "The issuer, or a program, tries to hold that price, called the peg, by keeping reserves or by creating and destroying tokens as people trade. Tether (USDT) and USD Coin (USDC) are two that people use to move a dollar-like balance between exchanges without a bank transfer.",
      "“Built to stay near” is not “guaranteed”. Pegs have broken. A stablecoin can be frozen, poorly backed, or simply fail. It is not cash in your hand, and it is not a bank deposit.",
    ],
  },
  {
    title: "Market cap and volume, the two figures on the cards",
    summary: "Market cap is price times supply. Volume is how much changed hands. Neither is a score.",
    body: [
      "Market cap is the latest price multiplied by the number of coins the data source counts as existing. A large number means the coin is large at today’s price. It is not a mark of quality, safety, or profit. Two sites can disagree, because they count the supply differently.",
      "Volume is the value that traded over about the last 24 hours. A high figure means many trades. A low figure means a modest order can move the price a lot. Busy is not the same as good.",
      "Both numbers come from a public feed. They can be delayed, and they can be briefly wrong.",
    ],
  },
];

const GLOSSARY: { term: string; meaning: string }[] = [
  { term: "Address", meaning: "The public destination coins are sent to. Safe to share." },
  { term: "Private key", meaning: "The secret that signs a transfer. Anyone who has it can move the coins." },
  { term: "Seed phrase", meaning: "A word list that recreates a private key. Treat it as the key." },
  { term: "Gas", meaning: "The fee paid to a chain to process a transaction." },
  { term: "Block", meaning: "A batch of checked transactions, linked to the batch before it." },
  { term: "Miner", meaning: "A computer doing proof-of-work to add the next block." },
  { term: "Validator", meaning: "A participant who locks coins to take a turn adding a block, under proof of stake." },
  { term: "Halving", meaning: "Bitcoin’s scheduled cut in the number of new coins issued per block." },
  { term: "Peg", meaning: "The price a stablecoin is aiming to stay near, often one US dollar." },
  { term: "Custodian", meaning: "A company that holds coins for its customers." },
  { term: "Liquidity", meaning: "How easily a coin can be traded without the order itself moving the price." },
  { term: "Leverage", meaning: "A trade made larger with borrowed money. Losses are larger too." },
];

export default function CryptoExplainer() {
  return (
    <section aria-labelledby="crypto-explainer-heading" className="mt-10">
      <p className="eyebrow">Start here</p>
      <h2 id="crypto-explainer-heading" className="section-title mt-2 text-2xl sm:text-3xl">
        What crypto is
      </h2>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
        Eleven short pieces for someone starting from zero. The line under each title is the whole idea. Open one
        when you want the rest. This is an explanation, not a suggestion to buy, sell or hold anything.
      </p>
      <ol className="mt-5 grid grid-cols-1 gap-3">
        {PIECES.map((piece, index) => (
          <li key={piece.title} className="sg-in" style={{ animationDelay: `${index * 40}ms` }}>
            <PieceRow index={index + 1} piece={piece} />
          </li>
        ))}
        <li className="sg-in" style={{ animationDelay: `${PIECES.length * 40}ms` }}>
          <details className="group rounded-2xl border border-border bg-surface open:border-accent/40">
            <summary className="flex min-h-11 cursor-pointer list-none items-start gap-3 px-4 py-4 sm:items-center sm:px-5 [&::-webkit-details-marker]:hidden">
              <Number n={PIECES.length + 1} />
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold text-foreground">A short glossary</span>
                <span className="mt-0.5 block text-sm leading-5 text-muted">
                  Twelve words the rest of this page uses, in one line each.
                </span>
              </span>
              <ChevronDown
                aria-hidden="true"
                className="mt-1 size-4 shrink-0 text-muted transition-transform duration-200 group-open:rotate-180 motion-reduce:transition-none sm:mt-0"
              />
            </summary>
            <dl className="grid grid-cols-1 gap-x-8 gap-y-3 border-t border-border px-4 py-4 sm:grid-cols-2 sm:px-5">
              {GLOSSARY.map((entry) => (
                <div key={entry.term}>
                  <dt className="text-sm font-medium text-foreground">{entry.term}</dt>
                  <dd className="mt-0.5 text-sm leading-5 text-muted">{entry.meaning}</dd>
                </div>
              ))}
            </dl>
          </details>
        </li>
      </ol>
    </section>
  );
}

function PieceRow({ index, piece }: { index: number; piece: Piece }) {
  return (
    <details className="group rounded-2xl border border-border bg-surface open:border-accent/40">
      <summary className="flex min-h-11 cursor-pointer list-none items-start gap-3 px-4 py-4 sm:items-center sm:px-5 [&::-webkit-details-marker]:hidden">
        <Number n={index} />
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-semibold text-foreground">{piece.title}</span>
          <span className="mt-0.5 block text-sm leading-5 text-muted">{piece.summary}</span>
        </span>
        <ChevronDown
          aria-hidden="true"
          className="mt-1 size-4 shrink-0 text-muted transition-transform duration-200 group-open:rotate-180 motion-reduce:transition-none sm:mt-0"
        />
      </summary>
      <div className="space-y-3 border-t border-border px-4 py-4 sm:px-5 sm:pl-16">
        {piece.body.map((paragraph) => (
          <p key={paragraph} className="max-w-2xl text-sm leading-6 text-muted">
            {paragraph}
          </p>
        ))}
      </div>
    </details>
  );
}

function Number({ n }: { n: number }) {
  return (
    <span
      aria-hidden="true"
      className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-accent/12 font-mono text-xs text-accent sm:mt-0"
    >
      {String(n).padStart(2, "0")}
    </span>
  );
}
