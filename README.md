# Balamuraleekrishna CM — Professional Portfolio

**Unity & XR developer | Medical XR | Real-time 3D | Technical coordination**

[Live portfolio](https://balamuraleekrishna.in/) · [Public CV](https://balamuraleekrishna.in/cv.html) · [LinkedIn](https://www.linkedin.com/in/balamuraleekrishnacm/) · [Personal YouTube](https://www.youtube.com/@balamuraleekrishna_cm)

This repository contains the source of my personal professional website, covering Unity and C# engineering, medical mixed reality, immersive training, education, technical art and game development.

## Selected professional work

| Project | Focus |
| --- | --- |
| [EXARMS](https://balamuraleekrishna.in/#exarms) | Surgical mixed-reality visualisation; XR Horizon team contribution |
| [FarmVille 2](https://balamuraleekrishna.in/#farmville-2) | Technical art and asset optimisation |
| [GSN Slots](https://balamuraleekrishna.in/#gsn-slots) | Technical art and game production support |
| [3Vima VR Classroom](https://balamuraleekrishna.in/#3vima) | Multiplayer immersive education |

[More professional projects](https://balamuraleekrishna.in/#projects) · [Project demonstrations](https://balamuraleekrishna.in/#demos)

## Independent development

My independent projects include software, XR tools, apps, games and experiments. Explore the [public project catalogue](https://balamuraleekrishna.in/#products) or the [project website](https://carpevion.in/). Employer projects are credited separately.

## Website structure

| Path | Purpose |
| --- | --- |
| `index.html` | Portfolio, project catalogue, media and professional profiles |
| `cv.html` | Public professional resume |
| `style.css` | Responsive design system, light and dark appearance |
| `portfolio.js` | Client-side project filtering |
| `assets/` | Local visual assets |
| `sitemap.xml`, `robots.txt` | Search discovery |
| `CNAME` | Custom domain configuration |

## Local preview

No frontend framework or package installation is required for the site itself. CI tooling is pinned separately in `.github/qa/package-lock.json`. Clone the repository and start a local static server:

```sh
git clone https://github.com/BalamuraleekrishnaCM/balamuraleekrishnacm.github.io.git
cd balamuraleekrishnacm.github.io
python -m http.server 8000
```

Open `http://localhost:8000/`. External media require an internet connection.

## Publishing and maintenance

The site is hosted on GitHub Pages using the custom domain `balamuraleekrishna.in`. Keep canonical URLs, the sitemap, domain configuration and search verification files intact when editing. Check responsive layout, keyboard navigation, links and media before publishing changes.

Professional projects and third-party media belong to their respective organisations and rights holders. This site does not distribute confidential employer source code. No blanket source or media licence is granted by this README.

## Contact, feed and offline support

- [Contact QR code](https://balamuraleekrishna.in/assets/contact-qr.svg) links to the public contact page; it contains no private contact data.
- [RSS feed](https://balamuraleekrishna.in/rss.xml) lists the existing technical writing and learning resources. Update it when publishing new articles.
- [Malayalam overview](https://balamuraleekrishna.in/ml/) provides localized professional overview, recruiter and contact pages. Full CV, articles and case studies remain in English.
- The PWA uses a manifest, local icons and an allowlisted service worker. Offline access requires a successful first online visit. Family and memories pages are not cached. Increment the cache version when changing offline assets; never include confidential data. Installation support varies by browser.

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


## Release and rollback

- Make changes on a short-lived branch; open a PR and require the static, browser and Lighthouse jobs to pass before merging into `main`.
- After merging, check the Pages deployment and run the production-monitor and external-links workflows against `main`. Confirm the live site and the expected release commit.
- If a regression is confirmed, create a revert PR for the offending commit, rerun CI, merge and verify the deployment. Avoid force-pushing or disabling protection. Preserve the prior release tag as a reference.
- Scheduled domain/TLS and external-link workflows complement CI; inspect failed or inconclusive runs, and enable GitHub failure notifications for the maintainer.
