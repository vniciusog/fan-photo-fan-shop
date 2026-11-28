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

- Keep illustrative review content in the dedicated product reviews component and label it as fictional, so sample content cannot be mistaken for verified customer feedback.
- Product section navigation uses same-page anchors with sticky-header scroll offsets and reduced-motion-aware scrolling, because these controls jump within the product page rather than navigate to separate pages.
- Checkout exit confirmation uses TanStack's navigation blocker with an accessible dialog and an explicit leave action; tab closing and reloading use the browser's native before-unload prompt because custom dialogs cannot replace it.
- Pix checkout uses server-only provider helpers behind typed server functions, server-calculated cent amounts, and private orders scoped to a hashed HttpOnly guest cookie; browser roles cannot read customer data directly.
- Pix notifications require a per-order callback capability and validated order identifiers; payment confirmation never comes from a client-selected status.
- Handle FlevoPay failures consistently for creation and polling, logging only failure fields and returning safe messages, so diagnostics never expose customer data or credentials.
- Load the TikTok base pixel through the root observer only after the shared advertising gate permits it; send one page visit per pathname and revoke on opt-out, so SSR, duplicate mounts and blocked visits never emit advertising events.
- FlevoPay calls use the project's own FLEVOPAY_API_KEY (X-API-Key, official host pagamento-processador.org.ua) when set, falling back to the workspace connector gateway, because the user's workspace role cannot create connector connections.
