"use client";

import Link from "next/link";
import { Play, Star, Volume2, VolumeX, X, Heart, ExternalLink } from "lucide-react";
import type { Movie } from "@/lib/types";
import { Poster } from "./Poster";
import { TrailerPlayer } from "./TrailerPlayer";
import { ActionRail } from "./ActionRail";
import { formatRuntime } from "@/lib/utils";
import { imdbUrl } from "@/lib/imdb";

export function MovieCard({
  movie,
  active,
  reasons = [],
  muted,
  paused,
  onToggleMute,
  onTogglePlay,
  onComments,
  onWatch,
  onSkip,
  onWatchlist,
}: {
  movie: Movie;
  active: boolean;
  reasons?: string[];
  muted: boolean;
  paused: boolean;
  onToggleMute: () => void;
  onTogglePlay: () => void;
  onComments: () => void;
  onWatch: () => void;
  onSkip: () => void;
  onWatchlist: () => void;
}) {
  return (
    <section className="relative h-[100dvh] w-full overflow-hidden md:py-4 md:pl-2">
      <div className="relative h-full w-full overflow-hidden bg-black md:mx-auto md:max-w-[500px] md:rounded-[28px]">
        {/* Real still frame — shows instantly while the trailer buffers */}
        <Poster movie={movie} animate={active && !paused} eager={active} className="absolute inset-0 h-full w-full" />

        {/* Dim the still into an ambient backdrop while the trailer plays */}
        <div
          className={`pointer-events-none absolute inset-0 bg-black transition-opacity duration-700 ${
            active ? "opacity-60" : "opacity-0"
          }`}
        />

        {/* Autoplaying trailer on the active card (centered, full 16:9) */}
        <TrailerPlayer youtubeId={movie.youtubeId} active={active} muted={muted} paused={paused} />

        {/* Cinematic scrims */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/90" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/30 via-transparent to-transparent" />

        {/* Tap the video to play/pause (a horizontal drag becomes a swipe and
            suppresses this click). Sits below the controls and info. */}
        <button
          onClick={onTogglePlay}
          className="absolute inset-0 z-[5]"
          aria-label={paused ? "Play video" : "Pause video"}
          tabIndex={-1}
        />

        {/* Reels-style controls: hidden while playing, appear only when paused */}
        {active && paused && (
          <div className="pointer-events-none absolute inset-0 z-10 grid place-items-center">
            <div className="flex flex-col items-center gap-5">
              <button
                onClick={onToggleMute}
                className="pointer-events-auto grid h-11 w-11 place-items-center rounded-full bg-black/50 text-white backdrop-blur-md ring-1 ring-white/20"
                aria-label={muted ? "Unmute" : "Mute"}
              >
                {muted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
              </button>
              <button
                onClick={onTogglePlay}
                className="pointer-events-auto grid h-[70px] w-[70px] place-items-center rounded-full bg-black/45 text-white backdrop-blur-md ring-1 ring-white/20"
                aria-label="Play"
              >
                <Play className="h-8 w-8 translate-x-0.5 fill-current" />
              </button>
            </div>
          </div>
        )}

        {/* Top meta bar */}
        <div className="absolute inset-x-0 top-0 z-20 flex items-center justify-between p-4 pt-5">
          <span className="rounded-full border border-white/15 bg-black/30 px-3 py-1 text-[11px] font-semibold uppercase tracking-widest text-white/85 backdrop-blur-md">
            {movie.category}
          </span>
        </div>

        {/* Right action rail */}
        <div className="absolute bottom-40 right-3 z-20 md:bottom-44">
          <ActionRail movie={movie} onComments={onComments} />
        </div>

        {/* Bottom info block */}
        <div className="absolute inset-x-0 bottom-0 z-20 p-4 pb-24 pr-20 md:pb-8">
          {reasons.length > 0 && (
            <div className="mb-2.5 flex flex-wrap gap-1.5">
              {reasons.map((r) => (
                <span
                  key={r}
                  className="rounded-md bg-white/10 px-2 py-0.5 text-[11px] font-semibold text-white/80 backdrop-blur-sm"
                >
                  {r}
                </span>
              ))}
            </div>
          )}

          <Link href={`/movie/${movie.id}`}>
            <h2 className="text-shadow-cinema font-display text-3xl font-extrabold leading-[0.98] tracking-tightest md:text-4xl">
              {movie.title}
            </h2>
          </Link>

          <div className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm font-medium text-white/85">
            <span className="flex items-center gap-1 text-amber-300">
              <Star className="h-3.5 w-3.5 fill-current" /> {movie.rating.toFixed(1)}
            </span>
            <span className="text-white/30">·</span>
            <span>{movie.year}</span>
            <span className="text-white/30">·</span>
            <span>{formatRuntime(movie.runtime)}</span>
            <span className="text-white/30">·</span>
            <span className="rounded border border-white/25 px-1 text-[11px]">
              {movie.ageRating}
            </span>
          </div>

          <p className="text-shadow-cinema mt-2 max-w-md text-sm leading-snug text-white/75 line-clamp-2">
            {movie.description}
          </p>

          <a
            href={imdbUrl(movie)}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-amber-300 hover:text-amber-200"
          >
            More info on IMDb <ExternalLink className="h-3.5 w-3.5" />
          </a>

          {/* Swipe / action controls */}
          <div className="mt-4 flex items-center gap-3">
            <button
              onClick={onSkip}
              aria-label="Skip"
              className="grid h-12 w-12 shrink-0 place-items-center rounded-full border border-white/20 bg-black/40 text-rose-400 backdrop-blur-md transition active:scale-90"
            >
              <X className="h-6 w-6" />
            </button>
            <button
              onClick={onWatch}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-bold text-black transition active:scale-95"
            >
              <Play className="h-4 w-4 fill-black" /> Watch Now
            </button>
            <button
              onClick={onWatchlist}
              aria-label="Add to watchlist"
              className="grid h-12 w-12 shrink-0 place-items-center rounded-full border border-white/20 bg-black/40 text-emerald-400 backdrop-blur-md transition active:scale-90"
            >
              <Heart className="h-6 w-6" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
