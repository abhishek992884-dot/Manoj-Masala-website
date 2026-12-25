# Manoj & Masala — project handover

## What this repository preserves

- React/Vite storefront, selected gold/cream design and responsive layouts.
- Nine products, product images, search, categories and animated brand stories.
- English/Hindi/Punjabi UI and product content.
- Private-admin implementation and clearly labelled in-memory sample mode.
- Supabase client, input validation, schema migrations, seed and owner-provisioning template.
- Automated tests, package lockfile, security notes and build/deployment tooling.
- InfinityFree homepage guidance and Cloudflare publishing helper source.

The project is an offline-shopping showcase: no online prices, ordering, cart or payments.

## Current deployment and limits

The owner's InfinityFree address is https://manoj-and-masala-kitchen.page.gd/ . Earlier checks found the custom website at `/index.html` while the root URL served an existing WordPress installation. The current hosted `.htaccess`, WordPress files and live database are not available in this workspace and are NOT represented as a complete hosting backup. Homepage/cache troubleshooting remains unverified after the owner's last changes.

The workspace contains an InfinityFree `.htaccess` TEMPLATE under `deployment/infinityfree/`. It must not blindly replace existing hosted rules. See that folder's README.

**Supabase remains connection-pending.** Intended project: `mxejkiwhbylskzcqzxyy`. The schema and local tests are not proof that hosted Auth/RLS/admin flows work. No hosted migration or account provisioning has been performed here. Read BACKEND-SETUP.md before activation and confirm the exact target before any cloud change.

## Run and build

Install a current Node.js LTS (22.19 or newer also supports the included optional Wrangler publisher). Python 3 is needed only for the ZIP/standalone packaging scripts.

```sh
npm ci
npm run dev -- --port 5173
```

Production:

```sh
npm run build
npm start
```

The Node production server defaults to port 4173. Static hosts should receive the CONTENTS of `dist/`, not the React source. Environment variables are compiled into the browser build; only public Supabase values belong there.

## Connection configuration

A freshly generated blank `.env.example` is included. Do not add passwords, a database connection string, service-role keys, secret keys or OAuth tokens to frontend code or GitHub. Copy it to `.env.local` and configure only public values when the approved backend is ready. Keep `.env.local` ignored.

## Verification

```sh
npm run test:unit
npx playwright install chromium
# Run the dev server on port 5173 in another terminal:
npm run test:browser
# Build and run production on port 4173 in another terminal:
node checks/security.mjs
```

Checks have passed locally in the preparation workspace. Browser tests depend on the specified running servers and Chromium. The database suite uses local PGlite with synthetic Auth roles, not the hosted project. npm audit output is historical and should be rerun when dependencies change.

## Packaging

```sh
npm run package:cloudflare
python scripts/package-github.py
```

The first command creates a static-site upload ZIP in the parent folder. The second creates a source-code backup ZIP in the parent folder. They are different deliverables. Do not upload the source archive to public web hosting.

## GitHub backup is not everything

A source repository does not back up the Supabase database, Auth users, Storage buckets, hosted WordPress content, hosting settings or account credentials. Back those up separately through the relevant services. No user account credentials are required in this repository.

A root-domain routing fix and production security headers still require verification on InfinityFree. Its Apache hosting does not automatically apply Cloudflare's `_headers` file.
