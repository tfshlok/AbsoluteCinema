import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { FOLDER_KEYS } from './sync-posters.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const POSTERS_DIR = path.join(ROOT_DIR, 'assets', 'posters');

const IMAGE_EXTENSIONS = new Set(['.png', '.jpg', '.jpeg', '.webp', '.avif']);
const MAX_WIDTH = 460;
const WEBP_QUALITY = 84;

export async function optimizePosters() {
  let converted = 0;
  let resized = 0;
  let skipped = 0;
  let bytesBefore = 0;
  let bytesAfter = 0;

  for (const folder of FOLDER_KEYS) {
    const dirPath = path.join(POSTERS_DIR, folder);
    if (!fs.existsSync(dirPath)) continue;

    const entries = fs.readdirSync(dirPath, { withFileTypes: true });
    for (const entry of entries) {
      if (!entry.isFile()) continue;
      const ext = path.extname(entry.name).toLowerCase();
      if (!IMAGE_EXTENSIONS.has(ext)) continue;

      const srcPath = path.join(dirPath, entry.name);
      const stem = entry.name.slice(0, -ext.length);
      const destName = `${stem}.webp`;
      const destPath = path.join(dirPath, destName);
      const origSize = fs.statSync(srcPath).size;
      bytesBefore += origSize;

      // Fast-path skip if already an appropriately sized WebP
      if (ext === '.webp') {
        try {
          const meta = await sharp(srcPath).metadata();
          if (meta.width && meta.width <= MAX_WIDTH && origSize <= 180 * 1024) {
            bytesAfter += origSize;
            skipped += 1;
            continue;
          }
        } catch {
          // Re-encode if metadata check fails
        }
      }

      const tempPath = `${destPath}.tmp`;
      await sharp(srcPath)
        .rotate()
        .resize({ width: MAX_WIDTH, withoutEnlargement: true })
        .webp({ quality: WEBP_QUALITY, effort: 5 })
        .toFile(tempPath);

      const newSize = fs.statSync(tempPath).size;
      bytesAfter += newSize;

      fs.renameSync(tempPath, destPath);
      if (srcPath !== destPath && fs.existsSync(srcPath)) {
        fs.unlinkSync(srcPath);
        converted += 1;
      } else {
        resized += 1;
      }
    }
  }

  return { converted, resized, skipped, bytesBefore, bytesAfter };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const stats = await optimizePosters();
  const mbBefore = (stats.bytesBefore / (1024 * 1024)).toFixed(2);
  const mbAfter = (stats.bytesAfter / (1024 * 1024)).toFixed(2);
  console.log(
    `[optimize-posters] converted:${stats.converted} resized:${stats.resized} skipped:${stats.skipped} (${mbBefore} MB -> ${mbAfter} MB)`,
  );
}
