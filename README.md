# Manikutty Babu: Portfolio

Personal portfolio of **Manikutty Babu**, Software Test Engineer focused on Performance Testing,
backed by Manual, Functional, API, Accessibility and Automation testing.

- LinkedIn: https://www.linkedin.com/in/manikutty-babu/
- Email: manibabu20000@outlook.com

## Run locally

- `npm run dev`: preview the site at http://127.0.0.1:4173
- `npm run build`: validate the page and assets, then write the deployable site to `dist/`
- `npm run preview`: serve the built `dist/` folder
- `npm test`: run the game regression checks

## Deploy

The site is deployed on Vercel. `vercel.json` runs `npm run build` and publishes `dist/`.

## Structure

- `index.html`: page content
- `style.css`, `css/`: styles (`final-polish.css` and the `*-refine.css` files hold the current design layer)
- `index.js`, `js/`: navigation, animations, project and experience popups, contact form, game
- `images/`, `sound/`: assets
- `scripts/`: build, local preview server and checks

The contact form sends through Web3Forms.
