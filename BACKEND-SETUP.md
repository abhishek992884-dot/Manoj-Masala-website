# Manoj & Masala — Backend handoff

## Current status: built locally, live project connection pending

The website and admin code are implemented. SQL migrations and database permissions have been exercised in a local PostgreSQL-compatible PGlite database. The user declined the only project currently visible through the connected Supabase account. **No project, API key, Auth setting, database table, user, or remote data was created or modified.** No cloud subscription or paid service was enabled.

Do not describe this build as connected to a live Supabase database yet. Local tests are not proof of a successful hosted authentication or cloud deployment.

## What is included

- Admin workspace at `/#/admin` on the same website.
- Supabase email/password sign-in wiring for pre-approved administrator accounts.
- Products: create and edit, category, known image library, aliases, availability, sort order, publish/hide.
- English, Hindi and Punjabi text fields for each product's name, description, profile, badge, heading and cooking tip. Missing regional translations fall back to English.
- Shop details: name, tagline, address, visit hours, phone and Google Maps link.
- Animated brand reels: name, image, colour, tag, ingredient, caption and three scenes in three languages; publish/hide and reorder.
- Public catalog loads published records from Supabase when configured, with a bundled read-only fallback on failure. Errors display a saved-collection notice; the fallback is never reported as a successful live fetch.
- Explicit, in-memory sample admin preview. It makes no database requests or writes. Sample changes reset on reload; public view shows a preview warning when viewing temporary edits.
- Database row-level security, constraints, admin audit history and optimistic version checks.
- No checkout, online payment, online order workflow, public signup or permanent-delete button.

Product imagery currently uses the ten included local image assets. Arbitrary URLs and file uploads are not implemented. UI navigation and marketing translations stay in `translations.json`; product, shop and reel content is managed in the database.

## 1. Select the correct project

Connect the Supabase account containing the intended project, or explicitly authorize creation of a new project and approve its organization/plan/region. Do not use the project previously declined by the user. Do not create a new project to bypass plan restrictions.

## 2. Apply migrations

In that approved project's SQL editor, run these files in order:

1. `supabase/migrations/202612140001_offline_shop.sql`
2. `supabase/migrations/202612140002_seed_shop.sql`
3. `supabase/migrations/202612250001_arena_assistant_rate_limit.sql`

The first migration intentionally fails on existing `masala_*` object-name collisions rather than replacing objects. Review collisions before proceeding. The seed migration uses `ON CONFLICT DO NOTHING` so re-running it will not overwrite edited records.

Tables:

| Table | Public reads | Writes |
|---|---|---|
| `masala_products` | Published only | Approved admin insert/update |
| `masala_reels` | Published only | Approved admin insert/update |
| `masala_shop` | Public shop information only | Approved admin insert/update |
| `masala_admins` | No anonymous reads; signed-in users can inspect their own membership | Project-owner SQL only |
| `masala_audit_log` | Approved admins only | Trigger-generated only |

No secrets belong in any content table. The included policies deliberately do not grant delete access through the public API; hide products/reels instead.

## 3. Provision the first admin

- Invite/create the owner's user account in Supabase Authentication > Users.
- Let the owner set their own strong password through the appropriate Supabase invite/recovery process. Never send passwords in chat or commit them to source code.
- Edit the email placeholder in `supabase/bootstrap-admin.sql` and run that file as the project owner.
- Check that exactly the intended Auth account has a row in `masala_admins`.
- There is no public admin signup screen. Creating an ordinary Supabase Auth account does not grant admin access.

For a dedicated admin-only project, review whether public signup should be disabled. Configure Auth rate limits, appropriate password controls, recovery/invite redirect URLs and email delivery. Do not alter these globally on a shared project without owner approval. The website uses password sign-in, not an OAuth redirect flow. Auth sessions are kept in memory, not browser local storage; reloading requires sign-in again.

## 4. Add public connection values

Copy `.env.example` to `.env.local` locally and fill:

```
VITE_SUPABASE_URL=https://YOUR_APPROVED_PROJECT.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=YOUR_PROJECT_PUBLISHABLE_KEY
```

Use a publishable key or legacy `anon` key only. These are intentionally public and security depends on RLS. Never insert a service-role key, secret key, database password or management token into `VITE_*` variables. The Vite configuration refuses invalid public configuration and rejects secret/service-role keys before bundling. The client checks the same restrictions again.

Restart development after changing environment variables. For deployment, set the same public variables in the hosting provider's build environment and run `npm run build` again. The build generates a CSP that permits connections to the single configured Supabase project origin, rather than `*.supabase.co`.

The source ZIP excludes `.env.local` and other environment files, but includes the blank `.env.example` template. Authentication secrets are not needed for the frontend, migration, or built-in Node static server.

## Arena AI spice guide

The public site includes a translated chat for customer support and product recommendations. It calls `api.arena.ai` only from the Supabase Edge Function; the Arena API key is never sent to the browser or stored in this repository. The model defaults to `arena-auto`.

After applying all three migrations and configuring the public Supabase frontend values:

1. In Supabase Dashboard > Edge Functions > Secrets, set `ARENA_API_KEY` to the key from Arena AI. Optionally set `ARENA_MODEL` to `arena-auto`.
2. Set `ARENA_ALLOWED_ORIGINS` to the exact website origins, comma-separated, for example `https://your-domain.example,http://localhost:5173`. Do not include URL paths or a trailing slash.
3. Link the Supabase CLI to the approved project and deploy with `supabase functions deploy arena-assistant`. The included `supabase/config.toml` deliberately disables JWT verification for this public customer chat; the function validates the website origin, request size and message shape, and applies a database-backed limit of 12 requests per IP per 10 minutes.
4. Use the public site's configured Supabase project URL and publishable key in the frontend build. Test the chat in all three languages and confirm a request reaches Arena AI.

The rate-limit table stores a keyed HMAC of the request IP, not the raw IP address, and is not readable by anonymous or authenticated users. The function fails closed if rate limiting is unavailable. CORS is not a substitute for rate limiting; keep usage/spending limits enabled in Arena AI. Never paste the Arena API key into chat, source files, `VITE_*` variables or GitHub.

## 5. Live verification still required

Once a real project is approved and configured:

- Verify public catalog fetch, translated content and offline fallback.
- Sign in as the real approved administrator and perform a reversible content edit.
- Verify that the edit survives a browser reload and appears in a fresh anonymous browser.
- Test a signed-in non-admin account and anonymous requests against the actual project's RLS policies.
- Confirm that draft products/reels cannot be read by those accounts.
- Verify audit entries, stale-version conflict handling, session expiry and sign-out.
- Check live CSP, HTTPS, Auth recovery/invitation delivery and hosting configuration.

Those hosted checks have not been completed in the current build.

## Local verification already included

```
npm ci
npx playwright install chromium
npm run dev -- --port 5173
```

In another terminal:

```
node checks/validation.mjs
node checks/database.mjs
node checks/test.mjs
node checks/languages.mjs
node checks/admin.mjs
```

`checks/database.mjs` creates synthetic local roles and a test Auth schema, then runs the exact migrations. It is not a connection to Supabase Auth. Tests cover public visibility, denied writes, self-promotion denial, member isolation, admin changes, audit isolation, content constraints and stale versions. Results are saved in `checks/database-results.json`.

For production-server checks:

```
npm run build
PORT=4173 npm start
# in a separate terminal:
node checks/security.mjs
```

## Deployment and exports

Deploy the `dist/` folder with the included security-header configuration, or use the Node static server behind HTTPS. The admin uses a hash route, so no new public server route or SPA wildcard fallback is needed. The database API and Auth are provided by Supabase; the Node server serves the built frontend only.

The standalone HTML download is deliberately an offline preview. It disables cloud connectivity and offers the sample admin view only. For live edits, use the hosted website built with the approved public environment values.

## Security limitations

No software can be guaranteed bug-free. Tests passed for the local cases recorded above; this is not a complete penetration test or a cloud security certification. Review and repeat hosted tests after configuration or code changes. Use MFA for the Supabase and hosting owner accounts, maintain backups, monitor logs and patch dependencies regularly.
