import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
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
  const cleaned = stem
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

/**
 * Detects a symmetric 4-sided bright white border frame (common on some poster sets).
 * Returns crop insets { left, top, width, height } or null if no uniform white frame exists.
 */
async function detectWhiteFrameCrop(sharp, inputBuffer) {
  const { data, info } = await sharp(inputBuffer)
    .rotate()
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const { width, height, channels } = info;
  if (width < 60 || height < 60) return null;

  const isWhitePx = (x, y) => {
    const i = (y * width + x) * channels;
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    return r > 195 && g > 195 && b > 195 && Math.max(r, g, b) - Math.min(r, g, b) < 35;
  };

  const isWhiteRow = (y) => {
    let count = 0;
    for (let s = 1; s < 20; s++) {
      if (isWhitePx(Math.floor((width * s) / 20), y)) count++;
    }
    return count >= 17;
  };

  const isWhiteCol = (x) => {
    let count = 0;
    for (let s = 1; s < 20; s++) {
      if (isWhitePx(x, Math.floor((height * s) / 20))) count++;
    }
    return count >= 17;
  };

  const maxH = Math.floor(height * 0.08);
  const maxW = Math.floor(width * 0.08);
  let top = 0;
  let bottom = 0;
  let left = 0;
  let right = 0;

  while (top < maxH && isWhiteRow(top)) top++;
  while (bottom < maxH && isWhiteRow(height - 1 - bottom)) bottom++;
  while (left < maxW && isWhiteCol(left)) left++;
  while (right < maxW && isWhiteCol(width - 1 - right)) right++;

  if (top < 4 || bottom < 4 || left < 4 || right < 4) return null;

  // Guard against asymmetric white-background studio posters (keep only uniform frames)
  const spread = Math.max(top, bottom, left, right) - Math.min(top, bottom, left, right);
  const maxAllowedSpread = Math.max(5, Math.round(width * 0.02));
  if (spread > maxAllowedSpread) return null;

  // Shave 2px deeper to eliminate anti-aliased grey fringe
  const shave = 2;
  const cropLeft = Math.min(left + shave, Math.floor(width * 0.1));
  const cropTop = Math.min(top + shave, Math.floor(height * 0.1));
  const cropRight = Math.min(right + shave, Math.floor(width * 0.1));
  const cropBottom = Math.min(bottom + shave, Math.floor(height * 0.1));

  const cropWidth = width - cropLeft - cropRight;
  const cropHeight = height - cropTop - cropBottom;
  if (cropWidth < 40 || cropHeight < 40) return null;

  return { left: cropLeft, top: cropTop, width: cropWidth, height: cropHeight };
}

export async function optimizePosters() {
  let sharp;
  try {
    ({ default: sharp } = await import('sharp'));
  } catch {
    console.warn('[optimize-posters] sharp unavailable, skipping image optimization');
    return { converted: 0, deduplicated: 0, trimmed: 0, skipped: 0, bytesBefore: 0, bytesAfter: 0 };
  }

  let converted = 0;
  let deduplicated = 0;
  let trimmed = 0;
  let skipped = 0;
  let bytesBefore = 0;
  let bytesAfter = 0;

  for (const folder of FOLDER_KEYS) {
    const dirPath = path.join(POSTERS_DIR, folder);
    if (!fs.existsSync(dirPath)) continue;

    // Sort so already-normalized .webp files are processed first and kept when duplicates occur
    const entries = fs
      .readdirSync(dirPath, { withFileTypes: true })
      .filter((entry) => entry.isFile() && IMAGE_EXTENSIONS.has(path.extname(entry.name).toLowerCase()))
      .sort((a, b) => {
        const aIsWebp = path.extname(a.name).toLowerCase() === '.webp' ? 0 : 1;
        const bIsWebp = path.extname(b.name).toLowerCase() === '.webp' ? 0 : 1;
        if (aIsWebp !== bIsWebp) return aIsWebp - bIsWebp;
        return a.name.localeCompare(b.name);
      });

    const seenSlugs = new Set();
    const seenHashes = new Set();

    for (const entry of entries) {
      const ext = path.extname(entry.name).toLowerCase();
      const srcPath = path.join(dirPath, entry.name);
      const rawStem = entry.name.slice(0, -ext.length);
      const cleanSlug = normalizePosterSlug(rawStem);
      const destPath = path.join(dirPath, `${cleanSlug}.webp`);

      const srcBuffer = fs.readFileSync(srcPath);
      const origSize = srcBuffer.length;
      const contentHash = crypto.createHash('sha256').update(srcBuffer).digest('hex');

      // Deduplicate: keep only one copy if same slug or identical image bytes already seen in folder
      if (seenSlugs.has(cleanSlug) || seenHashes.has(contentHash)) {
        fs.unlinkSync(srcPath);
        deduplicated += 1;
        continue;
      }

      // Also if destPath already exists from an earlier run and isn't srcPath, remove duplicate srcPath
      if (srcPath !== destPath && fs.existsSync(destPath)) {
        fs.unlinkSync(srcPath);
        seenSlugs.add(cleanSlug);
        deduplicated += 1;
        continue;
      }

      seenSlugs.add(cleanSlug);
      seenHashes.add(contentHash);
      bytesBefore += origSize;

      const whiteFrameCrop = await detectWhiteFrameCrop(sharp, srcBuffer);
      let needsProcess = ext !== '.webp' || srcPath !== destPath || whiteFrameCrop !== null;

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

      let pipeline = sharp(srcBuffer).rotate();
      if (whiteFrameCrop) {
        pipeline = pipeline.extract(whiteFrameCrop);
        trimmed += 1;
      }

      const tempPath = `${destPath}.tmp`;
      await pipeline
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
      }
      converted += 1;
    }
  }

  return { converted, deduplicated, trimmed, skipped, bytesBefore, bytesAfter };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const stats = await optimizePosters();
  const mbBefore = (stats.bytesBefore / (1024 * 1024)).toFixed(2);
  const mbAfter = (stats.bytesAfter / (1024 * 1024)).toFixed(2);
  console.log(
    `[optimize-posters] processed:${stats.converted} trimmedBorders:${stats.trimmed} deduplicated:${stats.deduplicated} skipped:${stats.skipped} (${mbBefore} MB -> ${mbAfter} MB)`,
  );
}
