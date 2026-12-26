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

- `src/App.js`: page composition
- `src/sections/`: one folder per page section (hero, about, projects, architecture, skills, interactive, gallery, contact)
- `src/components/`: navigation, effects, and shared UI
- `src/data/`: project, gallery, and skills content
- `src/styles/`: one stylesheet per part of the page (`base.css` holds shared styles); load order is set in `src/styles/index.js`
- `public/projects/<project>/`: each featured project's clip and cover image
- `public/img/`: portrait, logos, mini-game and gallery art
- `public/resume/`: resume PDF
- `img (do not delete)/`: important source assets, not part of the site
