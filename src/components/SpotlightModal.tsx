import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Star, X } from 'lucide-react';
import { PLACEMENT_OPTIONS } from '../constants/archive';
import type { FolderKey, PlacementId, PosterRecord } from '../types/archive';
import { formatPosterTitle, getPosterImageUrl } from '../utils/format';

interface SpotlightModalProps {
  item: { file: string; folderKey: FolderKey } | null;
  allFiles: string[];
  record: PosterRecord | null;
  currentPlacement: PlacementId;
  onClose: () => void;
  onNavigate: (file: string) => void;
  onMove: (folderKey: FolderKey, file: string, target: PlacementId) => void;
  onSaveMeta: (
    folderKey: FolderKey,
    file: string,
    patch: Pick<PosterRecord, 'note' | 'rating'>,
  ) => void;
}

export function SpotlightModal({
  item,
  allFiles,
  record,
  currentPlacement,
  onClose,
  onNavigate,
  onMove,
  onSaveMeta,
}: SpotlightModalProps) {
  const [noteDraft, setNoteDraft] = useState('');

  useEffect(() => {
    setNoteDraft(record?.note ?? '');
  }, [item?.file, record?.note]);

  const currentIndex = item ? allFiles.indexOf(item.file) : -1;
  const hasPrev = currentIndex > 0;
  const hasNext = currentIndex >= 0 && currentIndex < allFiles.length - 1;

  useEffect(() => {
    if (!item) return;

    const handleKey = (e: KeyboardEvent) => {
      const activeTag = document.activeElement?.tagName.toLowerCase();
      if (activeTag === 'textarea' || activeTag === 'input') return;

      if (e.key === 'ArrowLeft' && hasPrev) {
        onNavigate(allFiles[currentIndex - 1]);
      } else if (e.key === 'ArrowRight' && hasNext) {
        onNavigate(allFiles[currentIndex + 1]);
      } else {
        const matched = PLACEMENT_OPTIONS.find((opt) => opt.shortcut === e.key);
        if (matched) {
          onMove(item.folderKey, item.file, matched.id);
        }
      }
    };

    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [item, allFiles, currentIndex, hasPrev, hasNext, onNavigate, onMove]);

  return (
    <AnimatePresence>
      {item && record && (
        <motion.div
          key="spotlight-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md sm:p-6"
        >
          <motion.div
            key={`${item.folderKey}/${item.file}`}
            role="dialog"
            aria-modal="true"
            aria-label={formatPosterTitle(item.file)}
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative grid w-full max-w-3xl grid-cols-1 overflow-hidden rounded-3xl border border-white/12 bg-[#0a0a0c] shadow-[0_32px_90px_-16px_rgba(0,0,0,0.95)] md:grid-cols-[280px_1fr]"
          >
            <button
              type="button"
              onClick={onClose}
              className="absolute right-4 top-4 z-20 flex h-8 w-8 items-center justify-center rounded-full border border-white/12 bg-black/60 text-zinc-300 transition hover:border-white/30 hover:text-white cursor-pointer"
              aria-label="Close"
            >
              <X className="h-4 w-4" />
            </button>

            {/* Left: Poster artwork */}
            <div className="flex items-center justify-center bg-black/40 p-6 md:p-7">
              <div className="aspect-[2/3] w-48 overflow-hidden rounded-2xl border border-white/12 shadow-2xl md:w-full">
                <img
                  src={getPosterImageUrl(item.folderKey, item.file)}
                  alt={formatPosterTitle(item.file)}
                  className="h-full w-full object-cover"
                />
              </div>
            </div>

            {/* Right: Info, Tier Picker, Score & Note */}
            <div className="flex flex-col justify-between p-6 md:p-7">
              <div>
                <span className="font-mono-tech inline-block rounded-full border border-white/10 px-2.5 py-0.5 text-[10px] uppercase tracking-[0.18em] text-zinc-400">
                  {item.folderKey}
                </span>

                <h2 className="font-display mt-3 pr-8 text-2xl font-bold leading-tight text-white sm:text-3xl">
                  {formatPosterTitle(item.file)}
                </h2>

                {/* Tier Selection Pills */}
                <div className="mt-6">
                  <div className="font-mono-tech mb-2.5 text-[10px] uppercase tracking-[0.2em] text-zinc-500">
                    Tier Placement
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {PLACEMENT_OPTIONS.map((option) => {
                      const active = currentPlacement === option.id;
                      return (
                        <button
                          key={option.id}
                          type="button"
                          onClick={() => onMove(item.folderKey, item.file, option.id)}
                          className={`flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-medium transition cursor-pointer ${
                            active
                              ? 'border-white/50 bg-white/[0.12] text-white'
                              : 'border-white/10 bg-transparent text-zinc-400 hover:border-white/25 hover:text-white'
                          }`}
                        >
                          <span className={`h-2 w-2 rounded-full ${option.dotColor}`} />
                          <span>{option.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Personal 1–10 Score */}
                <div className="mt-6">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-zinc-500">
                      Rating
                    </span>
                    {record.rating ? (
                      <button
                        type="button"
                        onClick={() =>
                          onSaveMeta(item.folderKey, item.file, {
                            note: noteDraft,
                            rating: undefined,
                          })
                        }
                        className="text-[11px] text-zinc-500 hover:text-zinc-300 cursor-pointer"
                      >
                        Clear
                      </button>
                    ) : null}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => {
                      const active = record.rating === num;
                      return (
                        <button
                          key={num}
                          type="button"
                          onClick={() =>
                            onSaveMeta(item.folderKey, item.file, {
                              note: noteDraft,
                              rating: num,
                            })
                          }
                          className={`flex h-8 w-8 items-center justify-center rounded-lg border text-xs font-semibold transition cursor-pointer ${
                            active
                              ? 'border-amber-400/60 bg-amber-400/15 text-amber-200'
                              : 'border-white/[0.08] bg-transparent text-zinc-400 hover:border-white/25 hover:text-white'
                          }`}
                        >
                          {num === 10 ? (
                            <span className="flex items-center gap-0.5">
                              <Star className="h-2.5 w-2.5 fill-amber-300 text-amber-300" />
                              10
                            </span>
                          ) : (
                            num
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Quick Note */}
                <div className="mt-5">
                  <label className="font-mono-tech mb-1.5 block text-[10px] uppercase tracking-[0.2em] text-zinc-500">
                    Note
                  </label>
                  <textarea
                    rows={2}
                    value={noteDraft}
                    onChange={(e) => setNoteDraft(e.target.value)}
                    onBlur={() =>
                      onSaveMeta(item.folderKey, item.file, {
                        note: noteDraft.trim() || undefined,
                        rating: record.rating,
                      })
                    }
                    placeholder="Thoughts, favorite arc, rewatch note..."
                    className="w-full resize-none rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-xs text-zinc-200 placeholder:text-zinc-600 focus:border-white/30 focus:outline-none"
                  />
                </div>
              </div>

              {/* Prev / Next Footer (no counts) */}
              <div className="mt-6 flex items-center justify-between border-t border-white/[0.06] pt-4">
                <button
                  type="button"
                  disabled={!hasPrev}
                  onClick={() => hasPrev && onNavigate(allFiles[currentIndex - 1])}
                  className="flex items-center gap-1.5 rounded-full border border-white/10 px-3 py-1.5 text-xs text-zinc-300 transition hover:border-white/30 disabled:cursor-not-allowed disabled:opacity-30 cursor-pointer"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  <span>Prev</span>
                </button>
                <button
                  type="button"
                  disabled={!hasNext}
                  onClick={() => hasNext && onNavigate(allFiles[currentIndex + 1])}
                  className="flex items-center gap-1.5 rounded-full border border-white/10 px-3 py-1.5 text-xs text-zinc-300 transition hover:border-white/30 disabled:cursor-not-allowed disabled:opacity-30 cursor-pointer"
                >
                  <span>Next</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
