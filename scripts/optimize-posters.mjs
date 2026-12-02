import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { FOLDER_KEYS } from './sync-posters.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const POSTERS_DIR = path.join(ROOT_DIR, 'assets', 'posters');

const IMAGE_EXTENSIONS = new Set(['.png', '.jpg', '.jpeg', '.webp', '.avif']);
const TARGET_WIDTH = 460;
const TARGET_HEIGHT = 690;
const WEBP_QUALITY = 84;

/**
 * Normalizes messy downloaded filenames into clean kebab-case slugs:
 * - Strips Reddit hash suffixes (-v0-56w5a0qraboc1)
 * - Strips bracketed/parenthetical tags like (2024), [1080p]
 * - Strips non-ASCII characters & punctuation
 * - Converts spaces/underscores to single hyphens
 */
export function normalizePosterSlug(stem) {
  let cleaned = stem
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/-v0-[a-z0-9]{5,}$/i, '')
    .replace(/\([^)]*\)|\[[^\]]*\]/g, ' ')
    .replace(/[^\x20-\x7E]/g, ' ')
    .toLowerCase()
    .replace(/['’`]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

  return cleaned || 'untitled-poster';
}

function resolveUniqueDestPath(dirPath, slug, currentSrcPath) {
  let candidate = path.join(dirPath, `${slug}.webp`);
  if (candidate === currentSrcPath || !fs.existsSync(candidate)) {
    return candidate;
  }
  let counter = 2;
  while (fs.existsSync(path.join(dirPath, `${slug}-${counter}.webp`))) {
    const alt = path.join(dirPath, `${slug}-${counter}.webp`);
    if (alt === currentSrcPath) return alt;
    counter += 1;
  }
  return path.join(dirPath, `${slug}-${counter}.webp`);
}

export async function optimizePosters() {
  let converted = 0;
  let renamed = 0;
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
      const rawStem = entry.name.slice(0, -ext.length);
      const cleanSlug = normalizePosterSlug(rawStem);
      const destPath = resolveUniqueDestPath(dirPath, cleanSlug, srcPath);

      const origSize = fs.statSync(srcPath).size;
      bytesBefore += origSize;

      const srcBuffer = fs.readFileSync(srcPath);
      let needsProcess = ext !== '.webp' || srcPath !== destPath;
      if (!needsProcess) {
        try {
          const meta = await sharp(srcBuffer).metadata();
          const w = meta.width || 0;
          const h = meta.height || 0;
          const ratio = h > 0 ? w / h : 0;
          const ratioMismatch = Math.abs(ratio - TARGET_WIDTH / TARGET_HEIGHT) > 0.03;
          if (w > TARGET_WIDTH || h > TARGET_HEIGHT + 10 || ratioMismatch || origSize > 180 * 1024) {
            needsProcess = true;
          }
        } catch {
          needsProcess = true;
        }
      }

      if (!needsProcess) {
        bytesAfter += origSize;
        skipped += 1;
        continue;
      }

      const tempPath = `${destPath}.tmp`;
      await sharp(srcBuffer)
        .rotate()
        .resize({
          width: TARGET_WIDTH,
          height: TARGET_HEIGHT,
          fit: 'cover',
          position: 'attention',
        })
        .webp({ quality: WEBP_QUALITY, effort: 5 })
        .toFile(tempPath);

      const newSize = fs.statSync(tempPath).size;
      bytesAfter += newSize;

      fs.renameSync(tempPath, destPath);
      if (srcPath !== destPath && fs.existsSync(srcPath)) {
        fs.unlinkSync(srcPath);
        if (rawStem !== cleanSlug) renamed += 1;
        converted += 1;
      } else {
        converted += 1;
      }
    }
  }

  return { converted, renamed, skipped, bytesBefore, bytesAfter };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const stats = await optimizePosters();
  const mbBefore = (stats.bytesBefore / (1024 * 1024)).toFixed(2);
  const mbAfter = (stats.bytesAfter / (1024 * 1024)).toFixed(2);
  console.log(
    `[optimize-posters] processed:${stats.converted} renamed:${stats.renamed} skipped:${stats.skipped} (${mbBefore} MB -> ${mbAfter} MB)`,
  );
}
