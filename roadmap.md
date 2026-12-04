# Requested improvements
- [x] Staging capacity run: kept the existing 113 accounts, added 200 synthetic customers, generated 453,586 purchases / 32,585 vouchers / 534,481 audit rows; data disk reached 80% (591 MB) and was stopped below the agreed 85% ceiling because the storage metric lags several minutes.
- [ ] Create and verify the approved 100 synthetic customers, 10 cashiers and 2 admins on isolated staging; preserve existing accounts and keep all transaction ledgers empty.
- [x] ROBUSTA staging: verify backend isolation against the original identifier supplied by the user; tools and client configuration match the different staging identity.
- [x] After isolation verification only: restore signup trigger and seed existing default settings and three synthetic rewards; registration verified through UI with one fictional customer. No purchase transactions or load tests.
- [x] Finish read-only staging integration checks (5 live checks; 26 tests passed), verify seed replay without duplicates, and deliver the exact SQL implementation report.
- [x] Speed up customer search, daily stamp checks, and statistics with targeted indexes.
- [x] Show admin customers in batches of 15, with database search and load more.
- [x] Verify granted stamp and redeemed reward totals; keep operation logs unchanged.
- [x] Prevent repeated cashier actions and expire idle cashier sessions.
- [x] Run focused tests and verify the signed-in admin flow (16 tests passed; real customer search verified; load-more checked with browser-only fixtures).
- [x] Review query projections and execution plans; remove measured redundant reads.
- [x] Run a bounded read-only load check and document limits of production-scale verification.

# Points & Rewards transition
- [x] Inspect current pages, authentication, roles, customer QR flow, live schema, functions and indexes.
- [ ] Obtain approval for the additive transition plan before major changes.
- [ ] Add decimal point balances, purchase ledger, points ledger, configurable rewards and single-use vouchers with role-checked atomic operations.
- [ ] Preserve accounts, personal QR codes and legacy stamp history; stop stamp operations at cutover.
- [x] Update customer card, rewards confirmation and voucher history using real data.
- [x] Update cashier purchases, deduplication, voucher QR/manual verification and explicit consumption.
- [ ] Update owner statistics, rewards management and paginated customer transaction profiles.
  - [x] Rewards management: owner can create, edit, activate and deactivate rewards (free product, percentage, fixed) with point cost and voucher validity.
  - [x] Owner statistics on points instead of stamps.
- [ ] Test decimal earning, rollback, permissions, invalid/expired/used vouchers and concurrent double-use prevention; verify signed-in flows.
# Customers, consent & account (Nov 27)
- [x] Fix customer signup (restore signup trigger).
- [x] Remove stamp settings tab and stamp wording.
- [x] Sort customers by visits (14/30 days), points (30 days) and inactive; campaign audience picker.
- [x] Show/hide password on all login forms.
- [x] Single required consent (privacy + WhatsApp) at signup; privacy page.
- [x] Customer settings: account info, change password, delete account.
- [x] Rate limiting: skipped by user's choice.

# Voucher refunds & progressive histories
- [ ] Atomic, exactly-once expired voucher refunds; automatic reconciliation and customer explanation.
- [ ] Customer ranking by lifetime spending, 30-day spending and current balance.
- [ ] Keyset load-more for admin customers/audit, cashier operations, customer points/vouchers and rewards.
- [ ] Verify refund races, permissions, pagination and signed-in customer/admin/cashier flows.
