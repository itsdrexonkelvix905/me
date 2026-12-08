# DREXON Portfolio

Personal cybersecurity portfolio for Derek Johnson Elvis (DREXON). Plain HTML, CSS and JavaScript. No build step, no backend.

## Stack (CDN, versions pinned in index.html)
Three.js r128, GSAP 3.12.2 + ScrollTrigger, Lucide 0.383.0, Inter and Space Grotesk (Google Fonts). Needs internet for these.

## Run locally
Open the folder in VS Code and use the Live Server extension, or run `python3 -m http.server 8000` in the folder and visit http://localhost:8000.
(Opening index.html directly works for most things, but the CV check and PDF preview work best on a server.)

## Folder structure
- `index.html`, `style.css`, `css/` (components, responsive), `script.js` (rendering + intro)
- `js/` terminal, animations, three-scene, navigation, contact
- `data/` all editable content: config, skills, journey, projects, writeups, certificates
- `assets/` your images, certificates, documents

## Edit content (everything lives in `data/`)
- **Links, email, CV path, form endpoint:** `data/config.js`. Replace each `YOUR_*` value. Unset links show as disabled.
- **Profile image:** `assets/images/profile/profile.jpg`
- **CV:** `assets/documents/Derek-Johnson-Elvis-CV.pdf`
- **Projects:** copy an object in `data/projects.js`; screenshots go in `assets/images/projects/` (h4cksec.png, ccd-hackbox.png, drexon-portfolio.png). Fill `github`/`demo` only with real URLs.
- **Write-ups:** copy an object in `data/writeups.js` (`body` is an array of paragraphs); covers go in `assets/images/writeups/`. Delete the template entry when you add real ones.
- **Certificates:** edit `data/certificates.js`, set `placeholder:false`, put image/PDF in `assets/certificates/<category>/`.
- **Journey milestones:** `data/journey.js` (status: Completed, In Progress, Learning, Planned). Add `date` only when real.
- **Skills:** `data/skills.js`. Levels are starting estimates; edit them to match your real level.
- **Optional:** `assets/images/backgrounds/og.jpg` (social share image), `assets/icons/favicon.svg`.

## Image paths
| Path | Put here |
|---|---|
| assets/images/profile/profile.jpg | Your photo (square works best) |
| assets/images/projects/h4cksec.png, ccd-hackbox.png, drexon-portfolio.png | Project screenshots |
| assets/images/writeups/ | Article covers |
| assets/images/backgrounds/og.jpg | Social share image |
| assets/certificates/{cybersecurity,networking,programming,badges}/ | Certificate images or PDFs |
| assets/documents/Derek-Johnson-Elvis-CV.pdf | CV |

Missing images show a designed placeholder with the expected path.

## Contact form
Set `CONTACT_FORM_ENDPOINT` to a Formspree URL to send through Formspree. If empty, the form opens a mailto draft using `EMAIL`. If both are empty it says it is not configured. It never claims to send when it cannot.

## Deploy
- **GitHub Pages:** push the folder to a repo, then Settings > Pages > Deploy from branch > main / root.
- **Cloudflare Pages:** Create project > connect repo (or direct upload) > framework: None, build command: empty, output directory: `/`.
Update the domain in `robots.txt` and `sitemap.xml` after deploying.

## Notes
- The intro plays once per browser session (sessionStorage) and has a skip button. It is skipped under reduced-motion.
- Leadership is shown inside Journey as community involvement. No official title is claimed.
# me
