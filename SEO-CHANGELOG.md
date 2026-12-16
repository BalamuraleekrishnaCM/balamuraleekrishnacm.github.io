# SEO review branch

Base: 9398bd2b5b31342c18df196d362bbc41004203bd. No production deployment is authorized by this branch.

- Completed consistent title/description, canonical-aligned social metadata, author and robots directives for existing content pages.
- Added visible breadcrumbs and BreadcrumbList JSON-LD to interior pages, page-specific structured data and Article markup for the existing EXARMS case study; preserve employer attribution and original Person ID.
- Added a technical writing directory using existing public writing and learning links; no invented posts or achievements.
- Added a deterministic sitemap/robots generator and source validation (python scripts/seo.py --write; python scripts/seo.py).
- Excluded family.html from sitemap and set noindex pending privacy review. This does not remove public access or Git history; review personal content before merging.
- Existing URLs, theme scripts and CSP directives retained. Decorative images retain empty alt. Existing Google verification file retained.

Added a 1200 × 630 palette-optimized PNG social preview (3,245 bytes), with descriptive image metadata. Added non-deploying CI jobs for static validation, external links, accessibility and mobile/desktop rendering, and Lighthouse budgets.

Pending: social card review, YouTube ownership verification, Bing token, Search Console/production HTTP checks, privacy review, original articles, browser accessibility/performance validation. No live search ranking is promised.
