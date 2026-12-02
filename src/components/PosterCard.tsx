import { useState, type DragEvent, type MouseEvent } from 'react';
import { MoreHorizontal, Star } from 'lucide-react';
import type { FolderKey, PosterRecord } from '../types/archive';
import { formatPosterTitle, getPosterImageUrl } from '../utils/format';

interface PosterCardProps {
  folderKey: FolderKey;
  file: string;
  record: PosterRecord;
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
  hoverBorderClass = 'hover:border-white/35',
  hoverGlowClass = 'hover:shadow-[0_12px_28px_-10px_rgba(255,255,255,0.16)]',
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
      className={`group relative aspect-[2/3] w-full cursor-pointer overflow-hidden rounded-xl border border-white/[0.06] bg-[#0a0a0c] transition-all duration-300 ease-out will-change-transform hover:-translate-y-1.5 ${hoverBorderClass} ${hoverGlowClass}`}
    >
      {/* Lightweight shimmer while image decodes */}
      {!loaded && !errored && (
        <div className="poster-skeleton absolute inset-0 flex items-end p-2.5">
          <span className="line-clamp-2 text-[11px] font-medium text-zinc-600">{title}</span>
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
          className={`h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.06] ${
            loaded ? 'opacity-100' : 'opacity-0'
          }`}
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center bg-zinc-950 p-3 text-center text-xs text-zinc-500">
          {title}
        </div>
      )}

      {/* Subtle top-down sheen on hover (pure CSS, zero JS) */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-white/[0.06] to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

      {/* Personal score badge if rated */}
      {typeof record.rating === 'number' && record.rating > 0 && (
        <div className="absolute left-2 top-2 z-10 flex items-center gap-1 rounded-full bg-black/75 px-2 py-0.5 text-[10px] font-semibold text-amber-300">
          <Star className="h-2.5 w-2.5 fill-amber-400 text-amber-400" />
          <span>{record.rating}</span>
        </div>
      )}

      {/* Quick rank button for touch/trackpad */}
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
        className="absolute right-2 top-2 z-10 flex h-7 w-7 items-center justify-center rounded-full border border-white/15 bg-black/75 text-zinc-200 opacity-0 transition duration-200 hover:border-white/40 hover:text-white group-hover:opacity-100 focus:opacity-100 cursor-pointer"
      >
        <MoreHorizontal className="h-3.5 w-3.5" />
      </button>

      {/* Bottom title gradient */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/95 via-black/60 to-transparent px-2.5 pb-2.5 pt-10">
        <div className="line-clamp-2 text-[12px] font-semibold leading-tight text-white/95">
          {title}
        </div>
      </div>
    </div>
  );
}
