"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { RotateCcw, Bookmark, Sparkles } from "lucide-react";
import type { Movie } from "@/lib/types";
import { MOVIES } from "@/lib/movies";
import { rankFeed, type Ranked } from "@/lib/recommend";
import { useStore } from "@/lib/store";
import { SwipeCard } from "./SwipeCard";
import { Poster } from "./Poster";
import { CommentsSheet } from "./CommentsSheet";
import { WatchNowSheet } from "./WatchNowSheet";

export function Feed({ pool }: { pool?: Movie[] }) {
  const recordView = useStore((s) => s.recordView);
  const swipeRight = useStore((s) => s.swipeRight);
  const swipeLeft = useStore((s) => s.swipeLeft);
  const clearDismissed = useStore((s) => s.clearDismissed);

  // Default deck (server + first client paint) uses the plain order so hydration
  // matches; after rehydration we rebuild it from the user's real state.
  const [deck, setDeck] = useState<Ranked[]>(() => rankFeed({}, pool ?? MOVIES));
  const hydratedRef = useRef(false);

  const buildDeck = (ignoreFilters = false) => {
    const s = useStore.getState();
    const now = Date.now();
    const skipped = new Set(
      ignoreFilters ? [] : s.dismissed.filter((d) => d.until > now).map((d) => d.id)
    );
    const inList = new Set(
      ignoreFilters ? [] : s.watchlists.find((w) => w.id === "default")?.movieIds ?? []
    );
    const ranked = rankFeed(
      { signals: s.signals, liked: s.liked, saved: s.saved, history: s.history },
      pool ?? MOVIES
    );
    return ranked.filter((r) => !skipped.has(r.movie.id) && !inList.has(r.movie.id));
  };

  useEffect(() => {
    const apply = () => {
      hydratedRef.current = true;
      setDeck(buildDeck());
    };
    if (useStore.persist.hasHydrated()) {
      apply();
      return;
    }
    return useStore.persist.onFinishHydration(apply);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pool]);

  const [index, setIndex] = useState(0);
  const [muted, setMuted] = useState(true);
  const [paused, setPaused] = useState(false);
  const [commentsFor, setCommentsFor] = useState<Movie | null>(null);
  const [watchFor, setWatchFor] = useState<Movie | null>(null);

  const top = deck[index];
  const next = deck[index + 1];

  // Each freshly-surfaced card starts playing.
  useEffect(() => {
    setPaused(false);
  }, [index]);

  useEffect(() => {
    if (!hydratedRef.current || !top) return;
    recordView(top.movie.id);
  }, [index, top, recordView]);

  const vote = (dir: "left" | "right") => {
    const current = deck[index];
    if (!current) return;
    if (dir === "right") swipeRight(current.movie.id);
    else swipeLeft(current.movie.id);
    setIndex((i) => i + 1);
  };

  const startOver = () => {
    clearDismissed();
    setDeck(buildDeck(true));
    setIndex(0);
  };

  return (
    <div className="relative h-[100dvh] w-full overflow-hidden">
      {top ? (
        <>
          {/* Peek of the next card for depth */}
          {next && (
            <div className="pointer-events-none absolute inset-0 md:py-4 md:pl-2">
              <div className="relative mx-auto h-full w-full scale-[0.94] overflow-hidden opacity-50 md:max-w-[500px] md:rounded-[28px]">
                <Poster movie={next.movie} className="absolute inset-0 h-full w-full" />
                <div className="absolute inset-0 bg-black/60" />
              </div>
            </div>
          )}

          <SwipeCard
            key={top.movie.id}
            movie={top.movie}
            reasons={top.reasons}
            muted={muted}
            paused={paused}
            onToggleMute={() => setMuted((m) => !m)}
            onTogglePlay={() => setPaused((p) => !p)}
            onComments={() => setCommentsFor(top.movie)}
            onWatch={() => setWatchFor(top.movie)}
            onVote={vote}
          />

          {/* Gesture hint */}
          <div className="pointer-events-none absolute inset-x-0 top-16 z-30 flex justify-center">
            <span className="rounded-full bg-black/40 px-3 py-1 text-[11px] font-medium text-white/70 backdrop-blur">
              ← Skip · Swipe · Watchlist →
            </span>
          </div>
        </>
      ) : (
        <div className="grid h-full place-items-center px-6 text-center">
          <div className="max-w-sm">
            <div className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-2xl bg-gradient-to-br from-brand to-accent">
              <Sparkles className="h-8 w-8" />
            </div>
            <h2 className="font-display text-2xl font-black">You&apos;re all caught up</h2>
            <p className="mt-2 text-sm text-white/60">
              Titles you skipped will resurface in a couple of days. Meanwhile, your
              swipes are saved to your Watchlist.
            </p>
            <div className="mt-6 flex flex-col gap-2">
              <Link
                href="/profile"
                className="flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-black"
              >
                <Bookmark className="h-4 w-4" /> View Watchlist
              </Link>
              <button
                onClick={startOver}
                className="flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-5 py-3 text-sm font-bold"
              >
                <RotateCcw className="h-4 w-4" /> Start over
              </button>
            </div>
          </div>
        </div>
      )}

      <CommentsSheet
        movie={commentsFor}
        open={!!commentsFor}
        onClose={() => setCommentsFor(null)}
      />
      <WatchNowSheet
        movie={watchFor}
        open={!!watchFor}
        onClose={() => setWatchFor(null)}
      />
    </div>
  );
}
