# Fable Market Exchange (FMX) — Demo v0.2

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

The demo models 17 existing securities, 10 institutions, ordinary volatility and rare shocks, simple market orders and unrealized profit/loss. Prices advance manually by default, or every 15 seconds after enabling auto market on a visible exchange page. Every sixth turn produces a fictional regional economic dispatch. This is not a shared exchange; no server, real assets, multiplayer, or live financial feeds. NPCs start with ₥20,000, trade within cash/inventory constraints and retain their ledgers across navigation. The securities register is searchable. Regional dispatches and institution capital are prototype assumptions, not new canon. Security names are inherited from the existing repository and are not a declaration of new Fable canon.
