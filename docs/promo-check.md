# How promo codes are checked

Follow this every time (Mondays, and any extra check). Kian's rule, 28 Dec 2026:
check every firm's own site. If the offer is there, update the code, discount and
date. If it is gone, remove it. Add new codes. Check the same way every time.

## Steps for each firm
1. Open the pages in the table, in order. Only the firm's own pages count, never
   coupon sites, affiliates or search results.
2. Read with a real browser (Kian's Chrome) if one is connected. Wait 5 seconds
   for banners and prices to load. Read the top banner, pop-up, price picker and
   the code beside the price.
3. Without a browser, use a page fetch. It returns a saved copy with a
   `retrieved_at` date: date the deal with that day, not today. A result with no
   stored-copy note was fetched live. "retrieved_at: unknown" does not count.
4. Record the result:
   - **Same offer:** set `_notes.promo_checked`.
   - **Changed or new:** update `promo_code`, prices, `promo_terms`, `promo_ends`
     and `_notes.promo_note`, then the date. If the site shows no discounted
     prices, set every `promo` to null and use `promo_percent`.
   - **Site opened and read properly, offer gone:** remove the code and prices.
   - **Site would not open, or only a script-built page came back:** change
     nothing, keep the old date, and name the firm to Kian. That is not "gone".
5. Leave `last_verified` alone unless every price and rule was re-read.
6. Never enter an email, sign up, or go through checkout to get a code.
7. Prefer a public code for everyone. Put new-customer or first-purchase limits
   in `promo_terms`. Ignore referral offers.

"Chrome" = the offer or its prices only show in a real browser.
"Fetch" = a page fetch showed the offer on 28 Dec 2026.

| Firm | Pages to read | How | What to know |
|---|---|---|---|
| Alpha Capital Group | alphacapitalgroup.uk/alpha-capital-discount-codes | Fetch | Its own list of codes with dates. Use the one for all accounts |
| Alpha Funded | alphafunded.com (banner, challenge builder) | Chrome | Builder shows price, code and percent; click each market, plan and size. Fetch shows nothing |
| Apex Trader Funding | apextraderfunding.com/coupon-code, then homepage banner and picker | Chrome | Changes almost daily. The fetched coupon page can be very old |
| AquaFunded | aquafunded.com | Fetch | Banner and one price example |
| Audacity Capital | audacity.capital (banner, price widget) | Fetch | Three plan tabs; tabs need Chrome |
| Blue Guardian | blueguardian.com | Fetch | One code for CFDs and futures; futures prices need Chrome |
| Breakout | breakoutprop.com | Chrome | Fetch copy has no date |
| BrightFunded | brightfunded.com | Chrome | CFDs and futures can have different codes. Fetched copy was a day old and wrong |
| Bulenox | bulenox.com | Fetch | Permanent code BULENOX, amount not stated, so it is not on Deals |
| Crypto Fund Trader | cryptofundtrader.com | Fetch | No offer on 27 Dec |
| City Traders Imperium | citytradersimperium.com | Fetch | No offer on 28 Dec |
| E8 Markets | e8markets.com (CFDs), e8futures.com (futures) | Chrome | Separate codes: SANTA for CFDs, E8 for futures |
| Earn2Trade | earn2trade.com | Fetch | Different percent for Access and the older plans |
| Elite Trader Funding | elitetraderfunding.app | Fetch | Banner lists which evaluations are covered |
| Finotive Funding | finotivefunding.com | Fetch | FAQ gives exact dates |
| Fintokei | fintokei.com | Fetch | New-customer code only |
| For Traders | fortraders.com, fortraders.com/challenges (all prices), promo article on help.fortraders.com | Fetch | The challenges page has every price |
| FTMO | ftmo.com/en (pricing table) | Chrome | No code; look for a crossed-out price on 1-Step and 2-Step. The 20% banner is a referral offer |
| FTUK | ftuk.com | Fetch | Prices per size need Chrome |
| Funded Futures Network | fundedfuturesnetwork.com | Fetch | Percent depends on the platform |
| Funded Trading Plus | fundedtradingplus.com | Fetch | Banner plus one price example |
| FundedNext | fundednext.com (CFDs), fundednext.com/futures | Chrome | Separate CFD and futures offers. Multi-account discounts are not a promo |
| FunderPro | funderpro.com | Fetch | Earlier codes were in a homepage banner |
| FundingPips | fundingpips.com | Chrome | Fetch copy has no date. New-customer code in a banner |
| FXIFY | fxify.com | Fetch | Announcements section lists codes and end dates |
| Goat Funded Trader | goatfundedtrader.com, /model | Fetch for codes, Chrome for prices | Prices per plan need the picker. Separate codes for challenges and Instant; ignore the new-customer code |
| Hola Prime | holaprime.com/forex/ then 1-step-prime-challenge, 2-step-prime-challenge, 2-step-lite-challenge, direct-account, 1-step-fly, 2-step-fly, direct-fly | Chrome | Every plan has its own code; fetch only shows the banner |
| Instant Funding | instantfunding.com | Chrome | The page keeps old Black Friday codes hidden in it; only trust what is visible |
| Lark Funding | larkfunding.com | Fetch | No offer on 28 Dec |
| Lucid Trading | lucidtrading.com | Chrome | Fetch shows the code but no prices |
| Maven Trading | maventrading.com | Fetch | Site-wide code; OMO is only for Omo plans |
| Ment Funding | mentfunding.com | Fetch | Code is on the "Copy Code" button |
| MyFundedFutures | myfundedfutures.com | Fetch | Banner code; ignore the bigger first-purchase offer |
| OneUp Trader | oneuptrader.com | Fetch | No offer on 28 Dec |
| Phidias | phidiaspropfirm.com | Chrome | Ignore the pop-up code that needs an email |
| PipFarm | pipfarm.com | Fetch | No offer on 27 Dec |
| Rebels Funding | rebelsfunding.com/programs/gold-1-phase/ and silver-2-phase/ | Fetch | The homepage does not show the code; program pages do |
| SabioTrade | sabiotrade.com | Fetch | No offer on 28 Dec |
| Take Profit Trader | takeprofittrader.com | Chrome | Fetch returns an empty page. Takes about 10 seconds to load |
| The Trading Pit | thetradingpit.com | Fetch | One-day sales: check the date |
| The5ers | the5ers.com, the5ers.com/high-stakes/ | Fetch | No offer on 29 Dec (read live). If the copy is old, use Chrome |
| Top One Futures | toponefutures.com | Fetch | Percent differs by plan; also has buy-one-get-one offers |
| Topstep | topstep.com | Fetch | No offer on 28 Dec |
| Trade The Pool | tradethepool.com | Chrome | Offers appear as pop-up images |
| TradeDay | tradeday.com | Fetch | Shows the exact end date |
| Tradeify | tradeify.co, tradeify.co/#pricing | Chrome | The page also holds old codes (SEP, NOV); trust the banner |
| Tx3 Funding | tx3futures.com/en | Chrome | Fetch shortened the code from BF50 to BF |
| UProfit | uprofit.com | Fetch | Banner code; site does not show the reduced price |

Leeloo is hidden on our site, so it is not checked.
