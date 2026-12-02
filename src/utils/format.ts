import type { FolderKey, PlacementId } from '../types/archive';
import { PLACEMENT_OPTIONS } from '../constants/archive';

/**
 * Converts a ThePosterDB kebab-case poster filename into a clean display title.
 * e.g. "a-knight-of-the-seven-kingdoms.png" -> "A Knight Of The Seven Kingdoms"
 */
export function formatPosterTitle(filename: string): string {
  const stem = filename.replace(/\.[^/.]+$/, '');
  return stem
    .split(/[-_]+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

/**
 * Builds the relative image URL from folderKey + filename with build cache-busting.
 */
export function getPosterImageUrl(folderKey: FolderKey, filename: string): string {
  const version = typeof __BUILD_ID__ !== 'undefined' ? `?v=${__BUILD_ID__}` : '';
  return `./assets/posters/${folderKey}/${encodeURIComponent(filename)}${version}`;
}

export function getPlacementLabel(placement: PlacementId): string {
  return PLACEMENT_OPTIONS.find((opt) => opt.id === placement)?.label ?? 'Watchlist';
}
