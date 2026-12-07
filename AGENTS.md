<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Keep membership planning in a dedicated dashboard view using the existing membership_plans table and RLS; owner review must remain separate from staff proposals.
- Keep /jobs as an external redirect to the hiring board while /careers remains a Solly content page; existing hiring links must keep working.
- Keep seasonal campaign dates and hydration-safe activation in a shared browser-safe module; reuse one announcement across dashboard and sign-up with campaign-specific local dismissal so dates and dismissal stay consistent.
- Keep AI reference validation shared between browser and server, send attachments only as inline text or image data, and render previews from the saved blueprint; this avoids remote URL fetching and keeps previews consistent with generated builds.
- Charge AI builds atomically on database insertion and refund failed generation once via status transition; concurrent builds cannot overspend or charge twice on publishing.
- Package the desktop app as an isolated Electron hosted-site wrapper with sandboxing and no Node integration; TanStack SSR needs the live service, so desktop packaging must not change the website build configuration.
- Derive the desktop bundle icon and website favicon from the same Solly icon asset; desktop previews use real website captures, not fabricated app screens.
- Keep the public brand kit's individual downloads and combined archive aligned to the same five source assets so visitors receive the designs shown.
- Keep the 404 runner in a self-contained canvas component with dynamically loaded Matter.js physics; this preserves SSR safety and isolates animation cleanup.
- Keep editorial comparison stories in a browser-safe shared content module and render full articles through the comparison route; landing summaries and article metadata then stay aligned.

- Scope the refreshed landing and dashboard theme to their wrapper classes; existing feature views keep semantic tokens without changing unrelated public pages.
- Use an actual signed-in test-account dashboard capture for the homepage screenshot; never fabricate membership or revenue data for it.
- Maintenance mode is a MAINTENANCE_MODE flag in src/routes/__root.tsx; published hosts see MaintenanceScreen, preview hosts bypass it so the owner can keep building.
