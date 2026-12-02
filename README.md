# The Archive

Minimal personal media tier list & watchlist built with **React**, **TypeScript**, **Vite**, **Tailwind CSS**, and **Framer Motion**. Posters sourced from [ThePosterDB](https://theposterdb.com/).

## Adding Posters

Drop posters into `assets/posters/<category>/` using kebab-case filenames (e.g. `solo-leveling.png`, `tower-of-god.jpg`).
Running `npm run dev` or `npm run build` automatically optimizes heavy images to lightweight WebP (`460px` wide) and syncs `src/data/posters.json`:

```bash
npm run dev       # optimize + sync + live dev server
npm run build     # optimize + sync + production build
npm run optimize  # manually optimize & sync posters
```
