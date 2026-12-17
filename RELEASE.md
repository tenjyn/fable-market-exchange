# FMX static release recovery

The previous Pages build and artifact upload passed but deploy failed before steps were available (run 49677171160). Logs could not be retrieved. The deployment branch/environment policy is unconfirmed; do not bypass an environment protection rule.

1. Repository Settings > Pages: choose GitHub Actions as source.
2. Settings > Environments > github-pages: confirm approved deployment branches. Either explicitly authorize fmx/demo-v0.1 (retaining required approvals) or review and merge PR #35 into main, then run an approved default-branch workflow. Do not disable protections globally.
3. Retry the failed deploy job or dispatch the FMX public single-player demo workflow from the approved branch. The workflow tests and packages an explicit static allowlist; account server files are excluded.
4. Verify actual public URL, release.txt SHA, trading, saves and Atlas in a clean browser.

## Canonical map
Source: exact Arman Map.webp recovered from creator's file library, 1254x1254, 375562 bytes. SHA-256: 8f938d45f1a1cd94ff0282750f5e81da8eb89dc449b2bb1af7dadb747a59e579. Place original unchanged at assets/arman-map.webp. If not bundled, upload it locally via Atlas. The label anchors were measured against the original; they are not surveyed territory borders. Quellen group opens separate Quella and Quellia markets; Evergolds and Silvershaes both link to their shared index. Do not substitute generated maps.

Update: subsequent run 49677835446 completed build and artifact upload and entered a waiting deploy job. Check the workflow's Review deployments control and the github-pages environment; do not bypass approval. The exact original binary was recovered but could not be transferred using the available text/base64-only GitHub interface, so the repository still needs the file uploaded directly under the named path. Local upload activates the verified hotspots now.

## v0.9 release path
The Sable Society media item 292 matches the canonical source dimensions and byte size. The build retrieves its original URL and requires the established SHA-256 before testing the full map and packaging it. A separate FMX-playable-static-demo artifact is generated ahead of publication. Pages environment approval remains a repository owner action; do not bypass it.

The original WordPress upload URL returned different bytes (610.8 KiB) and failed checksum verification. Alternative original-file URLs are attempted but accepted only on exact hash match. If unavailable, build a clearly map-optional release and use the recovered original via Atlas upload; never package a mismatched image. A committed map with a wrong hash still fails the build.

## v0.10 approved release route
Pages workflow accepts both main and the development branch. If the environment permits only the default branch, review the tested PR #35 and merge it through normal repository review; the main push then runs the same gated workflow. Do not bypass environment rules. A direct binary upload of assets/arman-map.webp remains necessary unless the exact source is recovered from a checksum-matching public URL.

## v0.15 stability release
Protected-main publication is gated by Node regression and browser acceptance. The 20 active listings and 100-instrument historical index basis remain intact. Existing saves retain cash, holdings, cost bases and recorded historical quotes; new valuation parameters take effect at the next close. Canonical map transfer remains a checksum-gated release asset: the approved original SHA-256 is 8f938d45f1a1cd94ff0282750f5e81da8eb89dc449b2bb1af7dadb747a59e579. Upload it unchanged to assets/arman-map.webp; never override the checksum. The static release may publish without the map if exact bytes are unavailable.

## v1.0 stable single-player release
Original canonical map committed in bdd34b50 and checksum verified both in source and packaged Pages artifact (run 49880240692, successful). 68 regression tests and browser acceptance passed with the map present. Stable release requires this exact map and automatic hotspot rendering. No save schema changes, economic changes or additional gameplay systems. Public multiplayer remains a private pilot pending independent security and hosting validation.

## v1.0 active-market consistency correction
The composite and regional indices, charts, almanac, CSV reports, sample, directory, Atlas and new GM targets now use the 20 active securities. Index history is reconstructed from observed constituent closes wherever all 20 are available. Older incompatible aggregate index and goods rows are preserved in saves; unavailable comparable inventory and shipments are labeled not recorded. Retired securities remain available as legacy records and sell-only holdings, with existing contractual settlement and scheduled GM events preserved. No historical quote fabrication, cash reset, or alteration to the active lineup.

## Market dashboard refinement
Removed the obsolete Civic Report link and duplicate welcome/feature sections from the main page. Primary navigation prioritizes market activity; secondary tools are grouped under More. The dashboard emphasizes the active composite, breadth, historical chart and full quote board, with a small account-value and largest-positions panel. No pricing, save schema or gameplay changes in this refinement.

## Finite supply
Adds fixed active issuance totaling 23,100 units; all account and NPC orders use derived exchange inventory. Existing saves migrate without confiscation; old over-cap positions cause only a one-time issue increase. Bond redemption restores circulation, existing contracts conserve ownership, and manufacturing remains independent. No changes to composite weighting, asset catalog or canonical map.

## v1.1 volatility calibration
Normalize symmetric daily shocks to catalog volatility instead of using volatility as the maximum uniform draw. Scarcity changes the mean-reversion anchor (bounded 20% premium) instead of providing repeated positive drift. Keep absolute quote safety and catalog-relative valuation bounds; ordinary log moves bounded at ±22% to avoid suppressing high-volatility listings at hard difficulty. Security charts show daily rise/fall segments and observed volatility. Existing price histories, balances, finite issuance and saved holdings remain intact. The deterministic 1,000-day demonstration is regenerated with the corrected engine.

## Living economy phase 1
Four distinct institutional trading opportunities per day, improved exposure-sensitive rebalancing, bounded aggregate trade pressure, finite exchange clearing reserves and explicit income-payment issuance accounting. Player and NPC transactions use the same reserve accounting and reject unfunded sales. Legacy saves are migrated without altering existing cash or positions. Issuer-specific earnings/default, banking and commercial-fiscal integration remain separate later phases.

## Living economy phase 2
Segregated operating cash and principal/coupon escrow. Fully provisioned bond obligations, earnings-limited dividends, and a finite commercial settlement counterparty. No automatic recapitalization after migration. Existing bond holders keep contractual principal/coupon amounts and saved positions. Share payouts become variable. Commercial service revenue is an explicit modeled proxy, not actual shipment revenue. Existing clearing history is retained. New tests reconcile every cash movement and long-run stock conservation.

Phase 2 circulation safeguard: bounded exchange surplus recycling and previously proposed modest NPC operating expenditures fund the commercial counterparty without currency creation. Extended tests require a minimum 10,000-Mark commercial balance and continued bond purchases in the final 1,000 days.

Further phase-2 refinement recycles excess issuer operating capital through commercial reinvestment and constrains service purchases to a funded budget. Long-run tests check both commercial revenue and new bond trades in the final 1,000 days.

## Living Economy phase 3
Explicit physical cargo and destination consumption, funded shipments with freight and tariffs, regional public accounts and recycling. Preserve older history without retroactive turnover estimates. No new currency capitalization. Atlas, campaign, dashboard and almanac expose paid trade.

## Living Economy phase 4
Funded workshop production, level-based expansion, recorded business performance, controlled closure, merchant shipment competition, public cash transfers and funded legacy loans. All monetary transfers reconcile inside the modeled cash boundary, with bank desk reserve balances included separately. No new capitalization. Existing commercial activity and obligations retained.

Controlled enterprise wind-down preserves wage and loan liabilities; resume or close only after required employment obligations are paid.
