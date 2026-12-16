# FMX account pilot — security review, 15 December 2026

Scope: source inspection of v0.7 account server, shared pages, authentication, role checks, trade/bank/admin routes, data exposure and state persistence. This is a developer-performed review with automated negative tests, not independent penetration testing or certification.

| Risk | Severity | Remediation |
|---|---|---|
| Executable JS containing account-specific data | High | Replace with escaped inert JSON in no-store HTML; remove snapshot script route. |
| Synchronous password verification blocks event loop | High | Async scrypt, two concurrent hash slots, per-user and IP rate limits, stronger versioned KDF; upgrade old hashes at login. |
| Unexpected object/prototype keys and invalid admin input | Medium | Reject special keys, deep bodies and unknown institutions; return 400 for invalid rule requests. |
| Repeated mutations and accidental double-clicks | Medium | Per-account request limits and in-flight UI guard. Not a full idempotency protocol. |
| Extreme compounding can exceed finite safe bounds | Medium | Reject transactions outside quote/cash/holding limits before persistence. |
| Cache or source leakage | Medium | Private no-store, Vary Cookie, same-origin policy, explicit static allowlist. |
| Existing server-side roles and origin checks | Verified baseline | Retained; negative tests cover unauthorized admin/bank requests and portfolio isolation. |

Outstanding production gates: independent third-party review; MFA and secure recovery; email/account verification and abuse prevention; durable audit log with actor identities; revocation and session management; proxy-aware rate limiting behind a correctly configured trusted proxy; database transactions, backups and restore drills; dependency/host patching and monitoring; HTTPS deployment and real load testing. Current rate limits use socket peer and can group users behind a reverse proxy. The single-process local pilot is not production-certified. Do not publish it as a shared service yet.

Public GitHub Pages contains only the static game, no account server or credentials. Local GM and save editing are intentionally not security boundaries.

Additional regression: HTML snapshot embedding uses a replacement callback, so literal dollar replacement sequences and markup in public news cannot alter the surrounding document. Session tokens are constrained to their expected hexadecimal format.

## v0.9 scope boundary
New player commercial, difficulty and desk actions are local-only. They are not served as authenticated shared-market operations, and are not trusted inputs to the server. A third-party reviewer still needs to assess the account service independently; no independent certification has been obtained. Do not deploy that service publicly before review.

## v0.10 expanded review scope
New campaign endpoints use existing origin/session checks and per-account rate limits. Every mutation is server-authorized and persisted through the transaction boundary; players may not change shared difficulty. Shared reserves are global; private ownership and deposit claims are scoped to the authenticated account. Independent review remains mandatory before production hosting; include concurrency, accounting invariants, authentication, and privacy in the review.

Workforce and fiscal mutations use the existing server transaction boundary. Private wage arrears and staff count remain account scoped; regional revenue totals are public. New APIs need independent review before shared hosting.

Contract office adds private bilateral non-escrow offers, recipient-only acceptance, settlement in a single server transaction, expiry, and revalidation of funds and holdings. Independent review must cover concurrent acceptance, replay, account isolation, and financial invariants.
