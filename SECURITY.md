# Security policy

Report suspected vulnerabilities privately via GitHub private vulnerability reporting if enabled, or via the contact link at https://balamuraleekrishna.in/contact.html. Do not open a public issue containing credentials or personal data.

Do not include hospital, patient, family or confidential employer data in source, screenshots, commits, logs or issue reports. Static hosting is public even when source is private. GitHub Pages cannot directly configure arbitrary response headers; verify them at the production endpoint. Rotate exposed secrets before attempting history cleanup. Revert an offending commit and redeploy from a known-good revision; history cleanup requires owner approval. No destructive or active production testing without authorization.

## Response headers on the custom domain

This repository uses GitHub Pages (`CNAME` and `.nojekyll`). A Cloudflare Pages/Netlify `_headers` file or a Vercel configuration will **not** configure response headers on GitHub Pages.

If the custom domain is proxied through Cloudflare, the owner should create a [Response Header Transform Rule](https://developers.cloudflare.com/rules/transform/response-header-modification/create-dashboard/) in the domain's dashboard (Rules → Transform Rules → Modify Response Header). Match `http.host eq "balamuraleekrishna.in"` and use **Set static** for the following four headers:

| Header | Value |
| --- | --- |
| Strict-Transport-Security | `max-age=31536000; includeSubDomains; preload` |
| X-Content-Type-Options | `nosniff` |
| X-Frame-Options | `SAMEORIGIN` |
| Referrer-Policy | `strict-origin-when-cross-origin` |

Confirm GitHub Pages Enforce HTTPS, valid TLS, all current/future subdomains being HTTPS-capable, and the HTTP-to-HTTPS redirect before enabling HSTS with `includeSubDomains` and `preload`. The preload directive does not itself submit the domain to the browser preload list; assess [preload requirements](https://hstspreload.org/) before submitting. Do not change DNS, proxy settings or preload status without owner approval. If Cloudflare is not in use, a separately approved reverse proxy or alternative host is needed to emit these headers.

Verify after deployment with `curl -I https://balamuraleekrishna.in/` and representative HTML and error routes; source changes alone do not prove that headers are live. Keep the existing restrictive per-page meta CSP; the homepage permits only the privacy-enhanced YouTube frame origin for user-activated previews, and the iframe explicitly sends origin-only referrer data cross-origin to satisfy YouTube's embed requirement.
