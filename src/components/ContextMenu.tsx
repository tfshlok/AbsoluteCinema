import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check } from 'lucide-react';
import { PLACEMENT_OPTIONS } from '../constants/archive';
import type { ContextMenuState, PlacementId } from '../types/archive';
import { formatPosterTitle } from '../utils/format';

interface ContextMenuProps {
  menu: ContextMenuState;
  currentPlacement: PlacementId;
  onSelectPlacement: (target: PlacementId) => void;
  onClose: () => void;
}

export function ContextMenu({
  menu,
  currentPlacement,
  onSelectPlacement,
  onClose,
}: ContextMenuProps) {
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menu.isOpen) return;

    const handleMouseDown = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        onClose();
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      const matched = PLACEMENT_OPTIONS.find((opt) => opt.shortcut === e.key);
      if (matched) {
        e.preventDefault();
        onSelectPlacement(matched.id);
        onClose();
      }
    };

    const handleScroll = () => onClose();

    window.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('scroll', handleScroll);
    };
  }, [menu.isOpen, onClose, onSelectPlacement]);

  const title = menu.file ? formatPosterTitle(menu.file) : '';

  return (
    <AnimatePresence>
      {menu.isOpen && (
        <motion.div
          ref={menuRef}
          initial={{ opacity: 0, scale: 0.94, y: -4 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: -4 }}
          transition={{ duration: 0.14, ease: [0.22, 1, 0.36, 1] }}
          style={{ left: menu.x, top: menu.y }}
          className="fixed z-50 w-60 overflow-hidden rounded-2xl border border-white/12 bg-[#0b0b0d] p-1.5 shadow-[0_24px_60px_-12px_rgba(0,0,0,0.95)]"
          onContextMenu={(e) => e.preventDefault()}
        >
          <div className="border-b border-white/[0.07] px-3 py-2">
            <div className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-zinc-500">
              Move To
            </div>
            <div className="mt-0.5 truncate text-xs font-semibold text-zinc-100">{title}</div>
          </div>

          <div className="mt-1 flex flex-col gap-0.5">
            {PLACEMENT_OPTIONS.map((option) => {
              const isSelected = currentPlacement === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => {
                    onSelectPlacement(option.id);
                    onClose();
                  }}
                  className={`group flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-xs font-medium transition cursor-pointer ${
                    isSelected
                      ? 'bg-white/[0.1] text-white'
                      : 'text-zinc-300 hover:bg-white/[0.06] hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <span className={`h-2 w-2 rounded-full ${option.dotColor}`} />
                    <span>{option.label}</span>
                  </span>

                  <span className="flex items-center gap-2">
                    {isSelected && (
                      <Check className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} />
                    )}
                    <kbd className="font-mono-tech rounded bg-white/[0.06] px-1.5 py-0.5 text-[10px] text-zinc-500 group-hover:text-zinc-300">
                      {option.shortcut}
                    </kbd>
                  </span>
                </button>
              );
            })}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
