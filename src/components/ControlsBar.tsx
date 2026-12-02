import { ChevronDown } from 'lucide-react';
import { motion } from 'framer-motion';
import { CATEGORIES, REGIONS } from '../constants/archive';
import type { CategoryId, RegionId } from '../types/archive';

interface ControlsBarProps {
  currentCategory: CategoryId;
  currentRegion: RegionId;
  onSelectRegion: (region: RegionId) => void;
  watchlistVisible: boolean;
  onToggleWatchlist: () => void;
}

export function ControlsBar({
  currentCategory,
  currentRegion,
  onSelectRegion,
  watchlistVisible,
  onToggleWatchlist,
}: ControlsBarProps) {
  const categoryConfig = CATEGORIES.find((c) => c.id === currentCategory);
  const showRegionFilter = categoryConfig?.hasRegion ?? false;

  return (
    <div className="mb-8 flex items-center justify-between gap-4">
      {/* Left: Region Filter (Movies & Shows only, zero boxes) */}
      <div className="flex items-center gap-6">
        {showRegionFilter &&
          REGIONS.map((region) => {
            const active = currentRegion === region.id;
            return (
              <button
                key={region.id}
                type="button"
                onClick={() => onSelectRegion(region.id)}
                className={`relative pb-1.5 text-sm font-medium tracking-wide transition-colors cursor-pointer ${
                  active ? 'text-white' : 'text-zinc-500 hover:text-zinc-200'
                }`}
              >
                {region.label}
                {active && (
                  <motion.span
                    layoutId="regionUnderline"
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    className="absolute inset-x-0 bottom-0 h-[1.5px] rounded-full"
                    style={{ backgroundColor: 'var(--accent)' }}
                  />
                )}
              </button>
            );
          })}
      </div>

      {/* Right: Watchlist Toggle (zero counts, clean open style) */}
      <button
        type="button"
        onClick={onToggleWatchlist}
        className="group flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] transition-all hover:translate-x-0.5 cursor-pointer"
        style={{ color: 'var(--accent)' }}
      >
        <span>{watchlistVisible ? 'Hide Watchlist' : 'Show Watchlist'}</span>
        <ChevronDown
          className={`h-3.5 w-3.5 transition-transform duration-200 ${
            watchlistVisible ? 'rotate-180' : ''
          }`}
        />
      </button>
    </div>
  );
}
