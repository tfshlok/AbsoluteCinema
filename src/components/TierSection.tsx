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
      className={`grid grid-cols-1 gap-6 py-4 transition-all duration-200 lg:grid-cols-[240px_1fr] lg:gap-12 ${
        isDragOver ? `rounded-xl px-4 ${tier.dropHighlight}` : ''
      }`}
    >
      {/* Left Sticky Tier Heading (open minimal editorial style, zero counts) */}
      <div className="lg:sticky lg:top-28 lg:self-start">
        <div className="flex items-center gap-2">
          <span className={`h-2 w-2 rounded-full ${tier.dotColor}`} />
          <span className="font-mono-tech text-[10px] uppercase tracking-[0.22em] text-zinc-500">
            {tier.subtitle}
          </span>
        </div>

        <h2 className="font-display mt-2 text-3xl font-semibold leading-[0.94] tracking-tight text-white sm:text-4xl">
          {tier.title}
        </h2>

        <div className={`mt-3.5 h-px w-full bg-gradient-to-r ${tier.accentLine}`} />
      </div>

      {/* Right Poster Grid (full showcase size, no container box) */}
      <div>
        {files.length > 0 ? (
          <div className="grid grid-cols-[repeat(auto-fill,minmax(120px,1fr))] gap-4 sm:grid-cols-[repeat(auto-fill,minmax(136px,1fr))]">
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
            className={`flex min-h-[88px] items-center text-xs transition-colors ${
              isDragOver
                ? 'text-zinc-200'
                : isDraggingAny
                  ? 'text-zinc-500'
                  : 'text-zinc-700'
            }`}
          >
            {isDragOver
              ? `Drop to move into ${tier.title}`
              : isDraggingAny
                ? `Drag here for ${tier.title}`
                : '—'}
          </div>
        )}
      </div>
    </section>
  );
}
