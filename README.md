# Fable Market Exchange — v1.0 — Stable Single-Player Edition

FMX is a fictional browser-based economic strategy simulation set in Fable. Marks and securities are imaginary.

## Play
Public single-player edition: https://tenjyn.github.io/fable-market-exchange/
Read-only 1,000-day sample: https://tenjyn.github.io/fable-market-exchange/index.html?sample=1000

To run locally, serve the repository with `python -m http.server 8000 --bind 127.0.0.1` and visit http://127.0.0.1:8000/. Use a modern browser with Web Locks and IndexedDB. Existing browser saves are retained. Export a backup in Bank & Saves before upgrades, imports or resets.

## Market and calendar
20 active securities, 10 regions, 7 sectors, 10 institutional traders and six manufacturing chains. FMX Composite and every regional index use the same fixed active lineup, equal weighted and normalized to 100 opening points. Historical index points are recomputed only from retained constituent closing prices with complete coverage; older aggregate indices and goods totals are not relabeled as comparable data. Inactive catalog records are retained solely for compatibility with old saves, liquidation, contractual income and existing contracts. Ordinary economic scenarios, price discovery, production, shipment matching and new GM targets use active securities only. Old inventory records and aggregate history remain in saves, but do not contribute to active market statistics. Daily change means previous recorded close, while since-opening returns are labeled separately.

Automatic closing occurs once per America/Chicago calendar day, at midnight. A closed browser processes one due close when reopened; no missed-day replay. The shared pilot checks at startup, before requests and periodically while running. Manual test advances are separate and admin-only in shared mode. GM pause blocks both. Reports show the last scheduled and manual close. Twelve periods of twelve simulated days form a commercial year. No civil calendar canon is changed.

## Stability
Ordinary quotes mean-revert toward their catalog opening valuation, with a 0.15–8x normal valuation band (minimum 1 Mark), bounded drift and lower inventory pressure. Dispatches and GM interventions can temporarily move quotes outside that normal band, subject to a 1-billion-Mark absolute cap. Existing prices and cost bases are retained until a new simulated close; extreme pre-upgrade quotations may correct sharply. Historic quotations are not rewritten. Manufacturing raw production replenishes recipe input demand; finished-good demand accounts for downstream consumption. The sample uses a fixed seed and runs the corrected engine; it does not change the saved game.

## Enterprise and banking
Six workshops have setup costs, input costs, fees, tariffs, output revenue and projected net profit at current prices. Each enterprise can recruit up to five staff; wages accrue at 0.5 Marks per employee per completed trading day and settle every 12 days. Dismissal does not erase accrued wages. Arrears block production. Fiscal rates, interest, recipes and calendar are provisional gameplay parameters. Three institutional desks maintain reserve-limited loans/deposits; separate legacy loans remain available. Shared contracts are private fixed-price securities sales without escrow, revalidated at settlement.

## Interface and persistence
Dashboard and portfolio provide interactive charts, daily movers, quotes, allocation and 1,441 retained closes. Chart preferences are tab-scoped. The two-lane ticker defaults to 11px/s news and 15px/s quotes, with speed adjustment, pause and reduced-motion support. All local mutation paths use one Web Lock and staged recovery; a pending IndexedDB transaction is applied or rolled back against existing localStorage keys. Legacy recovery journals are recognized. Stale tabs must reload before writing. Exports are compact JSON, imports capped at 20 MB; storage capacity still depends on browser quotas. Private local GM data is included in exports, so keep them private.

## Map
Atlas uses the original canonical Arman Map.webp with checksum-verified label anchors only. The exact canonical binary is committed at assets/arman-map.webp and is required for release. The Atlas opens it automatically and checks its SHA-256 before enabling interactive anchors. See RELEASE.md.

## Test and release
Node.js 18+; `npm ci`, `npm test`. Browser QA uses Playwright Chromium. Tests include economic 1,000/3,000/10,000-day stress and two-sided price movement, quote history, accounting, save recovery, daily rollover and authenticated role isolation. Pages deploys an explicit static allowlist from protected main; no shared server or credentials are included.

## Private shared-account pilot
Run Node 18+ with FMX_LOCAL_HTTP=1 and FMX_ADMIN_PASSWORD (unique 12+ characters), then `npm run start:accounts`; visit http://127.0.0.1:8080. State defaults to ~/.fmx/state.json outside the web root. For future HTTPS hosting use FMX_ORIGIN and remove the loopback HTTP exception. Do not publicly deploy the server before an independent security review, backup/recovery testing and hosting validation. See SECURITY-REVIEW.md for outstanding production requirements. Static saves do not migrate to shared accounts. See RELEASE.md for release history.

The market-first dashboard has six primary links (Market, Exchange, Portfolio, Campaign, Atlas, Gazette), secondary research and administration links under More, a composite and market-breadth overview, full active quote board, historical chart, and compact portfolio snapshot. Legacy holdings remain accessible through the full portfolio.

## Finite security supply
The 20 active instruments have fixed catalog issuance totaling 23,100 units (see ISSUE_LIMITS in securities.js). Available stock = issued units minus all outstanding player and institutional holdings, including inactive institutions. The exchange is an intermediary: buy orders require available units, sales and bond redemption restore available units; private contracts transfer existing units. Financial units are separate from physical inventory lots. NPC new purchases are limited to 25% per institution and cannot consume the final 5% of an issue. Players may buy all remaining units. Scarcity shifts the ordinary valuation anchor by at most 20%, rather than applying an upward impulse every day. Catalog volatility is the standard-difficulty daily log-shock standard deviation; relaxed/hard difficulty scales it by 0.65/1.35. Actual closing volatility varies with economic events, cash flows and mean reversion. Security charts show realized daily log-return volatility and rising/falling closes within the selected range; index and portfolio accounting are unchanged. Historical quotes are never rewritten. One-time migration raises only the affected issue to its actual outstanding units when older saves exceed a proposed cap; afterward the issue remains fixed. Cash, ownership, recorded prices and the equal-weight composite are preserved. Existing exchange cash-settlement behavior remains unchanged (no cash-reserve cap or order book). The 1,000-day sample uses the same supply rules.
