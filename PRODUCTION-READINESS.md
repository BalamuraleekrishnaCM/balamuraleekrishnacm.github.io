# Production readiness and approval boundaries

Source changes are proposed on a non-deploying branch. Do not merge until CI is green and the owner has approved production release.

## Account/hosting tasks (owner)
- Confirm GitHub Pages plan supports a private source repository before changing visibility. Public pages remain public regardless.
- Verify Pages custom domain ownership using the account-provided TXT record. Check registrar MFA, transfer lock, renewal, DNSSEC/CAA compatibility and dangling DNS. Do not change DNS without validating the existing setup.
- Review account MFA/passkeys, collaborators, PATs, Actions permissions, protection rules, secret scanning and push protection. Availability depends on plan.
- Enable supported dependency/security analysis and history secret scan. Rotate any exposed credentials before owner-approved history rewrite.
- Inspect HTTPS and TLS configuration from a working network, and HTTP response headers. Meta CSP cannot provide HSTS or framing protections; do not claim these are enabled. A reverse proxy would need separate design and approval.
- Submit sitemap and inspect URLs in Search Console and Bing Webmaster Tools; indexing is not guaranteed.
- Review family and memories content for consent and sensitive details. Noindex is not privacy; delete content and purge history if confidential.
- Validate PDF extraction and visual layout, actual browser/device behavior, accessibility including manual screen-reader checks, real production deployment, and external links.
- Confirm rights to screenshots and demos, project maturity and role descriptions; no invented metrics, clinical claims, certificates or testimonials.
- Optional PWA and multilingual support deferred unless requested. 
- Monitoring is configured in repository workflow and will only run on the default branch after release. GitHub cron is best-effort, not an uptime SLA. 
