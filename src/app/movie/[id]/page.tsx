"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Play,
  Plus,
  Check,
  Star,
  Heart,
  Bookmark,
  ExternalLink,
  Globe,
} from "lucide-react";
import { getMovie } from "@/lib/movies";
import { similarTo } from "@/lib/recommend";
import { useStore } from "@/lib/store";
import { Poster } from "@/components/Poster";
import { PosterCard } from "@/components/PosterCard";
import { TrailerModal } from "@/components/TrailerModal";
import { WatchNowSheet } from "@/components/WatchNowSheet";
import { getPlatform } from "@/lib/platforms";
import { formatRuntime, ytThumb, cn } from "@/lib/utils";

export default function MovieDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const movie = getMovie(id);

  const liked = useStore((s) => (movie ? s.liked.includes(movie.id) : false));
  const saved = useStore((s) => (movie ? s.saved.includes(movie.id) : false));
  const inList = useStore((s) =>
    movie ? s.watchlists.some((w) => w.movieIds.includes(movie.id)) : false
  );
  const toggleLike = useStore((s) => s.toggleLike);
  const toggleSave = useStore((s) => s.toggleSave);
  const addToWatchlist = useStore((s) => s.addToWatchlist);
  const [clip, setClip] = useState<{ id: string; title: string; subtitle?: string } | null>(
    null
  );
  const [watch, setWatch] = useState(false);

  if (!movie) {
    return (
      <div className="grid h-[80dvh] place-items-center text-center">
        <div>
          <p className="text-lg font-bold">Title not found</p>
          <Link href="/" className="mt-3 inline-block text-brand">
            ← Back to feed
          </Link>
        </div>
      </div>
    );
  }

  const similar = similarTo(movie, 6);
  const avgReview =
    movie.reviews.reduce((a, r) => a + r.rating, 0) / (movie.reviews.length || 1);

  const watchNow = () => setWatch(true);

  return (
    <div className="pb-28">
      {/* Hero */}
      <div className="relative h-[52vh] min-h-[360px] w-full overflow-hidden">
        <Poster movie={movie} animate eager className="absolute inset-0 h-full w-full" />
        <div className="absolute inset-0 bg-gradient-to-t from-bg via-bg/50 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-bg/70 to-transparent" />

        <button
          onClick={() => router.back()}
          className="absolute left-4 top-5 z-10 grid h-10 w-10 place-items-center rounded-full bg-black/40 backdrop-blur-md"
          aria-label="Back"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>

        <button
          onClick={() =>
            movie.youtubeId &&
            setClip({ id: movie.youtubeId, title: movie.title, subtitle: "Official Trailer" })
          }
          className="absolute inset-0 grid place-items-center"
          aria-label="Play trailer"
        >
          <span className="grid h-20 w-20 place-items-center rounded-full bg-white/15 backdrop-blur-md ring-1 ring-white/30 transition hover:scale-105">
            <Play className="h-8 w-8 translate-x-0.5 fill-white" />
          </span>
        </button>
      </div>

      <div className="mx-auto -mt-16 max-w-4xl px-4 md:px-8">
        <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-widest backdrop-blur">
          {movie.category}
        </span>
        <h1 className="mt-3 font-display text-4xl font-extrabold leading-[0.95] tracking-tightest md:text-6xl">
          {movie.title}
        </h1>

        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm text-white/80">
          <span className="flex items-center gap-1 font-bold text-amber-300">
            <Star className="h-4 w-4 fill-current" /> {movie.rating.toFixed(1)}
            <span className="font-normal text-white/40">/10</span>
          </span>
          <span>·</span>
          <span>{movie.year}</span>
          <span>·</span>
          <span>{formatRuntime(movie.runtime)}</span>
          <span>·</span>
          <span className="rounded border border-white/25 px-1.5 text-xs">
            {movie.ageRating}
          </span>
          <span>·</span>
          <span>{movie.country}</span>
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          {movie.genres.map((g) => (
            <span key={g} className="rounded-full bg-white/8 px-3 py-1 text-sm text-white/80">
              {g}
            </span>
          ))}
        </div>

        {/* Actions */}
        <div className="mt-5 flex flex-wrap items-center gap-2.5">
          <button
            onClick={watchNow}
            className="flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-bold text-black active:scale-95"
          >
            <Play className="h-4 w-4 fill-black" /> Watch Now
          </button>
          <button
            onClick={() => addToWatchlist("default", movie.id)}
            className={cn(
              "flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-bold transition active:scale-95",
              inList ? "bg-brand/25 text-brand-soft ring-1 ring-brand/40" : "bg-white/10"
            )}
          >
            {inList ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
            Watchlist
          </button>
          <button
            onClick={() => toggleLike(movie.id)}
            className={cn(
              "grid h-11 w-11 place-items-center rounded-xl bg-white/10 transition active:scale-95",
              liked && "text-brand"
            )}
            aria-label="Like"
          >
            <Heart className={cn("h-5 w-5", liked && "fill-current")} />
          </button>
          <button
            onClick={() => toggleSave(movie.id)}
            className={cn(
              "grid h-11 w-11 place-items-center rounded-xl bg-white/10 transition active:scale-95",
              saved && "text-amber-300"
            )}
            aria-label="Save"
          >
            <Bookmark className={cn("h-5 w-5", saved && "fill-current")} />
          </button>
        </div>

        {/* Availability */}
        <div className="mt-4 rounded-2xl bg-white/5 p-4 ring-1 ring-white/10">
          {movie.licensed ? (
            <p className="text-sm">
              <span className="font-bold text-emerald-400">● Licensed</span> — plays
              directly inside ScrollFlix.
            </p>
          ) : (
            <div>
              <p className="text-sm text-white/70">
                Stream on partner services:
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {movie.partners.map((name) => {
                  const p = getPlatform(name);
                  return (
                    <a
                      key={name}
                      href={p.url(movie.title)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-semibold transition hover:brightness-110"
                      style={{ background: p.bg, color: p.fg }}
                    >
                      {p.name} <ExternalLink className="h-3.5 w-3.5 opacity-70" />
                    </a>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Story */}
        <section className="mt-7">
          <h2 className="mb-2 text-lg font-bold">Story</h2>
          <p className="text-white/75">{movie.description}</p>
        </section>

        {/* Cast & crew */}
        <section className="mt-7 grid gap-6 sm:grid-cols-2">
          <div>
            <h2 className="mb-2 text-lg font-bold">Director</h2>
            <p className="text-white/75">{movie.director}</p>
            <h2 className="mb-2 mt-4 flex items-center gap-1.5 text-lg font-bold">
              <Globe className="h-4 w-4" /> Languages
            </h2>
            <p className="text-white/75">{movie.languages.join(", ")}</p>
          </div>
          <div>
            <h2 className="mb-2 text-lg font-bold">Cast</h2>
            <ul className="space-y-1.5">
              {movie.cast.length === 0 && (
                <li className="text-sm text-white/50">Dialogue-free</li>
              )}
              {movie.cast.map((c) => (
                <li key={c.name} className="text-sm">
                  <span className="font-semibold">{c.name}</span>
                  {c.role && <span className="text-white/50"> as {c.role}</span>}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Reviews */}
        <section className="mt-7">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-bold">Reviews</h2>
            <span className="text-sm text-amber-300">
              {"★".repeat(Math.round(avgReview))}
              <span className="text-white/30">
                {"★".repeat(5 - Math.round(avgReview))}
              </span>
            </span>
          </div>
          <div className="space-y-3">
            {movie.reviews.map((r) => (
              <div key={r.id} className="rounded-2xl bg-white/5 p-4">
                <div className="flex items-center justify-between">
                  <span className="font-semibold">@{r.author}</span>
                  <span className="text-sm text-amber-300">
                    {"★".repeat(r.rating)}
                  </span>
                </div>
                <p className="mt-1 text-sm text-white/70">{r.text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Behind the scenes */}
        {movie.bts && movie.bts.length > 0 && (
          <section className="mt-8">
            <h2 className="mb-3 text-lg font-bold">Behind the scenes</h2>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {movie.bts.map((c) => (
                <button
                  key={`${c.id}-${c.title}`}
                  onClick={() => setClip({ id: c.id, title: c.title, subtitle: c.kind })}
                  className="group text-left"
                >
                  <div className="relative aspect-video overflow-hidden rounded-xl ring-1 ring-white/10">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={ytThumb(c.id, "hq")}
                      alt={c.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-black/25 transition group-hover:bg-black/10" />
                    <span className="absolute inset-0 grid place-items-center">
                      <span className="grid h-11 w-11 place-items-center rounded-full bg-black/50 backdrop-blur-md ring-1 ring-white/25">
                        <Play className="h-5 w-5 translate-x-0.5 fill-white" />
                      </span>
                    </span>
                    <span className="absolute left-2 top-2 rounded bg-black/55 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide backdrop-blur">
                      {c.kind}
                    </span>
                  </div>
                  <p className="mt-1.5 truncate text-sm font-semibold text-white/90">
                    {c.title}
                  </p>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Similar */}
        <section className="mt-8">
          <h2 className="mb-3 text-lg font-bold">More like this</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {similar.map((m, i) => (
              <PosterCard key={m.id} movie={m} index={i} />
            ))}
          </div>
        </section>
      </div>

      <TrailerModal
        open={!!clip}
        videoId={clip?.id}
        title={clip?.title}
        subtitle={clip?.subtitle}
        onClose={() => setClip(null)}
      />
      <WatchNowSheet movie={movie} open={watch} onClose={() => setWatch(false)} />
    </div>
  );
}
