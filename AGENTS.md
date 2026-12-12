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

## Project rules

- Staff presentation keeps the existing action hooks and API contracts; place optional setup tools in native disclosures and use persistent section navigation, so simplification does not change scoring, recording or permissions.
- Phone layout overrides belong in the shared public/staff stylesheets; contain wide staff tables locally and keep navigation reachable without changing data or recording actions.
- Club ads remain server-managed with private image storage; public browsing returns only active listings, while admin actions retain the existing role checks.

- Points, standings and awards are computed client-side from `src/lib/scoring.ts` (pure, unit-tested) using the shared points table — so changing the table recalculates every total consistently; never store per-result points.
- One app-wide realtime subscription (`useRealtimeSync` in `__root.tsx`) invalidates the events/results/points queries — avoid per-page subscriptions to keep connections low.
- Roles live in `user_roles` (admin/recorder/viewer); write permissions are enforced by RLS and security-definer helpers (`has_role`, `can_record`, `event_is_open`), with UI checks only for display.
- Public pages (standings, events, reports, guide) need no login; only `/admin` sits under `_authenticated`.
- Admin account creation uses a `createServerFn` that verifies the admin role before loading the service-role client.
- Report PDF export prints the existing report DOM with its print stylesheet; never maintain a separate PDF renderer that can drift from the visible report.
- Preserve seasons as named raw snapshots in the server-only backups table; public year views compute only the existing public state from the snapshot's own settings, roster and houses, never exposing raw backups. Reset saves a season once and never changes existing archives; changing the year requires cleared live results.
