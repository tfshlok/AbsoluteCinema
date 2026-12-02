import { useState, type DragEvent, type MouseEvent } from 'react';
import { MoreHorizontal, Star } from 'lucide-react';
import type { FolderKey, PosterRecord } from '../types/archive';
import { formatPosterTitle, getPosterImageUrl } from '../utils/format';

interface PosterCardProps {
  folderKey: FolderKey;
  file: string;
  record: PosterRecord;
  compact?: boolean;
  hoverBorderClass?: string;
  hoverGlowClass?: string;
  onContextMenu: (e: MouseEvent<HTMLElement>, folderKey: FolderKey, file: string) => void;
  onOpenSpotlight: (folderKey: FolderKey, file: string) => void;
  onDragStartItem: (folderKey: FolderKey, file: string) => void;
  onDragEndItem: () => void;
}

export function PosterCard({
  folderKey,
  file,
  record,
  compact = false,
  hoverBorderClass,
  hoverGlowClass,
  onContextMenu,
  onOpenSpotlight,
  onDragStartItem,
  onDragEndItem,
}: PosterCardProps) {
  const [loaded, setLoaded] = useState(false);
  const [errored, setErrored] = useState(false);
  const title = formatPosterTitle(file);
  const src = getPosterImageUrl(folderKey, file);

  const handleDragStart = (e: DragEvent<HTMLDivElement>) => {
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', `${folderKey}/${file}`);
    onDragStartItem(folderKey, file);
  };

  const tierHoverClasses =
    hoverBorderClass && hoverGlowClass
      ? `${hoverBorderClass} ${hoverGlowClass}`
      : 'card-accent-hover';

  return (
    <div
      draggable
      onDragStart={handleDragStart}
      onDragEnd={onDragEndItem}
      onClick={() => onOpenSpotlight(folderKey, file)}
      onContextMenu={(e) => {
        e.preventDefault();
        onContextMenu(e, folderKey, file);
      }}
      className={`group relative aspect-[2/3] w-full cursor-pointer overflow-hidden border border-white/[0.07] bg-[#0a0a0c] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform hover:-translate-y-2 hover:scale-[1.03] ${
        compact ? 'rounded-lg' : 'rounded-xl'
      } ${tierHoverClasses}`}
    >
      {/* Shimmer skeleton while image decodes */}
      {!loaded && !errored && (
        <div className="poster-skeleton absolute inset-0 flex items-end p-2">
          <span className="line-clamp-2 text-[10px] font-medium text-zinc-600">{title}</span>
        </div>
      )}

      {/* Poster artwork */}
      {!errored ? (
        <img
          src={src}
          alt={title}
          loading="lazy"
          decoding="async"
          draggable={false}
          onLoad={() => setLoaded(true)}
          onError={() => setErrored(true)}
          className={`h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.07] ${
            loaded ? 'opacity-100' : 'opacity-0'
          }`}
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center bg-zinc-950 p-2.5 text-center text-xs text-zinc-500">
          {title}
        </div>
      )}

      {/* Diagonal gloss sheen sweep on hover (GPU transform only) */}
      <div className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/15 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-full" />

      {/* Personal score badge if rated */}
      {typeof record.rating === 'number' && record.rating > 0 && (
        <div className="absolute left-1.5 top-1.5 z-10 flex items-center gap-1 rounded-full bg-black/75 px-1.5 py-0.5 text-[10px] font-semibold text-amber-300">
          <Star className="h-2.5 w-2.5 fill-amber-400 text-amber-400" />
          <span>{record.rating}</span>
        </div>
      )}

      {/* Quick rank menu button */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          const rect = e.currentTarget.getBoundingClientRect();
          onContextMenu(
            {
              ...e,
              clientX: rect.left,
              clientY: rect.bottom + 6,
            } as MouseEvent<HTMLElement>,
            folderKey,
            file,
          );
        }}
        aria-label={`Rank ${title}`}
        title="Move to tier (or right-click)"
        className={`absolute right-1.5 top-1.5 z-10 flex items-center justify-center rounded-full border border-white/20 bg-black/75 text-zinc-200 opacity-0 transition duration-200 hover:border-white/50 hover:text-white group-hover:opacity-100 focus:opacity-100 cursor-pointer ${
          compact ? 'h-6 w-6' : 'h-7 w-7'
        }`}
      >
        <MoreHorizontal className={compact ? 'h-3 w-3' : 'h-3.5 w-3.5'} />
      </button>

      {/* Bottom title gradient */}
      <div
        className={`pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/95 via-black/60 to-transparent ${
          compact ? 'px-2 pb-2 pt-8' : 'px-2.5 pb-2.5 pt-11'
        }`}
      >
        <div
          className={`line-clamp-2 font-semibold leading-tight text-white/90 transition-colors duration-200 group-hover:text-white ${
            compact ? 'text-[10.5px]' : 'text-[12px]'
          }`}
        >
          {title}
        </div>
      </div>
    </div>
  );
}
