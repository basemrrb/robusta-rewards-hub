<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

- Shared ROBUSTA UI (logo, stamp card) lives in src/components/robusta/ — keeps the three portals visually consistent.
- Loyalty mutations (stamp, redeem, limits, stats) run only through SECURITY DEFINER SQL functions that check roles; tables have no client write grants — keeps rules server-enforced.
- Customers sign in with phone and cashiers with a username, both mapped to internal synthetic emails in src/lib/auth-ids.ts; cashier accounts are created only via admin server functions in src/lib/staff.functions.ts.
- Publish session and resolved roles atomically, ignoring obsolete auth loads, so portal checks cannot reject a valid login while roles are still loading.
- Admin customer lists use role-checked SQL keyset pagination and database-side search; bounded projections and cursors avoid full-list downloads and deep offset scans.
- Keep lifetime loyalty totals on existing card counters and index recent event reads; statistics must not scan lifetime event history for totals.
- Cashier idle sign-out and immediate action locks are UX safeguards only; database roles, row locks and limits remain authoritative.
- Customer polling reads only card state while visible, fetching history on version changes and profile once; this avoids redundant reads and overlapping polling.

- Voucher expiration refunds and consumption lock the card before the voucher; the unique Refund ledger entry and status transition commit atomically to prevent races and double credits.
- History and catalogue screens use bounded keyset pages via shared paging helpers; ranked customer cursors include the sort score, creation timestamp and ID to avoid deep offsets.
- Customer card reads reconcile their expired vouchers; a SQL-only hourly job is the offline backstop, avoiding HTTP scheduling dependencies.
- Staging database integration checks are explicit opt-in, read-only and pinned to the verified staging identity; they use an existing test session so routine tests cannot seed data or contact another backend.
- Staging account preparation is an operator-only script with strict backend identity and explicit opt-in guards; Auth Admin creates identities, privileged operator actions provision admin roles, and cashiers use the existing authenticated server function to preserve its role checks and audit trail. Credentials remain outside the repository in private temporary storage.
