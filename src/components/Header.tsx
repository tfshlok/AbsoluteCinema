import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Database, Download, Search, Shuffle, Trash2, Upload, X } from 'lucide-react';
import { CATEGORIES, TONE_OPTIONS } from '../constants/archive';
import type { CategoryId, ToneId } from '../types/archive';

interface HeaderProps {
  tone: ToneId;
  onChangeTone: (tone: ToneId) => void;
  scrollProgress: number;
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
  tone,
  onChangeTone,
  scrollProgress,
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
    <header className="sticky top-0 z-40 bg-gradient-to-b from-[#050505]/95 via-[#050505]/85 to-[#050505]/65 backdrop-blur-md">
      <div className="mx-auto flex w-[min(94%,1600px)] flex-col gap-3.5 py-4 sm:py-5 xl:flex-row xl:items-center xl:justify-between xl:gap-6">
        {/* Brand */}
        <div className="flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => setWheelSpins((s) => s + 1)}
            className="group flex shrink-0 items-center gap-3.5 text-left focus:outline-none cursor-pointer"
            title="The Archive"
          >
            <div className="relative flex h-11 w-11 shrink-0 items-center justify-center">
              <div
                className="absolute inset-0 rounded-full opacity-20 blur-md transition-opacity duration-300 group-hover:opacity-45"
                style={{ backgroundColor: 'var(--accent)' }}
              />
              <motion.img
                src="./assets/mahoraga.png"
                alt="Mahoraga Wheel"
                animate={{ rotate: wheelSpins * 180 }}
                whileHover={{ rotate: wheelSpins * 180 + 360 }}
                transition={{ type: 'spring', stiffness: 90, damping: 14 }}
                className="relative h-11 w-11 object-contain opacity-95 transition-opacity group-hover:opacity-100"
              />
            </div>
            <span className="font-brand whitespace-nowrap text-[1.65rem] font-extrabold tracking-[-0.04em] text-white sm:text-[1.85rem]">
              The Archive
            </span>
          </button>

          {/* Mobile Tone Selector */}
          <div className="flex items-center gap-2.5 xl:hidden">
            {TONE_OPTIONS.map((item) => {
              const active = tone === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  title={item.label}
                  aria-label={`Switch theme color to ${item.label}`}
                  onClick={() => onChangeTone(item.id)}
                  className={`h-3.5 w-3.5 cursor-pointer rounded-full transition-transform duration-150 ${
                    active
                      ? 'scale-125 ring-2 ring-white/55 ring-offset-2 ring-offset-[#050505]'
                      : 'opacity-45 hover:opacity-90'
                  }`}
                  style={{ backgroundColor: item.hex }}
                />
              );
            })}
          </div>
        </div>

        {/* Category Navigation (generous spacing, sleek pill indicator, zero counts) */}
        <nav
          aria-label="Categories"
          className="flex items-center gap-1.5 overflow-x-auto pb-1 xl:pb-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {CATEGORIES.map((category) => {
            const isActive = currentCategory === category.id;
            return (
              <button
                key={category.id}
                type="button"
                onClick={() => handleCategoryClick(category.id)}
                className={`font-heading relative shrink-0 rounded-full px-4 py-2 text-[15px] font-medium tracking-wide transition-colors duration-200 cursor-pointer ${
                  isActive ? 'text-white' : 'text-zinc-400 hover:text-zinc-100'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="activeNavPill"
                    transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                    className="absolute inset-0 rounded-full border"
                    style={{
                      backgroundColor: 'var(--accent-soft)',
                      borderColor: 'var(--accent-ring)',
                    }}
                  />
                )}
                <span className="relative z-10 whitespace-nowrap">{category.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right Controls: Search + Random + Backup + Selectable Accent Dots */}
        <div className="flex items-center gap-3">
          <div className="relative flex-1 sm:w-52 sm:flex-initial">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search... (/)"
              className="w-full rounded-full border border-white/12 bg-white/[0.03] py-2 pl-9 pr-8 text-xs text-zinc-100 placeholder:text-zinc-500 transition focus:border-white/35 focus:bg-white/[0.06] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white cursor-pointer"
                aria-label="Clear search"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <motion.button
            type="button"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.96 }}
            onClick={onRandomPick}
            disabled={!canRandomPick}
            className="flex h-9 items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.03] px-3.5 text-xs font-medium text-zinc-200 transition hover:border-white/35 hover:bg-white/[0.07] hover:text-white disabled:cursor-not-allowed disabled:opacity-35 cursor-pointer"
            title="Pick a random unwatched title"
          >
            <Shuffle className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} />
            <span className="hidden sm:inline">Random</span>
          </motion.button>

          {/* Backup dropdown */}
          <div ref={dataMenuRef} className="relative">
            <button
              type="button"
              onClick={() => {
                setDataMenuOpen((v) => !v);
                setConfirmReset(false);
              }}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/12 bg-white/[0.03] text-zinc-300 transition hover:border-white/35 hover:bg-white/[0.07] hover:text-white cursor-pointer"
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
                  transition={{ duration: 0.14 }}
                  className="absolute right-0 mt-2 w-52 overflow-hidden rounded-xl border border-white/12 bg-[#0b0b0d] p-1.5 shadow-2xl"
                >
                  <button
                    type="button"
                    onClick={() => {
                      onExport();
                      setDataMenuOpen(false);
                    }}
                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-zinc-200 transition hover:bg-white/[0.07] hover:text-white cursor-pointer"
                  >
                    <Download className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} />
                    <span>Export Backup (.json)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      fileInputRef.current?.click();
                      setDataMenuOpen(false);
                    }}
                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-zinc-200 transition hover:bg-white/[0.07] hover:text-white cursor-pointer"
                  >
                    <Upload className="h-3.5 w-3.5 text-zinc-400" />
                    <span>Import Backup (.json)</span>
                  </button>
                  <div className="my-1 h-px bg-white/[0.06]" />
                  {!confirmReset ? (
                    <button
                      type="button"
                      onClick={() => setConfirmReset(true)}
                      className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-rose-400 transition hover:bg-rose-500/10 cursor-pointer"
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
                      className="flex w-full items-center gap-2.5 rounded-lg bg-rose-500/20 px-3 py-2 text-left text-xs font-semibold text-rose-200 transition hover:bg-rose-500/35 cursor-pointer"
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

          {/* Desktop 6-Color Selectable Accent Selector */}
          <div className="hidden items-center gap-2.5 pl-1 xl:flex">
            {TONE_OPTIONS.map((item) => {
              const active = tone === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  title={item.label}
                  aria-label={`Switch theme color to ${item.label}`}
                  onClick={() => onChangeTone(item.id)}
                  className={`h-3.5 w-3.5 cursor-pointer rounded-full transition-all duration-150 ${
                    active
                      ? 'scale-125 ring-2 ring-white/55 ring-offset-2 ring-offset-[#050505]'
                      : 'opacity-45 hover:scale-110 hover:opacity-90'
                  }`}
                  style={{ backgroundColor: item.hex }}
                />
              );
            })}
          </div>
        </div>
      </div>

      {/* Razor-thin scroll indicator matched to selected tone */}
      <div className="h-[1px] w-full bg-white/[0.06]">
        <div
          className="h-full transition-[width] duration-75"
          style={{
            width: `${Math.min(100, Math.max(0, scrollProgress * 100))}%`,
            backgroundColor: 'var(--accent)',
          }}
        />
      </div>
    </header>
  );
}
