import { useState, type MouseEvent, type DragEvent } from 'react';
import { motion, useMotionTemplate, useMotionValue, useSpring, useTransform } from 'framer-motion';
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
  hoverBorderClass = 'hover:border-violet-400/45',
  hoverGlowClass = 'hover:shadow-[0_14px_34px_-10px_rgba(139,92,246,0.32)]',
  onContextMenu,
  onOpenSpotlight,
  onDragStartItem,
  onDragEndItem,
}: PosterCardProps) {
  const [loaded, setLoaded] = useState(false);
  const [errored, setErrored] = useState(false);
  const title = formatPosterTitle(file);
  const src = getPosterImageUrl(folderKey, file);

  // Smooth 3D tilt + specular glare using motion values (zero React re-renders on hover)
  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);

  const smoothX = useSpring(mouseX, { stiffness: 260, damping: 24 });
  const smoothY = useSpring(mouseY, { stiffness: 260, damping: 24 });

  const rotateX = useTransform(smoothY, [0, 1], [6, -6]);
  const rotateY = useTransform(smoothX, [0, 1], [-6, 6]);
  const glareX = useTransform(smoothX, [0, 1], [0, 100]);
  const glareY = useTransform(smoothY, [0, 1], [0, 100]);
  const glareBg = useMotionTemplate`radial-gradient(220px circle at ${glareX}% ${glareY}%, rgba(255,255,255,0.22), transparent 70%)`;

  const handlePointerMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    mouseX.set((e.clientX - rect.left) / rect.width);
    mouseY.set((e.clientY - rect.top) / rect.height);
  };

  const handlePointerLeave = () => {
    mouseX.set(0.5);
    mouseY.set(0.5);
  };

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
      className="group [perspective:900px]"
    >
      <motion.div
        initial={{ opacity: 0, y: 12, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, scale: 0.92 }}
        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
        style={{
          rotateX,
          rotateY,
          transformStyle: 'preserve-3d',
        }}
        whileHover={{ y: -5, scale: 1.03 }}
        whileTap={{ scale: 0.98 }}
        onMouseMove={handlePointerMove}
        onMouseLeave={handlePointerLeave}
        onClick={() => onOpenSpotlight(folderKey, file)}
        onContextMenu={(e) => {
          e.preventDefault();
          onContextMenu(e, folderKey, file);
        }}
        className={`relative aspect-[2/3] w-full cursor-pointer overflow-hidden rounded-xl border border-white/[0.07] bg-[#0e0e14] transition-[border-color,box-shadow] duration-300 ${hoverBorderClass} ${hoverGlowClass}`}
      >
        {/* Shimmer skeleton while image decodes */}
        {!loaded && !errored && (
          <div className="poster-skeleton absolute inset-0 flex items-end p-2.5">
            <span className="line-clamp-2 text-[11px] font-medium text-zinc-500/80">
              {title}
            </span>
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
            className={`h-full w-full object-cover transition-all duration-500 group-hover:scale-[1.06] ${
              loaded ? 'opacity-100' : 'opacity-0'
            }`}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-zinc-900/90 p-3 text-center text-xs text-zinc-400">
            {title}
          </div>
        )}

        {/* Dynamic specular glare overlay */}
        <motion.div
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          style={{ background: glareBg }}
        />

        {/* Personal score badge if rated */}
        {typeof record.rating === 'number' && record.rating > 0 && (
          <div className="absolute left-2 top-2 z-10 flex items-center gap-1 rounded-full border border-amber-400/30 bg-black/70 px-2 py-0.5 text-[10px] font-semibold text-amber-300 backdrop-blur-md">
            <Star className="h-2.5 w-2.5 fill-amber-400 text-amber-400" />
            <span>{record.rating}</span>
          </div>
        )}

        {/* Quick rank menu button (great for touch/trackpad alongside right-click) */}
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
          title="Quick rank (or right-click)"
          className="absolute right-2 top-2 z-10 flex h-7 w-7 items-center justify-center rounded-full border border-white/15 bg-black/65 text-zinc-200 opacity-0 backdrop-blur-md transition duration-200 hover:border-violet-400/60 hover:bg-violet-600/80 hover:text-white group-hover:opacity-100 focus:opacity-100 cursor-pointer"
        >
          <MoreHorizontal className="h-3.5 w-3.5" />
        </button>

        {/* Bottom title gradient scrim */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/95 via-black/65 to-transparent px-2.5 pb-2.5 pt-12 transition-opacity duration-300">
          <div className="line-clamp-2 text-[12px] font-semibold leading-tight tracking-tight text-white/95 drop-shadow">
            {title}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
