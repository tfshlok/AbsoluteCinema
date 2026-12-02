import { ChevronDown } from 'lucide-react';
import { motion } from 'framer-motion';
import { ANIMATED_SUBS, CATEGORIES, REGIONS } from '../constants/archive';
import type { AnimatedSubId, CategoryId, RegionId } from '../types/archive';

interface ControlsBarProps {
  currentCategory: CategoryId;
  currentRegion: RegionId;
  currentAnimatedSub: AnimatedSubId;
  onSelectRegion: (region: RegionId) => void;
  onSelectAnimatedSub: (sub: AnimatedSubId) => void;
  watchlistVisible: boolean;
  onToggleWatchlist: () => void;
}

export function ControlsBar({
  currentCategory,
  currentRegion,
  currentAnimatedSub,
  onSelectRegion,
  onSelectAnimatedSub,
  watchlistVisible,
  onToggleWatchlist,
}: ControlsBarProps) {
  const categoryConfig = CATEGORIES.find((c) => c.id === currentCategory);
  const subFilter = categoryConfig?.subFilter ?? null;

  return (
    <div className="mb-7 flex items-center justify-between gap-4">
      {/* Left: Sub-category tabs (Global/Indian for Movies & Shows, Movies/Series for Animated) */}
      <div className="flex items-center gap-6">
        {subFilter === 'region' &&
          REGIONS.map((region) => {
            const active = currentRegion === region.id;
            return (
              <button
                key={region.id}
                type="button"
                onClick={() => onSelectRegion(region.id)}
                className={`font-heading relative pb-1.5 text-[15px] font-medium tracking-wide transition-colors cursor-pointer ${
                  active ? 'text-white' : 'text-zinc-500 hover:text-zinc-200'
                }`}
              >
                {region.label}
                {active && (
                  <motion.span
                    layoutId="subFilterUnderline"
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    className="absolute inset-x-0 bottom-0 h-[1.5px] rounded-full"
                    style={{ backgroundColor: 'var(--accent)' }}
                  />
                )}
              </button>
            );
          })}

        {subFilter === 'animated' &&
          ANIMATED_SUBS.map((sub) => {
            const active = currentAnimatedSub === sub.id;
            return (
              <button
                key={sub.id}
                type="button"
                onClick={() => onSelectAnimatedSub(sub.id)}
                className={`font-heading relative pb-1.5 text-[15px] font-medium tracking-wide transition-colors cursor-pointer ${
                  active ? 'text-white' : 'text-zinc-500 hover:text-zinc-200'
                }`}
              >
                {sub.label}
                {active && (
                  <motion.span
                    layoutId="subFilterUnderline"
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    className="absolute inset-x-0 bottom-0 h-[1.5px] rounded-full"
                    style={{ backgroundColor: 'var(--accent)' }}
                  />
                )}
              </button>
            );
          })}
      </div>

      {/* Right: Watchlist Toggle */}
      <button
        type="button"
        onClick={onToggleWatchlist}
        className="group flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] opacity-90 transition-all hover:translate-x-0.5 hover:opacity-100 cursor-pointer"
        style={{ color: 'var(--accent)' }}
      >
        <span>{watchlistVisible ? 'Hide Watchlist' : 'Show Watchlist'}</span>
        <ChevronDown
          className={`h-3.5 w-3.5 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            watchlistVisible ? 'rotate-180' : ''
          }`}
        />
      </button>
    </div>
  );
}
