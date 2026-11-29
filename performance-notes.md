# Loyalty query verification

## Changes
- Admin customers: 15 displayed rows, plus one look-ahead row; timestamp/UUID keyset cursor; server-side search across all customers.
- Lifetime stamp/redeemed totals: one aggregate over card counters rather than two scans of lifetime event history. Existing counters matched event totals at verification (3 stamps, 0 redemptions).
- Cashier search computes daily counts only after limiting matches to eight customers.
- Targeted phone/name search, customer ordering, role and recent-event indexes; existing cashier/customer history indexes preserved.
- Customer refresh: profile fetched once, only card state polled, history refreshed when updated_at changes; hidden tabs skip polling and overlapping requests are suppressed.
- Audit and cashier operation limits unchanged (100 and 10 respectively).

## Measured checks
- Authenticated owner UI: customer list and phone search returned actual data; statistics rendered; no page errors or mobile horizontal overflow.
- Read-only load check: 50 requests, concurrency 5, alternating owner customer-page and statistics calls. Zero errors; median 104 ms, p95 187 ms, maximum 219 ms, including network latency from the preview environment.
- Query plan check for recent cashier history: execution 0.795 ms on the small existing event table. PostgreSQL correctly chose a sequential scan for only six rows; this is not evidence of an index problem.
- Current data is small. No mass data was inserted and no real stamps/rewards were modified for load testing.

## Limits
This is a bounded smoke/load check, not a capacity guarantee, sustained stress test, or Cloudflare deployment benchmark. Thousands of concurrent users and million-row workloads need an isolated staging database, representative data, production-like hosting and a traffic target. No claim that every future bottleneck is eliminated.