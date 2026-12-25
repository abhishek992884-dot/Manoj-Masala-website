# Manoj & Masala — Security review

## Status and scope

The storefront, admin interface, Supabase integration code and SQL migrations are built. **Live Supabase connection and cloud verification remain pending:** the owner declined the only visible connected project. No remote project, key, Auth setting, user or database was modified.

This report covers source review, dependency advisories, local browser checks, the local static production server and a local PostgreSQL/PGlite execution of the prepared migrations. It is not a comprehensive penetration test and does not certify a hosting account, TLS, DNS, Supabase Auth deployment or live database.

## Protections implemented in code

- No secret API key, database password or service-role credential is used. Vite validates public Supabase configuration before bundling, and the client independently rejects secret/service-role keys.
- Supabase Auth sign-in is wired for approved accounts only. There is no public admin signup or role-grant endpoint. A client-side admin screen is not the authorization boundary: database RLS enforces permissions when deployed.
- Auth sessions are held in memory, not local storage. Refreshing the page requires signing in again. The only persistent browser preference implemented by this site is the selected interface language.
- Migration limits public product/reel reads to published rows; ordinary authenticated users gain no write access. Shop settings are explicitly public information. Admin membership cannot be self-granted. Audit history is admin-only and cannot be rewritten through the API.
- Database constraints validate localized content, supported image keys, map domains, phone format, scene structure and ordering. Client validation provides earlier feedback but is not the only protection.
- Before-write triggers preserve record IDs and creation timestamps, and increase version numbers. Client updates match the previous version to reject stale edits.
- Audit triggers record content changes and the Auth actor. Do not put credentials or private data in public content fields or audit payloads.
- Product removal is a reversible publish/hide operation, not a permanent deletion through the public API.
- React escapes stored strings. No content is inserted using `dangerouslySetInnerHTML`, eval or raw HTML. Arbitrary image URLs and uploads are not accepted.
- Production CSP disallows arbitrary inline scripts/eval and permits outbound requests only to the configured project's HTTPS origin. No Supabase origin is permitted when not configured. Styles still allow inline styling for the existing animations.
- MIME-sniffing protection, frame restrictions, no-referrer policy, permissions restrictions and opener isolation are provided by the Node production server and supported-host deployment configuration.
- The production server serves only built, allowlisted assets. Source files, environment files, Git paths, traversal attempts and unsupported HTTP methods are rejected.
- Google Maps links use HTTPS, `noopener noreferrer` and no-referrer; calling uses validated international telephone numbers.
- Standalone HTML is explicitly an offline preview and uses script-hash CSP. It does not connect to a database or preserve sample admin changes after reload.

## Local checks

- Storefront product search, category filters, product panels, animated reel controls, contact links, mobile navigation and reduced-motion defaults.
- English/Hindi/Punjabi text, saved language choice and cross-language product search across six phone/laptop widths.
- Admin setup gate, labelled sample mode, multilingual product/reel edits, availability, invalid phone/maps feedback, public preview updates and reset after reload.
- Local database tests: exact migrations execute; public users cannot edit; non-admin users cannot self-promote or read drafts; admins can update; versions prevent stale writes; invalid content is rejected; audit records capture the actor and are protected from rewriting; re-running the seed preserves edits.
- Public-configuration tests reject secret keys, service-role JWTs, non-HTTPS URLs and lookalike project domains.
- Production-server security-header, source-exposure, unsafe-method, search-XSS and inline-script CSP checks.

Machine-readable database results are in `checks/database-results.json`. The PGlite Auth function and users in those tests are synthetic local fixtures; they do not validate hosted Supabase sign-in. No real admin login, cloud write, invitation/recovery email or cloud RLS request has been tested yet. Sample admin mode makes no Supabase requests.

## Before publishing with a backend

Follow `BACKEND-SETUP.md`: approve the target project, apply the reviewed migrations, provision the real owner's account, grant only that account membership, supply public connection values, rebuild, then test the actual Auth/RLS/data flow in anonymous and authenticated browsers.

Verify security headers on the deployed domain; `_headers` and `vercel.json` require hosting support. Enable HTTPS and configure HSTS only after HTTPS works. Never publish the Vite development server or workspace as the production document root.

Use MFA on owner/hosting accounts, least privilege, protected backups, rate limits, dependency updates and audit monitoring. If more capabilities such as uploads, orders or customer messages are added, threat-model and test their permissions separately.

## Privacy

The chosen language is saved locally as en/hi/pa. Product search and translations run locally. Google Fonts, including Devanagari/Gurmukhi fonts, contact Google's font services. Maps is not embedded; opening its link contacts Google. Calling opens the visitor's telephone app. There are no analytics or tracking pixels implemented. When a real Supabase project is configured, public content is fetched from it and admin credentials are sent over HTTPS to Supabase Auth. Hosting and service providers may keep their own logs.

No implementation or test suite can guarantee that software has no bugs or unknown vulnerabilities.
