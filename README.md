# The Archive (Absolute Cinema)

Personal media tier list & watchlist built with **React**, **TypeScript**, **Vite**, **Tailwind CSS**, and **Framer Motion**. Posters sourced from [ThePosterDB](https://theposterdb.com/).

## Adding New Posters (Zero Manual Editing)

Drop poster images into the matching folder inside `assets/posters/` using lowercase kebab-case filenames:

- `assets/posters/movies/interstellar.png` → **Interstellar** (Movies → Global)
- `assets/posters/indianmovies/tumbbad.jpg` → **Tumbbad** (Movies → Indian)
- `assets/posters/animated/spider-man-into-the-spider-verse.png` → **Animated**
- `assets/posters/shows/breaking-bad.png` → **Breaking Bad** (Shows → Global)
- `assets/posters/indianshows/sacred-games.png` → **Sacred Games** (Shows → Indian)
- `assets/posters/anime/attack-on-titan.png` → **Attack On Titan** (Anime)
- `assets/posters/animemovies/your-name.png` → **Your Name** (Anime Movies)
- `assets/posters/manhwa/solo-leveling.jpg` → **Solo Leveling** (Manhwa)

During `npm run dev`, new files are detected automatically and added to your Watchlist. You can also manually regenerate `src/data/posters.json` with:

```bash
npm run sync
```

## Development & Build

```bash
npm install
npm run dev
npm run build
```
