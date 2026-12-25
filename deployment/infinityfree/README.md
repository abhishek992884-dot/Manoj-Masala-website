# InfinityFree homepage configuration — template only

The static build contains `index.html`, `assets/`, `images/` and `_headers`. Upload those build contents directly to the domain's document root, normally `/htdocs`, not `/htdocs/htdocs`.

The host's parent `.htaccess` was shown with `DirectoryIndex index.php index.html index.htm index2.html`, which selects the existing WordPress `index.php` before the custom homepage. Do not edit the provider-managed parent file.

The included `homepage.htaccess.example` contains the one-line homepage-priority rule previously supplied to the owner. If `/htdocs/.htaccess` is absent, it can be copied there as `.htaccess`. If it already exists, back it up privately and merge or replace ONLY the appropriate DirectoryIndex directive; do not overwrite the entire file or discard WordPress/security rules. Keep backups outside the public document root where possible. A later conflicting directive or WordPress plugin can change the effective behavior.

After changes, test BOTH `/` and `/index.html` in a fresh browser session. If a new rule causes a 500 error, remove the added rule or restore the previous configuration. The actual hosted configuration has not been downloaded or verified in this repository.

An old WordPress page appearing only before refresh may be cache-related or routing-related; the cause is not yet confirmed. Do not delete WordPress just to diagnose it. Test with fresh site data and record the exact URL opened by the hosting-dashboard button.

A network timeout that occurs on one Wi-Fi but not a phone hotspot is separate from homepage selection. Do not disable the firewall or keep changing website files to address a network reachability issue.

Cloudflare `_headers` is not an Apache security configuration. Configure and verify appropriate security headers separately for this hosting platform.
