"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Star } from "lucide-react";
import type { Movie } from "@/lib/types";
import { Poster } from "./Poster";
import { formatRuntime } from "@/lib/utils";

export function PosterCard({
  movie,
  reason,
  index = 0,
}: {
  movie: Movie;
  reason?: string;
  index?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index * 0.03, 0.3) }}
    >
      <Link href={`/movie/${movie.id}`} className="group block">
        <div className="relative aspect-[2/3] overflow-hidden rounded-2xl ring-1 ring-white/10 transition group-hover:ring-white/25">
          <Poster movie={movie} className="h-full w-full transition duration-500 group-hover:scale-105" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
          <span className="absolute left-2 top-2 rounded-full bg-black/50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider backdrop-blur">
            {movie.category}
          </span>
          <div className="absolute inset-x-0 bottom-0 p-2.5">
            <div className="flex items-center gap-1 text-[11px] font-bold text-amber-300">
              <Star className="h-3 w-3 fill-current" /> {movie.rating.toFixed(1)}
              <span className="text-white/50">· {formatRuntime(movie.runtime)}</span>
            </div>
            <h3 className="mt-0.5 truncate text-sm font-bold leading-tight">
              {movie.title}
            </h3>
            {reason && (
              <p className="truncate text-[11px] font-semibold text-brand-soft">
                ✨ {reason}
              </p>
            )}
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
