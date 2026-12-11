"use client";

import { useState } from "react";
import {
  motion,
  useMotionValue,
  useTransform,
  useAnimationControls,
  type PanInfo,
} from "framer-motion";
import { MovieCard } from "./MovieCard";
import type { Movie } from "@/lib/types";

export function SwipeCard({
  movie,
  reasons,
  muted,
  paused,
  onToggleMute,
  onTogglePlay,
  onComments,
  onWatch,
  onVote,
}: {
  movie: Movie;
  reasons: string[];
  muted: boolean;
  paused: boolean;
  onToggleMute: () => void;
  onTogglePlay: () => void;
  onComments: () => void;
  onWatch: () => void;
  onVote: (dir: "left" | "right") => void;
}) {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-280, 280], [-16, 16]);
  const likeOpacity = useTransform(x, [40, 150], [0, 1]);
  const nopeOpacity = useTransform(x, [-150, -40], [1, 0]);
  const controls = useAnimationControls();
  const [gone, setGone] = useState(false);

  const flyOut = (dir: "left" | "right") => {
    if (gone) return;
    setGone(true);
    // Fire the animation for feedback, but register the vote on a reliable
    // timer so it never depends on the animation finishing.
    controls.start({
      x: dir === "right" ? 560 : -560,
      rotate: dir === "right" ? 22 : -22,
      opacity: 0,
      transition: { duration: 0.34, ease: "easeIn" },
    });
    setTimeout(() => onVote(dir), 300);
  };

  const handleDragEnd = (_e: unknown, info: PanInfo) => {
    if (info.offset.x > 130 || info.velocity.x > 650) flyOut("right");
    else if (info.offset.x < -130 || info.velocity.x < -650) flyOut("left");
    else
      controls.start({
        x: 0,
        rotate: 0,
        transition: { type: "spring", stiffness: 400, damping: 32 },
      });
  };

  return (
    <motion.div
      className="absolute inset-0 z-20"
      style={{ x, rotate, touchAction: "pan-y" }}
      drag="x"
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.7}
      onDragEnd={handleDragEnd}
      animate={controls}
    >
      <MovieCard
        movie={movie}
        active
        reasons={reasons}
        muted={muted}
        paused={paused}
        onToggleMute={onToggleMute}
        onTogglePlay={onTogglePlay}
        onComments={onComments}
        onWatch={onWatch}
        onSkip={() => flyOut("left")}
        onWatchlist={() => flyOut("right")}
      />

      {/* Drag decision badges */}
      <motion.div
        style={{ opacity: likeOpacity }}
        className="pointer-events-none absolute left-6 top-24 z-30 -rotate-12 rounded-xl border-[3px] border-emerald-400 px-4 py-1 text-2xl font-black uppercase tracking-wider text-emerald-400"
      >
        Watchlist
      </motion.div>
      <motion.div
        style={{ opacity: nopeOpacity }}
        className="pointer-events-none absolute right-6 top-24 z-30 rotate-12 rounded-xl border-[3px] border-rose-500 px-4 py-1 text-2xl font-black uppercase tracking-wider text-rose-500"
      >
        Skip
      </motion.div>
    </motion.div>
  );
}
