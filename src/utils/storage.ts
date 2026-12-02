import type {
  ArchiveStateMap,
  FolderKey,
  PlacementId,
  PosterRecord,
  TierId,
  ToneId,
} from '../types/archive';

const STORAGE_KEY = 'absoluteCinemaState';
const UI_PREFS_KEY = 'theArchivePrefs';

export interface UiPreferences {
  lastCategory?: string;
  lastRegion?: string;
  watchlistOpen?: boolean;
  tone?: ToneId;
}

export function makeItemKey(folderKey: FolderKey, filename: string): string {
  return `${folderKey}/${filename}`;
}

function stripExt(name: string): string {
  return name.replace(/\.[^/.]+$/, '');
}

export function loadArchiveState(): ArchiveStateMap {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as ArchiveStateMap) : {};
  } catch {
    return {};
  }
}

export function saveArchiveState(state: ArchiveStateMap): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota errors cleanly
  }
}

/**
 * Reads a poster's record cleanly across:
 * 1) Current namespaced key (`shows/breaking-bad.webp`)
 * 2) Prior extension keys in same folder (`shows/breaking-bad.png`)
 * 3) Legacy v1 un-namespaced filename keys (`breaking-bad.png`)
 */
export function getPosterRecord(
  state: ArchiveStateMap,
  folderKey: FolderKey,
  filename: string,
): PosterRecord {
  const exact = state[makeItemKey(folderKey, filename)];
  if (exact) return exact;

  const stem = stripExt(filename);
  const folderPrefix = `${folderKey}/${stem}.`;
  for (const key of Object.keys(state)) {
    if (key.startsWith(folderPrefix)) {
      return state[key];
    }
  }

  for (const key of Object.keys(state)) {
    if (!key.includes('/') && stripExt(key) === stem) {
      const legacy = state[key];
      if (legacy && (legacy.status === 'watched' || legacy.status === 'unwatched')) {
        return legacy;
      }
    }
  }

  return { status: 'unwatched', tier: null };
}

export function getPosterPlacement(
  state: ArchiveStateMap,
  folderKey: FolderKey,
  filename: string,
): PlacementId {
  const record = getPosterRecord(state, folderKey, filename);
  if (record.status === 'watched' && record.tier) {
    return record.tier;
  }
  return 'unwatched';
}

export function applyPosterPlacement(
  state: ArchiveStateMap,
  folderKey: FolderKey,
  filename: string,
  target: PlacementId,
): ArchiveStateMap {
  const itemKey = makeItemKey(folderKey, filename);
  const existing = getPosterRecord(state, folderKey, filename);

  const nextRecord: PosterRecord =
    target === 'unwatched'
      ? {
          ...existing,
          status: 'unwatched',
          tier: null,
          updatedAt: Date.now(),
        }
      : {
          ...existing,
          status: 'watched',
          tier: target as TierId,
          updatedAt: Date.now(),
        };

  const nextState: ArchiveStateMap = {
    ...state,
    [itemKey]: nextRecord,
  };

  const stem = stripExt(filename);
  for (const key of Object.keys(nextState)) {
    if (key !== itemKey && (key.startsWith(`${folderKey}/${stem}.`) || (!key.includes('/') && stripExt(key) === stem))) {
      delete nextState[key];
    }
  }

  return nextState;
}

export function updatePosterMeta(
  state: ArchiveStateMap,
  folderKey: FolderKey,
  filename: string,
  patch: Pick<PosterRecord, 'note' | 'rating'>,
): ArchiveStateMap {
  const itemKey = makeItemKey(folderKey, filename);
  const existing = getPosterRecord(state, folderKey, filename);

  const nextState: ArchiveStateMap = {
    ...state,
    [itemKey]: {
      ...existing,
      ...patch,
      updatedAt: Date.now(),
    },
  };

  if (filename in nextState) {
    delete nextState[filename];
  }

  return nextState;
}

export function loadUiPrefs(): UiPreferences {
  try {
    const raw = localStorage.getItem(UI_PREFS_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as UiPreferences;
  } catch {
    return {};
  }
}

export function saveUiPrefs(prefs: UiPreferences): void {
  try {
    localStorage.setItem(UI_PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage errors
  }
}
