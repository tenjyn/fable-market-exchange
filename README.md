# Fable Market Exchange (FMX) — Demo v0.6

A fictional, browser-based trading simulation set in the world of Fable. All assets and marks are imaginary; there are no real transactions.

## Run locally

Download or clone this branch. From the repository directory, run:

```sh
python -m http.server 8000
```

Open http://localhost:8000/ in a browser. No install, CDN, account, or API key is required. Use one active exchange tab. Browser localStorage saves cash, positions, quotes, price history, and news for this origin; institutional balances, positions, and market turn are saved as well. If browser storage is disabled, saving is unavailable.

## Demo walkthrough

1. Start at Dashboard with ₥1,000.
2. Enter Exchange; Wheat Futures (WHT) is selected by default.
3. Buy two units, inspect cash and holdings, and sell one unit.
4. Use Advance market (auto market starts paused) to simulate institutional activity and price movements, and inspect the quote history.
5. Open Portfolio, Index, Archive and Institutions; confirm their saved figures agree with the exchange.
6. Return to Exchange and confirm positions, prices, and news survive navigation.
7. For a clean run, clear this site's localStorage in your browser settings (this deletes demo progress).

## Validation

Node.js 18+ is needed only for tests/build:

```sh
npm ci
npm test
```

The demo models 50 securities, 10 institutions, ordinary volatility and rare shocks, simple market orders and unrealized profit/loss. Prices advance manually by default, or every 15 seconds after enabling auto market on a visible exchange page. Every sixth turn produces a fictional regional economic dispatch. This is not a shared exchange; no server, real assets, multiplayer, or live financial feeds. NPCs start with ₥20,000, trade within cash/inventory constraints and retain their ledgers across navigation. The securities register is searchable. Regional dispatches and institution capital are prototype assumptions, not new canon. Security names are inherited from the existing repository and are not a declaration of new Fable canon.

## Game Master mode

Open Game Master from the navigation. Select one or more securities (or select a sector/all), set direction, percentage, pattern, activation turn and visibility, then preview or schedule. Return to the trading floor and advance the market. The event runs after ordinary market changes and automated dispatches, and is included in closing prices and player valuations. A single shock applies once; gradual changes compound toward the chosen cumulative percentage; sustained changes apply the full percentage every turn. Volatile events use random positive/negative shocks with the described maximum amplitude. Prices are floored at ₥1; normal market movements and rounding mean actual returns differ from previews.

Public events enter the news archive on activation, delayed ones after the specified number of turns, and hidden ones never announce. The intervention ledger saves per-turn prices before and after each effect. Cancel scheduled/active events to stop future effects, not undo past prices. Events are local fictional scenarios, not new canon.

**Security boundary:** This static demo has no authentication, shared server or private data. Any browser user can open admin.html or inspect localStorage; hidden means not announced in player news only. Use one active trading tab. No emergency halt or secure roles yet. A future shared market requires server-side authorization and atomic event processing.

## Expanded economy
50 listings preserve the 17 original tickers and add 33 provisional instruments across ten regional markets and seven sectors. The regional indices and FMX Composite are equal-weight means of current price divided by catalog opening price times 100; they are not market-cap weighted and are not historical backtests. 46 automated dispatches run on the existing six-turn cadence. The ten institutional strategies use sector/region preferences, cash reserves, different order sizes and momentum/value/defensive biases. These are simulation design assumptions, not established canon. The Game Master can select a region as well as a sector or individual securities. Existing browser saves retain original holdings, quotes, and event targets; new securities begin at catalog prices.

## Publications and identity
The Merchant’s Registry (registry.html) provides searchable dossiers for every instrument and institution, with regional and sector filters, live local quotes, institutional holdings and direct trade links. The Fable Financial Gazette (archive.html) publishes simulated public dispatches, special bulletins and institutional trades, and a current market pulse. It uses only the public news archive, not the Game Master ledger; player orders remain in the separate local activity archive. The Gazette is generated from recorded events, not an AI-written news feed or a live external publication. The archive retains the existing 100-entry limit. See BRAND.md for the original vector marks and visual system.

## v0.6 economy
Atlas is a regional schematic (not a canonical map). Supply and demand are normalized 100-base indicators and affect drift; trades affect demand. Selected shares pay 0.8% of opening quote and selected bonds 1.2% every 12 turns. Bonds redeem at opening quote every 120 turns and a new series is automatically listed at par. These are fictional turn-based rates, not annualized yields. Emergency controls pause turns or suspend orders; prices and payments continue during a trading halt. Browser saves remain local and non-atomic across keys.

## Account-backed pilot (separate from static demo)
Run Node 18+ with FMX_LOCAL_HTTP=1, FMX_ADMIN_PASSWORD set to a unique 12+ character secret, and npm run start:accounts. Visit http://127.0.0.1:8080. Use environment variables, never commit credentials. Local HTTP is an explicit loopback development exception. For hosted use set FMX_ORIGIN to the exact HTTPS public origin, remove FMX_LOCAL_HTTP and place the loopback service behind an HTTPS reverse proxy. The server provides player registration, sign-in/out, server-side portfolios, administrator-only turns/events/emergency controls, and public market reads. Passwords use salted scrypt; sessions are random, stored hashed in memory and sent via HttpOnly SameSite=Strict cookies (Secure in HTTPS mode). All writes require matching Origin. State is saved to a private JSON file with atomic replacement and is not served as static content. Single-process pilot only; no password recovery, MFA, distributed rate limiting, database replication, backup policy or production security audit. Do not expose publicly until reviewed. Static demo saves and accounts are not migrated automatically; the account pilot has a separate minimal interface. Session restart requires new login.

Account state defaults to ~/.fmx/state.json, outside the static demo web root. If overriding FMX_STATE_FILE, use a private directory outside every served document root. Never serve the project root using a general static server with private state stored inside it.

## v0.7 prototype systems
Bank & Saves offers local loans, capitalized interest and versioned JSON export/import/reset. Exports contain hidden events. Atlas supports session loading the original approved Arman map; no generated replacement. Production/consumption lots and provisional cross-region routes affect supply. Game Master controls can close routes and merge/acquire institutions or mark low-equity firms bankrupt. Acquisitions pay exiting owners; bankrupt estates are frozen. These are simplified scenario rules, not legal or accounting simulations.

The account server also serves the FMX dashboard, trading floor, portfolio, registry, atlas, Gazette and institutional pages from request-scoped server snapshots. Shared orders, bank actions, route and restructuring actions use role-checked APIs. Admin and bank pages direct to the account console; local save files are not imported into shared accounts. Quotes refresh by reload; shared UI parity and security review remain release gates.

Static deployment workflow `fmx-pages.yml` tests and packages an explicit public-file allowlist, excluding the account server, tests and private state. GitHub Pages repository settings must use GitHub Actions and permit deployment from the demo branch. The shared-market pilot is not deployed to Pages. Shared UI browser checks use isolated temporary test accounts and state. Upload the approved map file to `assets/arman-map.webp` once available; the Atlas loads it unchanged. The underlying region buttons remain separate from the image until verified map coordinates are supplied.

## v0.8 release and security
See RELEASE.md for Pages recovery and exact canonical map checksum. Atlas label anchors activate only for the exact approved image. See SECURITY-REVIEW.md for developer review, mitigations and independent-review requirements. New account credentials use versioned stronger scrypt; legacy hashes upgrade at successful sign-in. Private page data is inert escaped JSON, not an executable snapshot endpoint. Server-backed pilot remains undeployed.

## v0.9 local merchant campaign
Campaign page adds six linked manufacturing recipes, owned workshops with setup and per-batch costs, three institutional lending/deposit desks with liquidity and distinct rates, and three selectable difficulty levels. Commercial lots are abstractions, not security units. Output is sold directly into the spot market; setup fees are sunk and no enterprise resale valuation is included. Desk books are separate from NPC security ledgers; claims enter player net worth. Standard cadence remains six turns; relaxed nine, hard four. There are 100 dispatches (46 prior plus 54 regional variants). The new campaign UI is intentionally local-only; shared-account parity is deferred. Existing legacy loan is unchanged. Pages build now fetches a checksum-pinned original map candidate from the Sable Society media library and includes a separate downloadable static artifact. A checksum mismatch blocks release. Publication environment rules remain unchanged.

If remote map bytes fail the checksum, the release build warns and excludes the map rather than preventing a map-optional single-player build. Load the exact recovered original manually. Processed goods rely on manufacturing output rather than independent raw production.

## v0.10
100 provisional securities, existing quotes/holdings migrated by code. The Commercial Almanac retains up to 1,441 observed closes, tracks a 144-turn exchange year and exports annual CSV reports, marking partial coverage. Calendar names are proposed FMX conventions, not Fable civil canon. Authenticated campaign uses server-validated operations, one administrator-controlled global difficulty, per-user enterprise ownership and claims, and shared institutional reserves. Local saves are not uploaded to the account service. The server remains a private pilot until independent review.

## v0.11 workforce and fiscal rules
Recruitment costs 10 Marks, maximum five workers per enterprise; each two workers add one output lot, payroll is 6 Marks per worker every 12 turns, unpaid wages accrue and block operation. Regional rates on positive workshop batch profit and cross-region inputs are provisional gameplay parameters, credited to regional treasury ledgers. They do not tax ordinary securities orders or autonomous NPC routes. No real-world taxation or employment is involved.

Shared contract office offers addressed fixed-price security sales. Recipient acceptance atomically transfers cash and units, revalidating holdings, funds, expiry and emergency controls. Offers are non-escrow and may fail at settlement; either party can decline or cancel in its own role. Only counterparties see offers. No player contracts in offline mode.

## Daily market schedule (v0.12)
The shared account server closes once per Central calendar date at midnight, checks on startup and before requests, and polls every 30 seconds. The scheduled date commits with the full state. Missed days settle once upon resumption; manual test advances are separate and admin-only. The shared server remains private pending independent security review.

Static demo: the daily timer is persisted with the economy and checked on page load, every 30 seconds and on visibility return. A closed browser cannot execute; the next opening settles at most one missed close. Web Locks serialize same-origin tabs and a write-ahead journal recovers interrupted closes. Manual test advances remain explicit extra simulated days. A close reloads the view with the new quotes. All existing turn-based events, payroll, manufacturing, dividends and maturities settle on the simulated day. Modern HTTPS/localhost browser required. Existing multi-key local save limitations remain; shared server is authoritative for multiplayer.

## v0.13 market dashboard and portfolio
Price-first quote table (100 listings), searchable and sortable with regional filter, daily moves, 30-close sparklines, selectable security/index/equity charts, 7/30/90/365/1000-day and all-history windows, pointer and keyboard scrubbing, cost basis, unrealized P/L and asset allocation. Observed quotes and daily equity history retain up to 1,441 points; older unavailable history is never fabricated. Read-only 1,000-day example at index.html?sample=1000 or portfolio.html?sample=1000 runs the real economy with a fixed seed and illustrative trades. Sample mode does not write or advance the player's game, and is not a shared-account data source. New equity histories begin at the first observed closing cycle after update.

## Persistent ticker
Sticky two-lane Financial Gazette / quotes crawl on public and shared pages. Default linear speeds: 28 CSS pixels/second for news and 40 for quotations, independent of text length. Pause/resume and crawl position persist within a browser tab across navigation; hover/focus pauses, reduced-motion uses a horizontally scrollable static view. Identical refreshes do not restart animation. Public news only; shared market polls a compact public endpoint, and sample preview has its own simulated news. No change to daily market scheduling.

## Curated market and slower crawl
The initial playable lineup is 20 securities covering every region, all seven sectors, and all six manufacturing recipes. The other 80 remain in the catalog, simulation, historical indices, Game Master controls and registry to preserve saved accounts and economic continuity. New purchases (including institutional purchases) and new contracts for legacy securities are disabled; existing units can be sold and previously agreed contracts can settle. The dashboard, index and ticker show the active lineup, while portfolio and trading floor additionally expose owned legacy securities. The quote crawl is 20 CSS pixels per second; news is 16. No reset or data deletion. The seeded sample buys only active instruments. Regional and composite indices retain the historical 100-security basis.
