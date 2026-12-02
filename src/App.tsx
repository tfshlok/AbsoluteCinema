import { useEffect, useState, type MouseEvent } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { ArrowUp } from 'lucide-react';
import { AmbientBackground } from './components/AmbientBackground';
import { ContextMenu } from './components/ContextMenu';
import { ControlsBar } from './components/ControlsBar';
import { Header } from './components/Header';
import { TierSection } from './components/TierSection';
import { ToastBanner } from './components/ToastBanner';
import { WatchlistSection } from './components/WatchlistSection';
import { useArchiveState } from './hooks/useArchiveState';
import type { FolderKey, PlacementId } from './types/archive';

export function App() {
  const {
    tiers,
    tone,
    setTone,
    currentCategory,
    currentRegion,
    currentAnimatedSub,
    currentAnimeSub,
    activeFolderKey,
    searchQuery,
    setSearchQuery,
    groupedPosters,
    folderStats,
    watchlistVisible,
    contextMenu,
    draggedItem,
    setDraggedItem,
    toast,
    dismissToast,
    selectCategory,
    selectRegion,
    selectAnimatedSub,
    selectAnimeSub,
    toggleWatchlist,
    openContextMenu,
    closeContextMenu,
    movePoster,
    undoLastMove,
    exportBackup,
    importBackup,
    resetAllRankings,
    getPlacement,
  } = useArchiveState();

  const [showScrollTop, setShowScrollTop] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const total = doc.scrollHeight - window.innerHeight;
      setScrollProgress(total > 0 ? window.scrollY / total : 0);
      setShowScrollTop(window.scrollY > 420);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleOpenContextMenu = (
    e: MouseEvent<HTMLElement>,
    folderKey: FolderKey,
    file: string,
  ) => {
    openContextMenu(e.clientX, e.clientY, folderKey, file);
  };

  const handleDropOnTarget = (target: PlacementId) => {
    if (!draggedItem) return;
    movePoster(draggedItem.folderKey, draggedItem.file, target);
    setDraggedItem(null);
  };

  const contextCurrentPlacement = contextMenu.isOpen
    ? getPlacement(contextMenu.folderKey, contextMenu.file)
    : 'unwatched';

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen text-[#f4f4f5]">
        <AmbientBackground tone={tone} />

        <Header
          tone={tone}
          onChangeTone={setTone}
          scrollProgress={scrollProgress}
          currentCategory={currentCategory}
          onSelectCategory={selectCategory}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onExport={exportBackup}
          onImport={importBackup}
          onResetAll={resetAllRankings}
        />

        <main className="mx-auto w-[min(94%,1600px)] pb-28 pt-8">
          <ControlsBar
            currentCategory={currentCategory}
            currentRegion={currentRegion}
            currentAnimatedSub={currentAnimatedSub}
            currentAnimeSub={currentAnimeSub}
            onSelectRegion={selectRegion}
            onSelectAnimatedSub={selectAnimatedSub}
            onSelectAnimeSub={selectAnimeSub}
            watchlistVisible={watchlistVisible}
            onToggleWatchlist={toggleWatchlist}
          />

          <motion.div
            key={activeFolderKey}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
          >
            <WatchlistSection
              visible={watchlistVisible}
              folderKey={activeFolderKey}
              files={groupedPosters.unwatched}
              totalFolderFiles={folderStats.total}
              searchQuery={searchQuery}
              isDraggingAny={Boolean(draggedItem)}
              onContextMenu={handleOpenContextMenu}
              onDragStartItem={(folderKey, file) => setDraggedItem({ folderKey, file })}
              onDragEndItem={() => setDraggedItem(null)}
              onDropPoster={handleDropOnTarget}
            />

            <div className="flex flex-col gap-10">
              {tiers.map((tier) => (
                <TierSection
                  key={tier.id}
                  tier={tier}
                  folderKey={activeFolderKey}
                  files={groupedPosters.byTier[tier.id]}
                  isDraggingAny={Boolean(draggedItem)}
                  onContextMenu={handleOpenContextMenu}
                  onDragStartItem={(folderKey, file) => setDraggedItem({ folderKey, file })}
                  onDragEndItem={() => setDraggedItem(null)}
                  onDropPoster={handleDropOnTarget}
                />
              ))}
            </div>
          </motion.div>
        </main>

        <ContextMenu
          menu={contextMenu}
          currentPlacement={contextCurrentPlacement}
          onSelectPlacement={(target) => {
            if (contextMenu.file) {
              movePoster(contextMenu.folderKey, contextMenu.file, target);
            }
          }}
          onClose={closeContextMenu}
        />

        <ToastBanner
          toast={toast}
          onUndo={undoLastMove}
          onDismiss={dismissToast}
        />

        <AnimatePresence>
          {showScrollTop && (
            <motion.button
              type="button"
              initial={{ opacity: 0, scale: 0.85, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.85, y: 10 }}
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              aria-label="Scroll to top"
              className="fixed bottom-5 left-5 z-40 flex h-10 w-10 items-center justify-center rounded-full border border-white/12 bg-[#0b0b0d] text-zinc-300 shadow-xl transition hover:border-white/35 hover:text-white cursor-pointer"
            >
              <ArrowUp className="h-4 w-4" />
            </motion.button>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}

export default App;
