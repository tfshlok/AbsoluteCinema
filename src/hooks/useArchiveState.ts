import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import rawManifest from '../data/posters.json';
import {
  CATEGORIES,
  TIERS,
  TONE_OPTIONS,
  getCategoryTotalCount,
  resolveFolderKey,
} from '../constants/archive';
import type {
  ArchiveStateMap,
  CategoryId,
  ContextMenuState,
  FolderKey,
  PlacementId,
  PosterManifest,
  PosterRecord,
  RegionId,
  TierId,
  ToastMessage,
  ToneId,
} from '../types/archive';
import { formatPosterTitle, getPlacementLabel } from '../utils/format';
import {
  applyPosterPlacement,
  getPosterPlacement,
  getPosterRecord,
  loadArchiveState,
  loadUiPrefs,
  makeItemKey,
  saveArchiveState,
  saveUiPrefs,
  updatePosterMeta,
} from '../utils/storage';

const manifest = rawManifest as PosterManifest;

interface UndoEntry {
  folderKey: FolderKey;
  file: string;
  previousPlacement: PlacementId;
}

function getInitialCategory(): CategoryId {
  const prefs = loadUiPrefs();
  if (prefs.lastCategory && CATEGORIES.some((c) => c.id === prefs.lastCategory)) {
    return prefs.lastCategory as CategoryId;
  }
  const firstPopulated = CATEGORIES.find((c) => getCategoryTotalCount(manifest, c.id) > 0);
  return firstPopulated?.id ?? 'movies';
}

function getInitialRegion(): RegionId {
  const prefs = loadUiPrefs();
  return prefs.lastRegion === 'indian' ? 'indian' : 'global';
}

function getInitialTone(): ToneId {
  const prefs = loadUiPrefs();
  if (prefs.tone && TONE_OPTIONS.some((t) => t.id === prefs.tone)) {
    return prefs.tone;
  }
  return 'mono';
}

export function useArchiveState() {
  const [archiveState, setArchiveState] = useState<ArchiveStateMap>(() => loadArchiveState());
  const [tone, setTone] = useState<ToneId>(getInitialTone);
  const [currentCategory, setCurrentCategory] = useState<CategoryId>(getInitialCategory);
  const [currentRegion, setCurrentRegion] = useState<RegionId>(getInitialRegion);
  const [searchQuery, setSearchQuery] = useState('');
  const [manualWatchlistOverride, setManualWatchlistOverride] = useState<boolean | null>(() => {
    const prefs = loadUiPrefs();
    return typeof prefs.watchlistOpen === 'boolean' ? prefs.watchlistOpen : null;
  });

  const [contextMenu, setContextMenu] = useState<ContextMenuState>({
    isOpen: false,
    x: 0,
    y: 0,
    file: '',
    folderKey: 'shows',
  });

  const [spotlightItem, setSpotlightItem] = useState<{
    file: string;
    folderKey: FolderKey;
  } | null>(null);

  const [draggedItem, setDraggedItem] = useState<{
    file: string;
    folderKey: FolderKey;
  } | null>(null);

  const [toast, setToast] = useState<ToastMessage | null>(null);
  const undoStackRef = useRef<UndoEntry[]>([]);
  const toastTimerRef = useRef<number | null>(null);

  const activeFolderKey = useMemo(
    () => resolveFolderKey(currentCategory, currentRegion),
    [currentCategory, currentRegion],
  );

  const currentFiles = useMemo(() => manifest[activeFolderKey] ?? [], [activeFolderKey]);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredFiles = useMemo(() => {
    if (!normalizedQuery) return currentFiles;
    return currentFiles.filter((file) =>
      formatPosterTitle(file).toLowerCase().includes(normalizedQuery),
    );
  }, [currentFiles, normalizedQuery]);

  const groupedPosters = useMemo(() => {
    const unwatched: string[] = [];
    const byTier: Record<TierId, string[]> = {
      'absolute-cinema': [],
      'peak-fiction': [],
      watchable: [],
      'waste-of-time': [],
    };

    for (const file of filteredFiles) {
      const placement = getPosterPlacement(archiveState, activeFolderKey, file);
      if (placement === 'unwatched') {
        unwatched.push(file);
      } else {
        byTier[placement].push(file);
      }
    }

    return { unwatched, byTier };
  }, [archiveState, activeFolderKey, filteredFiles]);

  // Count ranked items across the entire active folder (ignoring search filter)
  const folderStats = useMemo(() => {
    let watchedCount = 0;
    let unwatchedCount = 0;
    for (const file of currentFiles) {
      const placement = getPosterPlacement(archiveState, activeFolderKey, file);
      if (placement === 'unwatched') unwatchedCount += 1;
      else watchedCount += 1;
    }
    return {
      total: currentFiles.length,
      watched: watchedCount,
      unwatched: unwatchedCount,
    };
  }, [archiveState, activeFolderKey, currentFiles]);

  // Auto-open watchlist when searching or when nothing is ranked yet in this folder.
  // Once opened, keep it open while the user is actively ranking posters until toggled.
  const watchlistVisible = useMemo(() => {
    if (normalizedQuery.length > 0 && groupedPosters.unwatched.length > 0) {
      return true;
    }
    if (manualWatchlistOverride !== null) {
      return manualWatchlistOverride;
    }
    return folderStats.watched === 0 && folderStats.unwatched > 0;
  }, [
    normalizedQuery,
    groupedPosters.unwatched.length,
    manualWatchlistOverride,
    folderStats.watched,
    folderStats.unwatched,
  ]);

  useEffect(() => {
    saveArchiveState(archiveState);
  }, [archiveState]);

  useEffect(() => {
    document.documentElement.setAttribute('data-tone', tone);
  }, [tone]);

  useEffect(() => {
    saveUiPrefs({
      lastCategory: currentCategory,
      lastRegion: currentRegion,
      watchlistOpen: manualWatchlistOverride ?? undefined,
      tone,
    });
  }, [currentCategory, currentRegion, manualWatchlistOverride, tone]);

  const showToast = useCallback((title: string, targetLabel: string, canUndo: boolean) => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({
      id: Date.now(),
      title,
      targetLabel,
      canUndo,
    });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 3800);
  }, []);

  const movePoster = useCallback(
    (folderKey: FolderKey, file: string, target: PlacementId, recordUndo = true) => {
      // Keep watchlist open if it was visible when the user started ranking
      if (manualWatchlistOverride === null && watchlistVisible) {
        setManualWatchlistOverride(true);
      }

      setArchiveState((prev) => {
        const previousPlacement = getPosterPlacement(prev, folderKey, file);
        if (previousPlacement === target) return prev;

        if (recordUndo) {
          undoStackRef.current.push({ folderKey, file, previousPlacement });
          if (undoStackRef.current.length > 30) {
            undoStackRef.current.shift();
          }
        }

        return applyPosterPlacement(prev, folderKey, file, target);
      });

      showToast(formatPosterTitle(file), getPlacementLabel(target), recordUndo);
    },
    [manualWatchlistOverride, watchlistVisible, showToast],
  );

  const undoLastMove = useCallback(() => {
    const entry = undoStackRef.current.pop();
    if (!entry) return;

    setArchiveState((prev) =>
      applyPosterPlacement(prev, entry.folderKey, entry.file, entry.previousPlacement),
    );
    showToast(
      formatPosterTitle(entry.file),
      `Restored to ${getPlacementLabel(entry.previousPlacement)}`,
      false,
    );
  }, [showToast]);

  const savePosterMeta = useCallback(
    (
      folderKey: FolderKey,
      file: string,
      patch: Pick<PosterRecord, 'note' | 'rating'>,
    ) => {
      setArchiveState((prev) => updatePosterMeta(prev, folderKey, file, patch));
    },
    [],
  );

  const selectCategory = useCallback((category: CategoryId) => {
    setCurrentCategory(category);
    setContextMenu((prev) => ({ ...prev, isOpen: false }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const selectRegion = useCallback((region: RegionId) => {
    setCurrentRegion(region);
    setContextMenu((prev) => ({ ...prev, isOpen: false }));
  }, []);

  const toggleWatchlist = useCallback(() => {
    setManualWatchlistOverride((prev) => {
      const current = prev !== null ? prev : folderStats.watched === 0 && folderStats.unwatched > 0;
      return !current;
    });
  }, [folderStats.watched, folderStats.unwatched]);

  const openContextMenu = useCallback(
    (clientX: number, clientY: number, folderKey: FolderKey, file: string) => {
      const menuWidth = 248;
      const menuHeight = 310;
      const padding = 14;

      const x =
        clientX + menuWidth > window.innerWidth
          ? Math.max(padding, window.innerWidth - menuWidth - padding)
          : clientX;
      const y =
        clientY + menuHeight > window.innerHeight
          ? Math.max(padding, window.innerHeight - menuHeight - padding)
          : clientY;

      setContextMenu({
        isOpen: true,
        x,
        y,
        file,
        folderKey,
      });
    },
    [],
  );

  const closeContextMenu = useCallback(() => {
    setContextMenu((prev) => (prev.isOpen ? { ...prev, isOpen: false } : prev));
  }, []);

  const pickRandomPoster = useCallback(() => {
    const pool =
      groupedPosters.unwatched.length > 0 ? groupedPosters.unwatched : filteredFiles;
    if (pool.length === 0) return;
    const chosen = pool[Math.floor(Math.random() * pool.length)];
    setSpotlightItem({ file: chosen, folderKey: activeFolderKey });
  }, [groupedPosters.unwatched, filteredFiles, activeFolderKey]);

  const exportBackup = useCallback(() => {
    const payload = {
      app: 'The Archive',
      version: 2,
      exportedAt: new Date().toISOString(),
      state: archiveState,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `the-archive-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Archive Backup', 'Exported JSON', false);
  }, [archiveState, showToast]);

  const importBackup = useCallback(
    (file: File) => {
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result || '{}'));
          const next = parsed?.state && typeof parsed.state === 'object' ? parsed.state : parsed;
          if (!next || typeof next !== 'object') return;
          setArchiveState(next as ArchiveStateMap);
          showToast('Archive Backup', 'Restored successfully', false);
        } catch {
          showToast('Import Failed', 'Invalid JSON file', false);
        }
      };
      reader.readAsText(file);
    },
    [showToast],
  );

  const resetAllRankings = useCallback(() => {
    setArchiveState({});
    undoStackRef.current = [];
    showToast('All Rankings', 'Reset to Watchlist', false);
  }, [showToast]);

  const getRecord = useCallback(
    (folderKey: FolderKey, file: string) => getPosterRecord(archiveState, folderKey, file),
    [archiveState],
  );

  const getPlacement = useCallback(
    (folderKey: FolderKey, file: string) => getPosterPlacement(archiveState, folderKey, file),
    [archiveState],
  );

  // Global keyboard shortcuts (Ctrl+Z for Undo, Escape to close overlays)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeContextMenu();
        setSpotlightItem(null);
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !spotlightItem) {
        const activeTag = document.activeElement?.tagName.toLowerCase();
        if (activeTag !== 'input' && activeTag !== 'textarea') {
          e.preventDefault();
          undoLastMove();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [closeContextMenu, spotlightItem, undoLastMove]);

  return {
    manifest,
    tiers: TIERS,
    tone,
    setTone,
    currentCategory,
    currentRegion,
    activeFolderKey,
    searchQuery,
    setSearchQuery,
    filteredFiles,
    groupedPosters,
    folderStats,
    watchlistVisible,
    contextMenu,
    spotlightItem,
    setSpotlightItem,
    draggedItem,
    setDraggedItem,
    toast,
    dismissToast: () => setToast(null),
    selectCategory,
    selectRegion,
    toggleWatchlist,
    openContextMenu,
    closeContextMenu,
    movePoster,
    undoLastMove,
    savePosterMeta,
    pickRandomPoster,
    exportBackup,
    importBackup,
    resetAllRankings,
    getRecord,
    getPlacement,
    makeItemKey,
  };
}
