import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const POSTERS_DIR = path.join(ROOT_DIR, 'assets', 'posters');
const OUTPUT_PATH = path.join(ROOT_DIR, 'src', 'data', 'posters.json');

export const FOLDER_KEYS = [
  'movies',
  'indianmovies',
  'animatedmovies',
  'animatedseries',
  'shows',
  'indianshows',
  'anime',
  'animemovies',
  'manhwa',
  'games',
];

const IMAGE_EXTENSIONS = new Set(['.png', '.jpg', '.jpeg', '.webp', '.avif']);

export function scanPosters() {
  const manifest = {};

  for (const folder of FOLDER_KEYS) {
    const dirPath = path.join(POSTERS_DIR, folder);
    if (!fs.existsSync(dirPath)) {
      fs.mkdirSync(dirPath, { recursive: true });
      manifest[folder] = [];
      continue;
    }

    const entries = fs.readdirSync(dirPath, { withFileTypes: true });
    manifest[folder] = entries
      .filter((entry) => entry.isFile() && IMAGE_EXTENSIONS.has(path.extname(entry.name).toLowerCase()))
      .map((entry) => entry.name)
      .sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' }));
  }

  return manifest;
}

export function writeManifest() {
  const manifest = scanPosters();
  fs.mkdirSync(path.dirname(OUTPUT_PATH), { recursive: true });
  const serialized = JSON.stringify(manifest, null, 2) + '\n';

  if (fs.existsSync(OUTPUT_PATH) && fs.readFileSync(OUTPUT_PATH, 'utf8') === serialized) {
    return { manifest, changed: false };
  }

  fs.writeFileSync(OUTPUT_PATH, serialized, 'utf8');
  return { manifest, changed: true };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { manifest } = writeManifest();
  const counts = Object.entries(manifest)
    .map(([k, v]) => `${k}:${v.length}`)
    .join(' ');
  console.log(`[sync-posters] Updated src/data/posters.json (${counts})`);
}
