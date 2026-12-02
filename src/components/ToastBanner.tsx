import { AnimatePresence, motion } from 'framer-motion';
import { RotateCcw, Sparkles, X } from 'lucide-react';
import type { ToastMessage } from '../types/archive';

interface ToastBannerProps {
  toast: ToastMessage | null;
  onUndo: () => void;
  onDismiss: () => void;
}

export function ToastBanner({ toast, onUndo, onDismiss }: ToastBannerProps) {
  return (
    <AnimatePresence>
      {toast && (
        <motion.div
          key={toast.id}
          initial={{ opacity: 0, y: 20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 12, scale: 0.96 }}
          transition={{ type: 'spring', stiffness: 360, damping: 28 }}
          className="fixed bottom-5 right-5 z-50 flex items-center gap-3 rounded-2xl border border-white/12 bg-[#111119]/92 px-4 py-3 shadow-2xl backdrop-blur-xl"
        >
          <Sparkles className="h-4 w-4 shrink-0 text-violet-400" />
          <div className="text-xs">
            <span className="font-semibold text-white">{toast.title}</span>
            <span className="mx-1.5 text-zinc-500">→</span>
            <span className="text-violet-300">{toast.targetLabel}</span>
          </div>

          {toast.canUndo && (
            <button
              type="button"
              onClick={onUndo}
              className="ml-1 flex items-center gap-1 rounded-full border border-violet-400/30 bg-violet-500/15 px-2.5 py-1 text-[11px] font-medium text-violet-200 transition hover:bg-violet-500/30 cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Undo</span>
            </button>
          )}

          <button
            type="button"
            onClick={onDismiss}
            className="rounded-full p-1 text-zinc-500 transition hover:bg-white/10 hover:text-zinc-200 cursor-pointer"
            aria-label="Dismiss notification"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
