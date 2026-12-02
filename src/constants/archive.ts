import type { CategoryId, FolderKey, PlacementId, RegionId, TierId, ToneId } from '../types/archive';

export interface ToneOption {
  id: ToneId;
  label: string;
  hex: string;
}

export const TONE_OPTIONS: ToneOption[] = [
  { id: 'mono', label: 'White', hex: '#f4f4f5' },
  { id: 'amber', label: 'Gold', hex: '#f59e0b' },
  { id: 'crimson', label: 'Crimson', hex: '#f43f5e' },
  { id: 'emerald', label: 'Emerald', hex: '#10b981' },
  { id: 'cyan', label: 'Cyan', hex: '#38bdf8' },
  { id: 'violet', label: 'Violet', hex: '#8b5cf6' },
];

export interface CategoryConfig {
  id: CategoryId;
  label: string;
  hasRegion: boolean;
}

export interface TierConfig {
  id: TierId;
  title: string;
  subtitle: string;
  shortcut: string;
  dotColor: string;
  hoverBorder: string;
  hoverGlow: string;
  accentLine: string;
  dropHighlight: string;
}

export const CATEGORIES: CategoryConfig[] = [
  { id: 'movies', label: 'Movies', hasRegion: true },
  { id: 'animated', label: 'Animated', hasRegion: false },
  { id: 'shows', label: 'Shows', hasRegion: true },
  { id: 'anime', label: 'Anime', hasRegion: false },
  { id: 'animemovies', label: 'Anime Movies', hasRegion: false },
  { id: 'manhwa', label: 'Manhwa', hasRegion: false },
];

export const REGIONS: { id: RegionId; label: string }[] = [
  { id: 'global', label: 'Global' },
  { id: 'indian', label: 'Indian' },
];

export const TIERS: TierConfig[] = [
  {
    id: 'absolute-cinema',
    title: 'Absolute Cinema',
    subtitle: 'S-Tier',
    shortcut: '2',
    dotColor: 'bg-amber-400',
    hoverBorder: 'hover:border-amber-400/50',
    hoverGlow: 'hover:shadow-[0_10px_28px_-8px_rgba(251,191,36,0.28)]',
    accentLine: 'from-amber-400/70 via-amber-400/20 to-transparent',
    dropHighlight: 'bg-amber-500/[0.04] ring-1 ring-amber-400/45',
  },
  {
    id: 'peak-fiction',
    title: 'Peak Fiction',
    subtitle: 'A-Tier',
    shortcut: '3',
    dotColor: 'bg-violet-400',
    hoverBorder: 'hover:border-violet-400/50',
    hoverGlow: 'hover:shadow-[0_10px_28px_-8px_rgba(139,92,246,0.3)]',
    accentLine: 'from-violet-400/70 via-violet-400/20 to-transparent',
    dropHighlight: 'bg-violet-500/[0.04] ring-1 ring-violet-400/45',
  },
  {
    id: 'watchable',
    title: 'Watchable',
    subtitle: 'B-Tier',
    shortcut: '4',
    dotColor: 'bg-sky-400',
    hoverBorder: 'hover:border-sky-400/50',
    hoverGlow: 'hover:shadow-[0_10px_28px_-8px_rgba(56,189,248,0.26)]',
    accentLine: 'from-sky-400/65 via-sky-400/20 to-transparent',
    dropHighlight: 'bg-sky-500/[0.04] ring-1 ring-sky-400/45',
  },
  {
    id: 'waste-of-time',
    title: 'Waste Of Time',
    subtitle: 'D-Tier',
    shortcut: '5',
    dotColor: 'bg-rose-400',
    hoverBorder: 'hover:border-rose-400/50',
    hoverGlow: 'hover:shadow-[0_10px_28px_-8px_rgba(244,63,94,0.26)]',
    accentLine: 'from-rose-400/65 via-rose-400/20 to-transparent',
    dropHighlight: 'bg-rose-500/[0.04] ring-1 ring-rose-400/45',
  },
];

export const PLACEMENT_OPTIONS: {
  id: PlacementId;
  label: string;
  shortcut: string;
  dotColor: string;
}[] = [
  { id: 'unwatched', label: 'Watchlist', shortcut: '1', dotColor: 'bg-zinc-400' },
  ...TIERS.map((tier) => ({
    id: tier.id,
    label: tier.title,
    shortcut: tier.shortcut,
    dotColor: tier.dotColor,
  })),
];

export function resolveFolderKey(category: CategoryId, region: RegionId): FolderKey {
  if (category === 'movies') {
    return region === 'indian' ? 'indianmovies' : 'movies';
  }
  if (category === 'shows') {
    return region === 'indian' ? 'indianshows' : 'shows';
  }
  return category;
}

export function getCategoryTotalCount(
  manifest: Record<FolderKey, string[]>,
  category: CategoryId,
): number {
  if (category === 'movies') {
    return (manifest.movies?.length ?? 0) + (manifest.indianmovies?.length ?? 0);
  }
  if (category === 'shows') {
    return (manifest.shows?.length ?? 0) + (manifest.indianshows?.length ?? 0);
  }
  return manifest[category]?.length ?? 0;
}
