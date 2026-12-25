# Manoj & Masala — Offline spice shop

React/Vite responsive showcase with nine spices, category filters, search, product panels and three looping animated brand reels. Offline shopping only: no cart, checkout, online prices or payment integration.

## Backend and admin workspace

**Live Supabase connection is pending.** The intended project is `mxejkiwhbylskzcqzxyy`, but no remote schema, Auth or hosted-data changes have been performed from this workspace. The admin's sample mode is temporary and does not save to the live database.

An admin workspace is implemented at `/#/admin`. It includes a clearly labelled in-memory preview, product/availability/publish editors, English/Hindi/Punjabi content fields, shop/contact settings, reel-scene editing and an activity view. Supabase Auth wiring, public catalog reads, optimistic writes, SQL validation, RLS and audit migrations are included. An Arena AI spice-guide chat supports customer questions and product recommendations; its Edge Function and rate-limit migration are included, but still require private API-key configuration and deployment.

Read `BACKEND-SETUP.md` for activation steps, owner provisioning, database schema, tests and limitations. Apply migrations only to an explicitly approved project. Copy the blank `.env.example` to `.env.local`; use public connection values only, never a service-role or secret key. The standalone HTML intentionally stays offline.

## Selected screenshot design

The selected design is implemented in `design.css`, imported after the base styles. It adds the textured golden-parchment background, cream hero panel with a garnet-to-gold edge, arched photography, gradient announcement strip, pill-shaped language controls, coloured section panels and bordered product cards. Responsive rules preserve mobile and laptop layouts and native-script reading.

Verified phone and laptop widths include 320, 390, 768, 1024, 1101 and 1440 pixels in all three languages. Visual checks are saved in the `checks/` folder.

## Readability and languages

- Larger site-wide text with high-contrast body copy, readable labels and generous line spacing.
- Header language selector: English, हिन्दी and ਪੰਜਾਬੀ.
- Navigation, nine product descriptions and cooking tips, brand reels, store information, search labels and accessible button labels are translated locally.
- Language selection updates the document language and title, and is saved in browser local storage when available. It sends nothing to a translation service.
- Search accepts product names in English, Hindi and Punjabi regardless of the selected display language.
- Static UI copy is maintained in `translations.json`; product, shop and reel translations are editable through the admin/backend. The provider and selector are in `i18n.jsx`.
- Native-script fonts use Noto Sans Devanagari and Noto Sans Gurmukhi when network access is available, with local system fallback.

## Shop details

- Brand: Manoj & Masala
- Area: Kakowal Village, Ludhiana, Punjab (from the owner's supplied Maps pin)
- Google Maps: https://maps.app.goo.gl/Hf6DfnRUfwZev1pU8?g_st=aw
- Telephone: +91 95013 78124
- Opening hours: not provided; visitors are asked to call.

The images are AI-generated editorial spice images, not photographs of actual stock or the shop. The reels are animated brand promotions, not customer testimonials or video files.

## Development

```sh
npm ci
npm run dev -- --port 5173
```

Development accepts localhost and the configured preview hostname. Set `PREVIEW_HOST=your-exact-preview-host` when the preview hostname changes. Do not deploy the development server publicly.

## Production

```sh
npm ci
npm run build
npm start
```

The production server defaults to port 4173; set `PORT` to override. It serves only allowlisted built assets from `dist/` and applies security headers. Put it behind an HTTPS reverse proxy. Set `ENFORCE_HTTPS=1` only after TLS works to enable HSTS on the Node server.

Alternatively deploy `dist/` to a static host. `_headers` is generated for compatible hosts, and `vercel.json` is supplied for Vercel. Verify the headers on your actual deployment. Frame restrictions intentionally prevent untrusted sites from embedding the production site; Arena's development preview uses separate, embedding-compatible settings.

## Checks

```sh
npx playwright install chromium
node checks/test.mjs       # expects development server on port 5173
node checks/security.mjs   # expects production server on port 4173
node checks/languages.mjs  # three languages, cross-language search and responsive text
node checks/admin.mjs      # sample admin flow and validation
node checks/validation.mjs # application input and public-config checks
node checks/database.mjs   # exact migrations and RLS in local PostgreSQL/PGlite
npm audit
```

Read `SECURITY-REVIEW.md` for findings, protections, privacy notes and limitations. The review is not a guarantee against all attacks.

## Standalone export

```sh
npm run build
python scripts/package-site.py
```

Writes `Manoj-and-Masala.html` and `Manoj-and-Masala-source.zip` in the parent folder. The standalone file contains embedded images, CSS, JavaScript and script-hash CSP. Google Fonts requires network access; system fonts are used otherwise. Compatibility copies at the previous Mitti download paths contain the updated Manoj website.

## Free-address deployment package

Run `npm run package:cloudflare` to generate `Manoj-Masala-Cloudflare-Upload.zip` in the parent folder. This archive contains only the built website and Pages security headers, not the source or private configuration. The package has been prepared but not published. Account-owner sign-in and dashboard upload are still required. No domain name is reserved. The backend remains connection-pending until separately configured.
