# Mingwei Zhang: Software & Game Developer

Personal portfolio showcasing gameplay development, software projects, and interactive work.

**Live portfolio:** https://mingwzhang.github.io/portfolio/  
**GitHub:** https://github.com/mingwzhang

## Highlights

- Featured games with gameplay previews, project summaries, and links to their releases
- Interactive target mini-game built into the portfolio
- 2D and 3D asset galleries with keyboard-accessible browsing
- Skills, education, and contact information
- Responsive layout with an original retro arcade presentation

## Technologies

React, JavaScript, CSS, and supporting front-end libraries. The project is developed with the Create React App toolchain and published using GitHub Pages.

## Run locally

```bash
npm install
npm start
```

## Source layout

Each part of the page keeps its component, styles and text content in one folder.

- `src/sections/<section>/`: intro, about, projects, architecture, skills-education, interactive-demo, artwork (with its galleries), contact
- `src/components/`: site-wide pieces: navigation, effects, loading screen, resume viewer
- `src/shared/`: styles and components used across sections
- `src/components/control-room/`: the ring of screens that holds the sections (has its own README)
- `src/components/developer-id/`: the introduction card over the control room (has its own README)
- `src/App.js`: the menu, the control room and the card
- `src/styles.js`: the order the stylesheets load in
- `public/projects/<project>/`: each featured project's clip and cover image
- `public/img/`: portrait, logos, mini-game and gallery art
- `public/resume/`: resume PDF
- `img (do not delete)/`: important source assets, not part of the site
