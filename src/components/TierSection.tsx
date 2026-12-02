import { useState, type DragEvent, type MouseEvent } from 'react';
import type { TierConfig } from '../constants/archive';
import type { FolderKey, PlacementId, PosterRecord } from '../types/archive';
import { PosterCard } from './PosterCard';

interface TierSectionProps {
  tier: TierConfig;
  folderKey: FolderKey;
  files: string[];
  isDraggingAny: boolean;
  getRecord: (folderKey: FolderKey, file: string) => PosterRecord;
  onContextMenu: (e: MouseEvent<HTMLElement>, folderKey: FolderKey, file: string) => void;
  onOpenSpotlight: (folderKey: FolderKey, file: string) => void;
  onDragStartItem: (folderKey: FolderKey, file: string) => void;
  onDragEndItem: () => void;
  onDropPoster: (target: PlacementId) => void;
}

export function TierSection({
  tier,
  folderKey,
  files,
  isDraggingAny,
  getRecord,
  onContextMenu,
  onOpenSpotlight,
  onDragStartItem,
  onDragEndItem,
  onDropPoster,
}: TierSectionProps) {
  const [isDragOver, setIsDragOver] = useState(false);

  const handleDragOver = (e: DragEvent<HTMLElement>) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (!isDragOver) setIsDragOver(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node)) {
      setIsDragOver(false);
    }
  };

  const handleDrop = (e: DragEvent<HTMLElement>) => {
    e.preventDefault();
    setIsDragOver(false);
    onDropPoster(tier.id);
  };

  return (
    <section
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`grid grid-cols-1 gap-6 rounded-2xl border p-5 transition-all duration-300 lg:grid-cols-[260px_1fr] lg:gap-10 lg:p-6 ${
        isDragOver
          ? tier.dropHighlight
          : isDraggingAny
            ? 'border-dashed border-white/[0.12] bg-white/[0.015]'
            : 'border-white/[0.04] bg-white/[0.012]'
      }`}
    >
      {/* Left Sticky Tier Header */}
      <div className="lg:sticky lg:top-24 lg:self-start">
        <div className="flex items-center gap-2">
          <span className={`h-2 w-2 rounded-full ${tier.dotColor}`} />
          <span className="font-mono-tech text-[10px] uppercase tracking-[0.22em] text-zinc-400">
            {tier.subtitle}
          </span>
        </div>

        <h2 className="font-display mt-2.5 text-3xl font-semibold leading-[0.95] tracking-tight text-white sm:text-4xl lg:text-[2.65rem]">
          {tier.title}
        </h2>

        <div className={`mt-4 h-px w-full bg-gradient-to-r ${tier.accentLine}`} />

        <div className="mt-3 flex items-center gap-2">
          <span
            className={`font-mono-tech inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${tier.badgeBg} ${tier.badgeText}`}
          >
            {files.length} {files.length === 1 ? 'title' : 'titles'}
          </span>
        </div>
      </div>

      {/* Right Poster Grid */}
      <div>
        {files.length > 0 ? (
          <div className="grid grid-cols-[repeat(auto-fill,minmax(108px,1fr))] gap-3.5 sm:grid-cols-[repeat(auto-fill,minmax(124px,1fr))]">
            {files.map((file) => (
              <PosterCard
                key={`${folderKey}/${file}`}
                folderKey={folderKey}
                file={file}
                record={getRecord(folderKey, file)}
                hoverBorderClass={tier.hoverBorder}
                hoverGlowClass={tier.hoverGlow}
                onContextMenu={onContextMenu}
                onOpenSpotlight={onOpenSpotlight}
                onDragStartItem={onDragStartItem}
                onDragEndItem={onDragEndItem}
              />
            ))}
          </div>
        ) : (
          <div
            className={`flex min-h-[120px] items-center justify-center rounded-xl border border-dashed px-4 text-center text-xs transition-colors ${
              isDragOver
                ? 'border-white/30 text-zinc-200'
                : 'border-white/[0.06] text-zinc-600'
            }`}
          >
            {isDragOver
              ? `Drop to rank as ${tier.title}`
              : `Right-click or drag posters here to place in ${tier.title}`}
          </div>
        )}
      </div>
    </section>
  );
}
