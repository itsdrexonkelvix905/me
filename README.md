# DREXON Portfolio

Static site: HTML, CSS and JavaScript. No build step. Lucide icons and Google Fonts load from CDNs.

## Run locally
`python3 -m http.server 8000`, then open http://localhost:8000

## Replace assets
| What | Do this |
|---|---|
| Portrait | Overwrite `assets/profile/portrait.webp` and `portrait-720.webp` (square, transparent background) |
| Certificate | Put the image in `assets/certificates/<category>/`, add an entry in `data/certificates.js` |
| Project screenshot | Put it in `assets/projects/`, change `image` in `data/projects.js` |
| Lab screenshots, docs, code | Put images in `assets/labs/`, fill `screenshots`, `docs`, `github` in `data/labs.js` |
| CV | Add `assets/documents/Derek-Johnson-Elvis-CV.pdf` and set `CV_FILE` in `data/config.js` |

## Settings
- `data/config.js`: links, availability, form endpoint, placeholder certificate slot.
- `style.css` top: colours. For purple set `--accent:#8B3DFF` and `--on-accent:#FFFFFF`, and edit the colour in `assets/icons/favicon.svg`.
- Expertise text and service lists are in `index.html`; skill levels are in `data/skills.js`.

## Appearance, statuses and editing
- The gear button opens appearance settings (saved in localStorage).
- Set `status` in `data/projects.js` / `data/labs.js`. It is never guessed from descriptions.
- Turn on "Content editing" for Edit buttons. Edits stay in that browser; change the data files to publish them.
