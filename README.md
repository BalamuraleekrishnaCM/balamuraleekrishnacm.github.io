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

No frontend framework or package installation is required. Clone the repository and start a local static server:

```sh
git clone https://github.com/BalamuraleekrishnaCM/balamuraleekrishnacm.github.io.git
cd balamuraleekrishnacm.github.io
python -m http.server 8000
```

Open `http://localhost:8000/`. External media require an internet connection.

## Publishing and maintenance

The site is hosted on GitHub Pages using the custom domain `balamuraleekrishna.in`. Keep canonical URLs, the sitemap, domain configuration and search verification files intact when editing. Check responsive layout, keyboard navigation, links and media before publishing changes.

Professional projects and third-party media belong to their respective organisations and rights holders. This site does not distribute confidential employer source code. No blanket source or media licence is granted by this README.

## SEO quality checks

Run `python3 scripts/seo.py --write` after adding or changing a public page, then `python3 scripts/seo.py`. GitHub Actions runs read-only validation on the checked-out code, external-link review, responsive/accessibility tests, and Lighthouse budgets. No deployment step is included in this workflow. See `SEO-CHANGELOG.md` for pending privacy, verification and production checks.
