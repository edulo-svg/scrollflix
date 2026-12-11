"use client";

import { motion, AnimatePresence } from "framer-motion";
import { X, ExternalLink, Play } from "lucide-react";
import type { Movie } from "@/lib/types";
import { getPlatform } from "@/lib/platforms";
import { useStore } from "@/lib/store";

export function WatchNowSheet({
  movie,
  open,
  onClose,
}: {
  movie: Movie | null;
  open: boolean;
  onClose: () => void;
}) {
  const markCompleted = useStore((s) => s.markCompleted);
  if (!movie) return null;

  const openPlatform = (url: string) => {
    markCompleted(movie.id);
    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[75] flex items-end justify-center bg-black/60"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className="w-full max-w-lg rounded-t-3xl border-t border-white/10 bg-[#141416] pb-[calc(env(safe-area-inset-bottom)+16px)]"
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 32, stiffness: 320 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between px-5 pt-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-white/40">
                  Where to watch
                </p>
                <h3 className="mt-0.5 font-display text-xl font-extrabold tracking-tightest">
                  {movie.title}
                </h3>
              </div>
              <button
                onClick={onClose}
                className="grid h-9 w-9 place-items-center rounded-full bg-white/8 text-white/60"
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {movie.licensed && (
              <div className="mx-5 mt-4">
                <button
                  onClick={() => markCompleted(movie.id)}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-white py-3.5 font-bold text-black"
                >
                  <Play className="h-4 w-4 fill-black" /> Play on ScrollFlix
                </button>
                <p className="mt-2 text-center text-xs text-emerald-400">
                  ● Licensed — streams inside the app
                </p>
              </div>
            )}

            <div className="mt-4 space-y-2 px-5">
              {!movie.licensed && (
                <p className="pb-1 text-sm text-white/50">
                  Available on {movie.partners.length} service
                  {movie.partners.length > 1 ? "s" : ""}:
                </p>
              )}
              {movie.partners.map((name) => {
                const p = getPlatform(name);
                return (
                  <button
                    key={name}
                    onClick={() => openPlatform(p.url(movie.title))}
                    className="group flex w-full items-center gap-3 rounded-2xl bg-white/[0.04] p-2.5 pr-4 ring-1 ring-white/8 transition hover:bg-white/[0.08]"
                  >
                    <span
                      className="grid h-11 w-11 shrink-0 place-items-center rounded-xl text-sm font-black"
                      style={{ background: p.bg, color: p.fg }}
                    >
                      {p.short}
                    </span>
                    <span className="flex-1 text-left">
                      <span className="block font-semibold">{p.name}</span>
                      <span className="block text-xs text-white/45">
                        Stream now
                      </span>
                    </span>
                    <ExternalLink className="h-4 w-4 text-white/30 transition group-hover:text-white/70" />
                  </button>
                );
              })}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
