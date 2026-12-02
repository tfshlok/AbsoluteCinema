import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { writeManifest } from './scripts/sync-posters.mjs';
import { optimizePosters } from './scripts/optimize-posters.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ASSETS_DIR = path.resolve(__dirname, 'assets');
const POSTERS_DIR = path.join(ASSETS_DIR, 'posters');
const DIST_ASSETS_DIR = path.resolve(__dirname, 'dist', 'assets');

const MIME_TYPES: Record<string, string> = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
};

function theArchiveAssetsPlugin(): Plugin {
  return {
    name: 'the-archive-assets',
    buildStart() {
      writeManifest();
    },
    configureServer(server) {
      writeManifest();

      let timer: NodeJS.Timeout | null = null;
      let isSyncing = false;

      // Watch assets/posters so dropping any raw poster auto-normalizes, optimizes & triggers HMR
      server.watcher.add(POSTERS_DIR);
      const handlePosterFsEvent = (filePath: string) => {
        if (!filePath.startsWith(POSTERS_DIR) || filePath.endsWith('.tmp') || isSyncing) return;
        if (timer) clearTimeout(timer);
        timer = setTimeout(async () => {
          isSyncing = true;
          try {
            await optimizePosters();
            const { changed } = writeManifest();
            if (changed) {
              server.config.logger.info('[the-archive] Poster normalized & manifest synced');
            }
          } finally {
            isSyncing = false;
          }
        }, 250);
      };

      server.watcher.on('add', handlePosterFsEvent);
      server.watcher.on('unlink', handlePosterFsEvent);

      // Serve /assets/* directly from root assets/ in dev mode
      server.middlewares.use('/assets', (req, res, next) => {
        const cleanUrl = (req.url || '/').split('?')[0];
        const decoded = decodeURIComponent(cleanUrl);
        const safeRel = path.normalize(decoded).replace(/^([/\\])+/, '');
        const target = path.resolve(ASSETS_DIR, safeRel);

        if (!target.startsWith(ASSETS_DIR) || !fs.existsSync(target) || fs.statSync(target).isDirectory()) {
          return next();
        }

        const ext = path.extname(target).toLowerCase();
        res.setHeader('Content-Type', MIME_TYPES[ext] || 'application/octet-stream');
        res.setHeader('Cache-Control', 'no-store');
        fs.createReadStream(target).pipe(res);
      });
    },
    closeBundle() {
      if (fs.existsSync(ASSETS_DIR)) {
        fs.mkdirSync(DIST_ASSETS_DIR, { recursive: true });
        fs.cpSync(ASSETS_DIR, DIST_ASSETS_DIR, { recursive: true });
      }
    },
  };
}

export default defineConfig({
  base: './',
  define: {
    __BUILD_ID__: JSON.stringify(Date.now().toString(36)),
  },
  plugins: [react(), tailwindcss(), theArchiveAssetsPlugin()],
});
