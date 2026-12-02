import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Download, Search, Shuffle, Trash2, Upload, X, Database } from 'lucide-react';
import { CATEGORIES, getCategoryTotalCount } from '../constants/archive';
import type { CategoryId, PosterManifest } from '../types/archive';

interface HeaderProps {
  manifest: PosterManifest;
  currentCategory: CategoryId;
  onSelectCategory: (category: CategoryId) => void;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onRandomPick: () => void;
  canRandomPick: boolean;
  onExport: () => void;
  onImport: (file: File) => void;
  onResetAll: () => void;
}

export function Header({
  manifest,
  currentCategory,
  onSelectCategory,
  searchQuery,
  onSearchChange,
  onRandomPick,
  canRandomPick,
  onExport,
  onImport,
  onResetAll,
}: HeaderProps) {
  const [wheelSpins, setWheelSpins] = useState(0);
  const [dataMenuOpen, setDataMenuOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dataMenuRef = useRef<HTMLDivElement>(null);

  const handleCategoryClick = (category: CategoryId) => {
    if (category !== currentCategory) {
      setWheelSpins((s) => s + 1);
    }
    onSelectCategory(category);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDataMenuOpen(false);
        setConfirmReset(false);
      }
      if (e.key === '/' && document.activeElement !== searchInputRef.current) {
        const tag = document.activeElement?.tagName.toLowerCase();
        if (tag !== 'input' && tag !== 'textarea') {
          e.preventDefault();
          searchInputRef.current?.focus();
        }
      }
    };
    const onOutsideClick = (e: MouseEvent) => {
      if (dataMenuRef.current && !dataMenuRef.current.contains(e.target as Node)) {
        setDataMenuOpen(false);
        setConfirmReset(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('mousedown', onOutsideClick);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('mousedown', onOutsideClick);
    };
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.06] bg-[#050507]/78 backdrop-blur-xl">
      <div className="mx-auto flex w-[min(94%,1600px)] flex-col gap-3 py-3.5 xl:flex-row xl:items-center xl:justify-between xl:gap-5">
        {/* Brand + Search/Utility row on mobile */}
        <div className="flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => setWheelSpins((s) => s + 1)}
            className="group flex shrink-0 items-center gap-3 text-left focus:outline-none"
            title="The Archive"
          >
            <div className="relative flex h-11 w-11 shrink-0 items-center justify-center">
              <div className="absolute inset-0 rounded-full bg-violet-500/20 blur-md transition-opacity duration-300 group-hover:bg-violet-400/35" />
              <motion.img
                src="./assets/mahoraga.png"
                alt="Mahoraga Wheel"
                animate={{ rotate: wheelSpins * 180 }}
                whileHover={{ rotate: wheelSpins * 180 + 360 }}
                transition={{ type: 'spring', stiffness: 90, damping: 14 }}
                className="relative h-10 w-10 object-contain drop-shadow-[0_0_12px_rgba(139,92,246,0.45)]"
              />
            </div>
            <div className="whitespace-nowrap">
              <span className="font-display block text-2xl font-bold tracking-tight text-white">
                The Archive
              </span>
              <span className="font-mono-tech hidden text-[10px] uppercase tracking-[0.26em] text-zinc-500 sm:block">
                Absolute Cinema Index
              </span>
            </div>
          </button>

          {/* Mobile/tablet Random button */}
          <div className="flex items-center gap-2 xl:hidden">
            <button
              type="button"
              onClick={onRandomPick}
              disabled={!canRandomPick}
              className="flex h-9 items-center gap-1.5 rounded-full border border-violet-400/25 bg-violet-500/12 px-3 text-xs font-medium text-violet-200 transition hover:border-violet-400/45 hover:bg-violet-500/20 disabled:opacity-40 cursor-pointer"
              title="Random Pick"
            >
              <Shuffle className="h-3.5 w-3.5 text-violet-300" />
              <span>Pick</span>
            </button>
          </div>
        </div>

        {/* Category Navigation */}
        <nav
          aria-label="Categories"
          className="flex items-center gap-1 overflow-x-auto pb-1 xl:pb-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {CATEGORIES.map((category) => {
            const isActive = currentCategory === category.id;
            const count = getCategoryTotalCount(manifest, category.id);
            return (
              <button
                key={category.id}
                type="button"
                onClick={() => handleCategoryClick(category.id)}
                className={`font-heading relative flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] font-medium transition-colors duration-200 cursor-pointer ${
                  isActive ? 'text-white' : 'text-zinc-400 hover:text-zinc-100'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="activeNavPill"
                    transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                    className="absolute inset-0 rounded-full border border-violet-400/30 bg-violet-500/15 shadow-[0_0_20px_-4px_rgba(139,92,246,0.45)]"
                  />
                )}
                <span className="relative z-10 whitespace-nowrap">{category.label}</span>
                {count > 0 && (
                  <span
                    className={`font-mono-tech relative z-10 rounded-full px-1.5 py-0.5 text-[10px] leading-none transition-colors ${
                      isActive
                        ? 'bg-violet-400/25 text-violet-200'
                        : 'bg-white/[0.06] text-zinc-500'
                    }`}
                  >
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Search + Random Pick + Backup */}
        <div className="flex items-center gap-2.5">
          <div className="relative flex-1 sm:w-52 sm:flex-initial xl:w-44 2xl:w-56">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search titles... (/)"
              className="w-full rounded-full border border-white/[0.08] bg-white/[0.04] py-1.5 pl-8 pr-8 text-xs text-zinc-100 placeholder:text-zinc-500 transition focus:border-violet-400/50 focus:bg-white/[0.07] focus:outline-none focus:ring-2 focus:ring-violet-500/20"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-zinc-400 hover:bg-white/10 hover:text-white"
                aria-label="Clear search"
              >
                <X className="h-3 w-3" />
              </button>
            )}
          </div>

          <motion.button
            type="button"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.96 }}
            onClick={onRandomPick}
            disabled={!canRandomPick}
            className="hidden h-8.5 items-center gap-1.5 rounded-full border border-violet-400/25 bg-violet-500/12 px-3.5 text-xs font-medium text-violet-200 transition hover:border-violet-400/50 hover:bg-violet-500/20 disabled:cursor-not-allowed disabled:opacity-40 xl:flex cursor-pointer"
            title="Pick a random unwatched title"
          >
            <Shuffle className="h-3.5 w-3.5" />
            <span>Random</span>
          </motion.button>

          {/* Backup dropdown */}
          <div ref={dataMenuRef} className="relative">
            <button
              type="button"
              onClick={() => {
                setDataMenuOpen((v) => !v);
                setConfirmReset(false);
              }}
              className="flex h-8.5 w-8.5 items-center justify-center rounded-full border border-white/[0.08] bg-white/[0.04] text-zinc-300 transition hover:border-white/20 hover:bg-white/[0.08] hover:text-white cursor-pointer"
              title="Backup & Restore Rankings"
              aria-label="Backup & Restore Rankings"
            >
              <Database className="h-3.5 w-3.5" />
            </button>

            <AnimatePresence>
              {dataMenuOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 6, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 4, scale: 0.96 }}
                  transition={{ duration: 0.16 }}
                  className="absolute right-0 mt-2 w-56 overflow-hidden rounded-2xl border border-white/10 bg-[#101016]/95 p-1.5 shadow-2xl backdrop-blur-xl"
                >
                  <button
                    type="button"
                    onClick={() => {
                      onExport();
                      setDataMenuOpen(false);
                    }}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-zinc-200 transition hover:bg-violet-500/15 hover:text-white cursor-pointer"
                  >
                    <Download className="h-3.5 w-3.5 text-violet-400" />
                    <span>Export Rankings (.json)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      fileInputRef.current?.click();
                      setDataMenuOpen(false);
                    }}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-zinc-200 transition hover:bg-violet-500/15 hover:text-white cursor-pointer"
                  >
                    <Upload className="h-3.5 w-3.5 text-sky-400" />
                    <span>Import Backup (.json)</span>
                  </button>
                  <div className="my-1 h-px bg-white/[0.06]" />
                  {!confirmReset ? (
                    <button
                      type="button"
                      onClick={() => setConfirmReset(true)}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-rose-300/90 transition hover:bg-rose-500/15 hover:text-rose-200 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Reset All Rankings...</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        onResetAll();
                        setConfirmReset(false);
                        setDataMenuOpen(false);
                      }}
                      className="flex w-full items-center gap-2.5 rounded-xl bg-rose-500/20 px-3 py-2 text-left text-xs font-semibold text-rose-200 transition hover:bg-rose-500/35 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Confirm Reset All</span>
                    </button>
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) onImport(file);
                e.target.value = '';
              }}
            />
          </div>
        </div>
      </div>
    </header>
  );
}
