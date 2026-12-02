import { useState, type DragEvent, type MouseEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { FolderKey, PlacementId, PosterRecord } from '../types/archive';
import { PosterCard } from './PosterCard';

interface WatchlistSectionProps {
  visible: boolean;
  folderKey: FolderKey;
  files: string[];
  totalFolderFiles: number;
  searchQuery: string;
  isDraggingAny: boolean;
  getRecord: (folderKey: FolderKey, file: string) => PosterRecord;
  onContextMenu: (e: MouseEvent<HTMLElement>, folderKey: FolderKey, file: string) => void;
  onOpenSpotlight: (folderKey: FolderKey, file: string) => void;
  onDragStartItem: (folderKey: FolderKey, file: string) => void;
  onDragEndItem: () => void;
  onDropPoster: (target: PlacementId) => void;
}

export function WatchlistSection({
  visible,
  folderKey,
  files,
  totalFolderFiles,
  searchQuery,
  isDraggingAny,
  getRecord,
  onContextMenu,
  onOpenSpotlight,
  onDragStartItem,
  onDragEndItem,
  onDropPoster,
}: WatchlistSectionProps) {
  const [isDragOver, setIsDragOver] = useState(false);

  const handleDragOver = (e: DragEvent<HTMLElement>) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (!isDragOver) setIsDragOver(true);
  };

  const handleDragLeave = () => setIsDragOver(false);

  const handleDrop = (e: DragEvent<HTMLElement>) => {
    e.preventDefault();
    setIsDragOver(false);
    onDropPoster('unwatched');
  };

  return (
    <AnimatePresence initial={false}>
      {visible && (
        <motion.section
          key="watchlist-drawer"
          initial={{ opacity: 0, height: 0, marginBottom: 0 }}
          animate={{ opacity: 1, height: 'auto', marginBottom: 56 }}
          exit={{ opacity: 0, height: 0, marginBottom: 0 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`overflow-hidden border-b border-white/[0.06] pb-12 transition-colors duration-200 ${
            isDragOver ? 'rounded-xl bg-white/[0.03] ring-1 ring-white/30 p-4' : ''
          }`}
        >
          {files.length > 0 ? (
            <div className="grid grid-cols-[repeat(auto-fill,minmax(108px,1fr))] gap-3.5 sm:grid-cols-[repeat(auto-fill,minmax(122px,1fr))]">
              {files.map((file) => (
                <PosterCard
                  key={`${folderKey}/${file}`}
                  folderKey={folderKey}
                  file={file}
                  record={getRecord(folderKey, file)}
                  onContextMenu={onContextMenu}
                  onOpenSpotlight={onOpenSpotlight}
                  onDragStartItem={onDragStartItem}
                  onDragEndItem={onDragEndItem}
                />
              ))}
            </div>
          ) : totalFolderFiles === 0 ? (
            <p className="py-6 text-xs text-zinc-500">
              No posters in <code className="text-zinc-300">assets/posters/{folderKey}/</code> yet.
            </p>
          ) : (
            <p className="py-6 text-xs text-zinc-500">
              {searchQuery
                ? `No unwatched posters matching "${searchQuery}".`
                : isDraggingAny
                  ? 'Drop here to move back to Watchlist.'
                  : 'All posters in this category are ranked.'}
            </p>
          )}
        </motion.section>
      )}
    </AnimatePresence>
  );
}
