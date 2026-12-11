"use client";

import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";

// A modal player with native YouTube controls (play/pause/scrub/fullscreen).
// Works for the main trailer and for behind-the-scenes clips.
export function TrailerModal({
  open,
  onClose,
  videoId,
  title,
  subtitle,
}: {
  open: boolean;
  onClose: () => void;
  videoId?: string;
  title?: string;
  subtitle?: string;
}) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[80] grid place-items-center bg-black/85 p-4 backdrop-blur-md"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className="relative w-full max-w-3xl overflow-hidden rounded-2xl bg-black shadow-2xl"
            initial={{ scale: 0.94, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.94, y: 20 }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={onClose}
              className="absolute right-3 top-3 z-10 grid h-9 w-9 place-items-center rounded-full bg-black/60 text-white backdrop-blur hover:bg-black/80"
              aria-label="Close"
            >
              <X className="h-5 w-5" />
            </button>
            <div className="aspect-video w-full">
              {videoId ? (
                <iframe
                  className="h-full w-full"
                  src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0&modestbranding=1`}
                  title={title ?? "Video"}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <div className="grid h-full w-full place-items-center text-sm text-white/60">
                  Video unavailable in demo
                </div>
              )}
            </div>
            {(title || subtitle) && (
              <div className="p-4">
                {title && <h3 className="text-lg font-bold">{title}</h3>}
                {subtitle && <p className="text-xs text-white/50">{subtitle}</p>}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
