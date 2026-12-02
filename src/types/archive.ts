export type ToneId = 'mono' | 'amber' | 'crimson' | 'emerald' | 'cyan' | 'violet';

export type CategoryId =
  | 'movies'
  | 'animated'
  | 'shows'
  | 'anime'
  | 'animemovies'
  | 'manhwa';

export type RegionId = 'global' | 'indian';

export type FolderKey =
  | 'movies'
  | 'indianmovies'
  | 'animated'
  | 'shows'
  | 'indianshows'
  | 'anime'
  | 'animemovies'
  | 'manhwa';

export type TierId =
  | 'absolute-cinema'
  | 'peak-fiction'
  | 'watchable'
  | 'waste-of-time';

export type PlacementId = 'unwatched' | TierId;

export type PosterManifest = Record<FolderKey, string[]>;

export interface PosterRecord {
  status: 'unwatched' | 'watched';
  tier: TierId | null;
  note?: string;
  rating?: number;
  updatedAt?: number;
}

export type ArchiveStateMap = Record<string, PosterRecord>;

export interface ContextMenuState {
  isOpen: boolean;
  x: number;
  y: number;
  file: string;
  folderKey: FolderKey;
}

export interface ToastMessage {
  id: number;
  title: string;
  targetLabel: string;
  canUndo: boolean;
}
