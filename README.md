# Fable Market Exchange (FMX) — Demo v0.1

A fictional, browser-based trading simulation set in the world of Fable. All assets and marks are imaginary; there are no real transactions.

## Run locally

Download or clone this branch. From the repository directory, run:

```sh
python -m http.server 8000
```

Open http://localhost:8000/ in a browser. No install, CDN, account, or API key is required. Use one active exchange tab. Browser localStorage saves cash, positions, quotes, price history, and news for this origin; institutional holdings are session-only. If browser storage is disabled, saving is unavailable.

## Demo walkthrough

1. Start at Dashboard with ₥1,000.
2. Enter Exchange; Wheat Futures (WHT) is selected by default.
3. Buy two units, inspect cash and holdings, and sell one unit.
4. Pause auto market, use Advance market to simulate institutional activity and price movements, and inspect the quote history.
5. Open Portfolio, Index, Archive and Institutions; confirm their saved figures agree with the exchange.
6. Return to Exchange and confirm positions, prices, and news survive navigation.
7. For a clean run, clear this site's localStorage in your browser settings (this deletes demo progress).

## Validation

Node.js 18+ is needed only for tests/build:

```sh
npm ci
npm test
```

The demo models 17 existing securities, 10 institutions, ordinary volatility and rare shocks, simple market orders and unrealized profit/loss. Prices advance every 15 seconds only on a visible, unpaused exchange page, or manually. This is not a shared exchange; no server, real assets, multiplayer, or live financial feeds. NPCs have session-only inventory and simulated trading cash flow, not a full balance sheet. Security names are inherited from the existing repository and are not a declaration of new Fable canon.
