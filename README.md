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

[Carpevion](https://github.com/Carpevion) is my independent technology brand for software, XR tools, apps, games and experiments. Explore the [public project catalogue](https://balamuraleekrishna.in/#products) or the [brand website](https://carpevion.in/). Employer projects are credited separately.

## Website structure

| Path | Purpose |
| --- | --- |
| `index.html` | Portfolio, project catalogue, media and professional profiles |
| `cv.html` | Public professional résumé |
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

GitHub Actions runs Playwright and axe on Chromium, Firefox and WebKit, plus mobile and desktop Lighthouse. To reproduce the browser tests locally, run `npm ci`, `npx playwright install` and `npx playwright test`. The browser results include the Chromium-generated résumé PDF.

The site is hosted on GitHub Pages using the custom domain `balamuraleekrishna.in`. Keep canonical URLs, the sitemap, domain configuration and search verification files intact when editing. Check responsive layout, keyboard navigation, links and media before publishing changes.

Professional projects and third-party media belong to their respective organisations and rights holders. This site does not distribute confidential employer source code. No blanket source or media licence is granted by this README.
