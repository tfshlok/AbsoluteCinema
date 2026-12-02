import type { CategoryId, FolderKey, PlacementId, RegionId, TierId } from '../types/archive';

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
  badgeBg: string;
  badgeText: string;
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
    subtitle: 'Masterpiece • S-Tier',
    shortcut: '2',
    dotColor: 'bg-amber-400',
    badgeBg: 'bg-amber-500/15 border-amber-400/30',
    badgeText: 'text-amber-300',
    hoverBorder: 'hover:border-amber-400/45',
    hoverGlow: 'hover:shadow-[0_12px_36px_-8px_rgba(251,191,36,0.28)]',
    accentLine: 'from-amber-400/70 via-violet-400/40 to-transparent',
    dropHighlight: 'border-amber-400/60 bg-amber-500/[0.06] shadow-[0_0_40px_-10px_rgba(251,191,36,0.25)]',
  },
  {
    id: 'peak-fiction',
    title: 'Peak Fiction',
    subtitle: 'Exceptional • A-Tier',
    shortcut: '3',
    dotColor: 'bg-violet-400',
    badgeBg: 'bg-violet-500/15 border-violet-400/30',
    badgeText: 'text-violet-300',
    hoverBorder: 'hover:border-violet-400/50',
    hoverGlow: 'hover:shadow-[0_12px_36px_-8px_rgba(139,92,246,0.32)]',
    accentLine: 'from-violet-400/70 via-fuchsia-400/35 to-transparent',
    dropHighlight: 'border-violet-400/60 bg-violet-500/[0.06] shadow-[0_0_40px_-10px_rgba(139,92,246,0.3)]',
  },
  {
    id: 'watchable',
    title: 'Watchable',
    subtitle: 'Solid Run • B-Tier',
    shortcut: '4',
    dotColor: 'bg-sky-400',
    badgeBg: 'bg-sky-500/15 border-sky-400/30',
    badgeText: 'text-sky-300',
    hoverBorder: 'hover:border-sky-400/45',
    hoverGlow: 'hover:shadow-[0_12px_36px_-8px_rgba(56,189,248,0.25)]',
    accentLine: 'from-sky-400/65 via-indigo-400/30 to-transparent',
    dropHighlight: 'border-sky-400/60 bg-sky-500/[0.06] shadow-[0_0_40px_-10px_rgba(56,189,248,0.25)]',
  },
  {
    id: 'waste-of-time',
    title: 'Waste Of Time',
    subtitle: 'Regrettable • D-Tier',
    shortcut: '5',
    dotColor: 'bg-rose-400',
    badgeBg: 'bg-rose-500/15 border-rose-400/30',
    badgeText: 'text-rose-300',
    hoverBorder: 'hover:border-rose-400/45',
    hoverGlow: 'hover:shadow-[0_12px_36px_-8px_rgba(244,63,94,0.25)]',
    accentLine: 'from-rose-400/65 via-red-500/25 to-transparent',
    dropHighlight: 'border-rose-400/60 bg-rose-500/[0.06] shadow-[0_0_40px_-10px_rgba(244,63,94,0.25)]',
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
