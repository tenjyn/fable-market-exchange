# FMX demo acceptance checks

Run `npm test` and then `python -m http.server 8000`. Use a clean browser profile; do not clear a player's existing save without consent.

| Check | Expected |
|---|---|
| Open dashboard and trading floor | No startup error; WHT selected; ₥1,000 cash |
| Buy 2 WHT at opening | ₥760 cash, 2 units, order confirmation |
| Sell 1 WHT before advancing | ₥880 cash, 1 unit |
| Enter 0, decimal, oversize or excess sell | Corresponding action disabled |
| Advance 6 turns manually | Turn 6, at least one regional dispatch, recorded prices |
| Open institutions | 10 ledgers, cash and inventory-constrained trades |
| Open portfolio and index | Same latest prices as trading floor, searchable index |
| Reload exchange | Cash, quotes, histories, institutional state and turn retained |
| Start/pause auto market | Advances on visible tab only; pauses on request |
| Mobile viewport / keyboard | No page-wide overflow; visible focus, accessible actions |

Release gate: passing Node tests and actual desktop/mobile browser checks. This checklist is not a claim that those checks have been executed. Existing scheduled NPC snapshot workflow references a missing generator and is not required for this local demo.

## Automated browser verification

From the repo root, run:

```sh
npm install --no-save --package-lock=false playwright
npx playwright install chromium
node qa/browser-smoke.cjs
```

The smoke test starts its own local server and checks desktop and mobile browsing in Chromium, buy/sell operations, invalid orders, six turns with a dispatch, all market views, persistent NPC ledgers, and zero cash after reload. The GitHub Actions browser workflow runs these checks on the demo branch. The runtime itself remains dependency-free.
## Game Master checks
Schedule a single-security shock for next turn, verify its actual before/after audit price and closing history, verify other securities are not targeted by that intervention, verify hidden titles do not appear in public news. Repeat for gradual, sustained, delayed and cancellation scenarios. Node tests cover engine semantics; browser smoke test covers scheduling, preview, activation and hidden news. Local-only authorization boundary is documented.

## v0.4 expanded economy
Confirm 50 securities, 11 index rows (composite plus ten regions), ten strategy labels, and five Leviathan Waste targets in Game Master. Node tests validate index math, all 46 event targets, strategy order/cash constraints and migration compatibility.

## v0.5 identity and publications
Verify logo and favicon assets, 60 Registry entries, institution filter, direct security and institution dossiers, trade deep link, Gazette lead and section filter, exclusion of hidden GM news and personal orders from the editorial feed, mobile layouts. The existing local activity archive is retained.

## v0.6 checks
Verify Atlas region navigation, supply/demand pressure, periodic income, maturity redemption, emergency controls and server authorization/portfolio isolation. Account pilot requires separate server and security review before hosting.
