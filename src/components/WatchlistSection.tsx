import { useState, type DragEvent, type MouseEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { FolderPlus, Layers } from 'lucide-react';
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
          animate={{ opacity: 1, height: 'auto', marginBottom: 64 }}
          exit={{ opacity: 0, height: 0, marginBottom: 0 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`overflow-hidden rounded-2xl border p-5 transition-colors duration-200 sm:p-6 ${
            isDragOver
              ? 'border-violet-400/60 bg-violet-500/[0.08] shadow-[0_0_40px_-10px_rgba(139,92,246,0.35)]'
              : isDraggingAny
                ? 'border-dashed border-white/15 bg-white/[0.02]'
                : 'border-white/[0.06] bg-white/[0.018]'
          }`}
        >
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <Layers className="h-4 w-4 text-violet-400" />
              <h2 className="font-heading text-sm font-semibold uppercase tracking-[0.18em] text-zinc-200">
                Watchlist Queue
              </h2>
              <span className="font-mono-tech rounded-full bg-white/[0.06] px-2.5 py-0.5 text-[11px] text-zinc-400">
                {files.length}
              </span>
            </div>
            <p className="text-xs text-zinc-500">
              Right-click, drag to a tier, or click any poster to rank
            </p>
          </div>

          {files.length > 0 ? (
            <div className="grid grid-cols-[repeat(auto-fill,minmax(108px,1fr))] gap-3.5 sm:grid-cols-[repeat(auto-fill,minmax(124px,1fr))]">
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
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-white/10 bg-black/25 px-6 py-10 text-center">
              <FolderPlus className="mb-3 h-7 w-7 text-violet-400/80" />
              <p className="font-heading text-sm font-medium text-zinc-200">
                No posters added in <code className="text-violet-300">assets/posters/{folderKey}/</code> yet
              </p>
              <p className="mt-1.5 max-w-md text-xs leading-relaxed text-zinc-500">
                Drop any poster from ThePosterDB using kebab-case naming (e.g.{' '}
                <code className="rounded bg-white/[0.06] px-1.5 py-0.5 text-zinc-300">
                  poster-title-here.png
                </code>
                {' '}) into that folder and it syncs automatically.
              </p>
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-white/[0.08] py-8 text-center text-xs text-zinc-500">
              {searchQuery
                ? `No unwatched posters matching "${searchQuery}".`
                : 'Every poster in this category has been ranked!'}
            </div>
          )}
        </motion.section>
      )}
    </AnimatePresence>
  );
}
