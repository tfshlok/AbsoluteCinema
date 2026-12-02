import { motion } from 'framer-motion';
import { ChevronDown, Globe2, Sparkles } from 'lucide-react';
import { CATEGORIES, REGIONS } from '../constants/archive';
import type { CategoryId, RegionId } from '../types/archive';

interface ControlsBarProps {
  currentCategory: CategoryId;
  currentRegion: RegionId;
  onSelectRegion: (region: RegionId) => void;
  watchlistVisible: boolean;
  onToggleWatchlist: () => void;
  stats: {
    total: number;
    watched: number;
    unwatched: number;
  };
}

export function ControlsBar({
  currentCategory,
  currentRegion,
  onSelectRegion,
  watchlistVisible,
  onToggleWatchlist,
  stats,
}: ControlsBarProps) {
  const categoryConfig = CATEGORIES.find((c) => c.id === currentCategory);
  const showRegionFilter = categoryConfig?.hasRegion ?? false;
  const progressPct = stats.total > 0 ? Math.round((stats.watched / stats.total) * 100) : 0;

  return (
    <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
      {/* Left: Region Switcher (Movies & Shows) + Progress Summary */}
      <div className="flex flex-wrap items-center gap-4">
        {showRegionFilter ? (
          <div className="inline-flex items-center rounded-full border border-white/[0.08] bg-white/[0.03] p-1 backdrop-blur-md">
            {REGIONS.map((region) => {
              const active = currentRegion === region.id;
              return (
                <button
                  key={region.id}
                  type="button"
                  onClick={() => onSelectRegion(region.id)}
                  className={`relative flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold tracking-wide transition-colors cursor-pointer ${
                    active ? 'text-white' : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="regionPill"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-white/[0.1] shadow-inner"
                    />
                  )}
                  <Globe2 className="relative z-10 h-3 w-3 opacity-75" />
                  <span className="relative z-10">{region.label}</span>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="inline-flex items-center gap-2 rounded-full border border-white/[0.07] bg-white/[0.03] px-3.5 py-1.5 text-xs font-medium text-zinc-300">
            <Sparkles className="h-3.5 w-3.5 text-violet-400" />
            <span>{categoryConfig?.label}</span>
          </div>
        )}

        {/* Watched Progress Pill */}
        {stats.total > 0 && (
          <div className="flex items-center gap-3 rounded-full border border-white/[0.06] bg-white/[0.025] px-3.5 py-1.5">
            <span className="font-mono-tech text-[11px] text-zinc-400">
              Ranked{' '}
              <strong className="font-semibold text-zinc-100">{stats.watched}</strong>/{stats.total}
            </span>
            <div className="h-1.5 w-20 overflow-hidden rounded-full bg-white/[0.07]">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-violet-500 to-amber-400"
                initial={false}
                animate={{ width: `${progressPct}%` }}
                transition={{ type: 'spring', stiffness: 200, damping: 28 }}
              />
            </div>
            <span className="font-mono-tech text-[11px] text-violet-300">{progressPct}%</span>
          </div>
        )}
      </div>

      {/* Right: Watchlist Expand/Collapse Button */}
      <motion.button
        type="button"
        whileHover={{ x: 2 }}
        whileTap={{ scale: 0.97 }}
        onClick={onToggleWatchlist}
        className="group flex items-center gap-2.5 rounded-full border border-violet-400/25 bg-violet-500/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-violet-200 transition hover:border-violet-400/50 hover:bg-violet-500/20 hover:text-white cursor-pointer"
      >
        <span>{watchlistVisible ? 'Hide Watchlist' : 'Show Watchlist'}</span>
        <span className="font-mono-tech rounded-full bg-violet-400/20 px-2 py-0.5 text-[10px] text-violet-200">
          {stats.unwatched}
        </span>
        <motion.span
          animate={{ rotate: watchlistVisible ? 180 : 0 }}
          transition={{ duration: 0.25 }}
          className="inline-flex"
        >
          <ChevronDown className="h-3.5 w-3.5" />
        </motion.span>
      </motion.button>
    </div>
  );
}
