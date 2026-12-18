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

## Application architecture
- Keep conversations in ephemeral React state; send anonymized chat through server functions to OpenRouter and persist only session usage counters to avoid storing conversation data.
- Keep privacy protection, high-impact detection, knowledge matching and weighted scoring in a shared browser-safe pure module so rules can be independently tested.
- Render the three requested modules as tabs on the index page, preserving chat state across tabs and sharing the coach and source dialogs.
- Use server-issued HttpOnly session cookies and an atomic service-only database function for usage limits; clearing chat must not reset quota.
- Validate model allowlisting and zero catalog pricing before every provider call; disable paid routing and automatic model fallback to enforce free-only usage.
- Return sanitized provider error messages with actual HTTP status and requested model; never expose headers, metadata, credentials or echoed conversation text.
- Reuse the server-established session identifier within each chat request so quota reservation works even before a new cookie reaches the browser; never return that identifier to the client.
