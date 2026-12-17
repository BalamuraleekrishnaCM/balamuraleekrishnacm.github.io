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
- PWA and Malayalam core professional pages implemented; verify offline behavior, actual installation on target devices, translation quality and RSS discovery before production. Full CV and case studies remain in English. 
- Monitoring is configured in repository workflows on the default branch. GitHub cron is best-effort, not an uptime SLA. 

## Management links

| Resource | Link |
| --- | --- |
| Production website | [Open website](https://balamuraleekrishna.in/) |
| Consolidated implementation | [PR #10](https://github.com/BalamuraleekrishnaCM/balamuraleekrishnacm.github.io/pull/10) |
| CI/CD | [GitHub Actions](https://github.com/BalamuraleekrishnaCM/balamuraleekrishnacm.github.io/actions) |
| Repository security | [GitHub Security](https://github.com/BalamuraleekrishnaCM/balamuraleekrishnacm.github.io/security) |
| Hosting settings | [GitHub Pages](https://github.com/BalamuraleekrishnaCM/balamuraleekrishnacm.github.io/settings/pages) |
| Readiness checklist | [PRODUCTION-READINESS.md](https://github.com/BalamuraleekrishnaCM/balamuraleekrishnacm.github.io/blob/main/PRODUCTION-READINESS.md) |
| Google indexing | [Search Console](https://search.google.com/search-console) |
| Bing indexing | [Bing Webmaster Tools](https://www.bing.com/webmasters) |

Search Console and Bing require owner sign-in, property verification and sitemap submission. These links do not establish that indexing or deployment has occurred.

## Reconciliation and additional quality gates

PR #5's browser QA and PDF coverage are consolidated, with desktop Lighthouse added. PR #8's SEO work is represented; its external-link review script is retained in a weekly workflow. PR #7's old theme control is superseded by the existing button implementation. The alternative hero photo and palette are not imported into the security release to preserve the newer design and content. These are not verbatim merges of the old PRs. Performance gates retain their 95% and 200 ms thresholds; three measurements and median performance assertions reduce single-run noise. The new history scanner is heuristic, excludes binary and >5 MB blobs, and does not constitute a comprehensive secret scan. Production monitoring also checks the resume downloads and genuine missing-route status.


## Verification, 17 December 2026

PRs #5, #7, #8 and #11 are merged. The first post-consolidation main commit is `fa50f6bda1ca5b9db30776b7bf6ae2cf34889395`.
- [Quality CI](https://github.com/BalamuraleekrishnaCM/balamuraleekrishnacm.github.io/actions/runs/49970898363): six successful jobs; 17 pages and 15 indexable pages; no validation errors or warnings; history scan 347 text blobs, five binary/large skips, no selected-pattern findings.
- [Production monitor](https://github.com/BalamuraleekrishnaCM/balamuraleekrishnacm.github.io/actions/runs/49971096330): DNS, redirects, certificate hostname and fourteen-day expiry window, public endpoints and genuine 404 passed. Six missing HTTP security headers remain hosting-level warnings (HSTS, X-Content-Type-Options, X-Frame-Options, HTTP CSP, Referrer-Policy and Permissions-Policy).
- [External links](https://github.com/BalamuraleekrishnaCM/balamuraleekrishnacm.github.io/actions/runs/49971141553): 48 checked, zero missing and zero inconclusive. This excludes noindex personal routes by design.
- Family and memories are publicly reachable despite noindex; owner consent and privacy review remain required.
- Lighthouse gates are performance >=95, accessibility and SEO 100, best practices >=96; do not describe the threshold as an actual measured score.

CI-only dependency tooling is locked for repeatable installs, with npm audit at moderate-or-higher severity and weekly npm/Actions Dependabot configuration. The static website has no application package dependencies.


### Legacy branch reconciliation

The following legacy changes were reviewed against the current portfolio before preserving their commit history. This reconciliation intentionally uses the tested current tree rather than restoring obsolete versions of pages or exposing removed project links.

| Legacy branch | Decision |
| --- | --- |
| codex/contact-links | Public contact hub and social links retained; CV links to dedicated contact page. |
| codex/portfolio-audit-fixes | Print action and accessible repository links retained in current implementation; current project catalogue takes precedence. |
| codex/resume-spelling | Restore preferred resume spelling in visible copy and descriptions, preserving URLs and file names. |
| feature/portfolio-production-hardening | Desktop Lighthouse, median performance, history scan, external link and production-monitor gates retained and extended. |
| fix/portfolio-audit-followup | Canonical Carpevion website and 44px mobile tap targets retained. |
| fix/portfolio-theme-switch | Accessible light/dark/system controls retained in updated button and select implementations. |
| portfolio-recruiter-resume-search | Recruiter landing, 404, favicon, searchable projects and one-page PDF retained; newer SEO, privacy and resume content take precedence. |

Historical branch tips are preserved as ancestors in the reconciliation commit; no file is blindly copied from an old branch. Delete legacy branch refs only after confirming ancestry in main. The separate release-validation pull request must pass all existing CI gates before merge.
